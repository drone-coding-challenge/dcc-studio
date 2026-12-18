#!/usr/bin/env python3
"""
Controleert cursus/<les>/les.json. Draait ook in de build. Geen afhankelijkheden.

    python tools/check_lessen.py [map]  (exit 1 bij fouten; standaard cursus/)

Controles: geldige JSON en schema, unieke en stabiele stap-ID's (cursus/ids.lock), bestaande media met een
toegestane extensie, alleen gebeurtenissen uit gui/lesson_events.py, geen onbekende velden, geen uitvoerbare
tekst, en checklist/veiligheid blijven handmatig. Bestaat cursus/ niet, dan is er niets te controleren.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from gui import lesson_events as ev  # noqa: E402
from gui.tutorial_contract import COMPONENTS, MISSION_ITEMS, OPTIONAL  # noqa: E402

CURSUS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "cursus")   # optioneel: een andere map
LES_KEYS = {"schema_version", "lesson_id", "titel", "missie", "steps"}
STEP_KEYS = {"id", "kind", "titel", "tekst", "media", "event", "veilig_doorgaan", "meter", "items", "hints", "buzz_hints"}
TUTORIAL_KEYS = {"naslag", "naslag_media"}
MEDIA_KEYS = {"type", "src", "alt"}
TEXT_BAD = re.compile(r"<\s*[a-zA-Z/!?]|javascript:|data:text|\bon[a-z]+\s*=|&#|\\u00[0-9a-f]{2}", re.I)
PLAATS_BAD = re.compile(r"\[[^\[\]]*TOEVOEGEN", re.I)            # plaatsaanduiding uit de bron, bijvoorbeeld [AFBEELDING TOEVOEGEN: ...]
CMD_BAD = re.compile(r"takeoff\s*\(|take_off|\.land\s*\(|MotionCommander|PositionHlCommander|start_motors|/api/|ws://", re.I)
ID_RE = re.compile(ev.ID_RE)


def check_les(folder, errors):
    name = os.path.basename(folder)
    path = os.path.join(folder, "les.json")

    def err(msg):
        errors.append(f"{name}: {msg}")
    try:
        with open(path, encoding="utf-8") as f:
            les = json.load(f)
    except (OSError, ValueError) as e:
        err(f"les.json niet te lezen: {e}")
        return None
    if not isinstance(les, dict) or les.get("schema_version") != 1:
        err("schema_version moet 1 zijn")
        return None
    modern = name.startswith("lesson-")
    allowed = LES_KEYS | TUTORIAL_KEYS if modern else LES_KEYS
    if set(les) - allowed:
        err(f"onbekende velden: {sorted(set(les) - allowed)}")
    if les.get("lesson_id") != name or not ID_RE.match(str(name)):
        err("lesson_id moet gelijk zijn aan de mapnaam")
    seen = []
    for st in les.get("steps", []):
        sid = st.get("id", "?")
        where = f"stap {sid}"
        expected = STEP_KEYS | {"component"} if modern else STEP_KEYS
        if name == "lesson-1" and sid == "predict":
            expected |= {"quiz"}
        if name == "lesson-1" and sid in MISSION_ITEMS:
            expected |= {"progress_items"}
        if name == "lesson-1" and sid in OPTIONAL:
            expected |= {"optional"}
        if set(st) != expected:
            err(f"{where}: velden kloppen niet (teveel: {sorted(set(st) - expected)}, ontbreekt: {sorted(expected - set(st))})")
            continue
        if not ID_RE.match(str(sid)):
            err(f"{where}: ongeldig ID")
        if sid in seen:
            err(f"{where}: dubbel ID")
        seen.append(sid)
        if modern:
            component, kind = COMPONENTS.get(sid, ("reference", "uitleg")) if name == "lesson-1" else ("reference", "uitleg")
            if st["component"] != component or st["kind"] != kind:
                err(f"{where}: component en soort komen niet overeen met de fase")
            if st["event"] != ("tutorial_usb" if component == "hardware-status" else None):
                err(f"{where}: onjuiste gebeurtenis voor {component}")
            if kind == "checklist" and len(st["items"]) != 4:
                err(f"{where}: verwacht vier expliciete controles")
            if component == "quiz":
                check_quiz(st["quiz"], where, err)
            if name == "lesson-1" and sid in OPTIONAL and st["optional"] is not True:
                err(f"{where}: moet optioneel zijn")
            if name == "lesson-1" and sid in MISSION_ITEMS:
                items = st["progress_items"]
                if not isinstance(items, list) or not items or any(
                    not isinstance(item, str) or not item.strip() or TEXT_BAD.search(item) for item in items
                ):
                    err(f"{where}: ongeldige missie-items")
        if st["kind"] not in ev.KINDS:
            err(f"{where}: onbekende soort {st['kind']}")
        if st["event"] is not None and st["event"] not in ev.EVENTS:
            err(f"{where}: gebeurtenis {st['event']} is niet toegestaan")
        if st["kind"] in ev.HANDMATIG and (st["event"] or st["veilig_doorgaan"]):
            err(f"{where}: {st['kind']} moet handmatig blijven")
        if st["veilig_doorgaan"] and (st["kind"] in ev.HANDMATIG or st["event"] not in ev.VEILIG_DOORGAAN):
            err(f"{where}: veilig_doorgaan mag niet bij {st['kind']} / {st['event']}")
        if st["event"] and (st["kind"] != "automatisch" or st["items"]):
            err(f"{where}: een stap met gebeurtenis mag geen handmatige doorgang hebben (soort {st['kind']})")
        if st["kind"] == "automatisch" and not st["event"]:
            err(f"{where}: automatisch zonder gebeurtenis")
        if st["veilig_doorgaan"] and not st["event"]:
            err(f"{where}: veilig_doorgaan zonder gebeurtenis")
        for m in st["meter"]:
            if m not in ev.METERS:
                err(f"{where}: onbekende meetwaarde {m}")
        check_hints(st["buzz_hints"], st["kind"], where, err)
        body = st["tekst"]
        if modern and isinstance(body, str):
            body = re.sub(r"(?ms)^(```|~~~)[^\n]*\n.*?^\1[^\S\n]*$", "", body)
            body = re.sub(r"`[^`\n]+`", "", body)   # de renderer toont voorbeelden uitsluitend als tekst
        for text in [st["titel"], body] + list(st["items"]) + list(st["hints"]):
            if not isinstance(text, str):
                err(f"{where}: tekstveld is geen tekst")
            elif TEXT_BAD.search(text):
                err(f"{where}: uitvoerbare of HTML-achtige tekst: {TEXT_BAD.search(text).group(0)!r}")
            elif PLAATS_BAD.search(text):
                err(f"{where}: plaatsaanduiding staat nog in de tekst: {PLAATS_BAD.search(text).group(0)!r}")
            elif not modern and CMD_BAD.search(text):
                err(f"{where}: tekst bevat een vlucht- of API-opdracht: {CMD_BAD.search(text).group(0)!r}")
        check_media(st["media"], folder, where, err)
    if modern:
        if not isinstance(les.get("naslag"), str) or not isinstance(les.get("naslag_media"), list):
            err("naslag en naslag_media ontbreken of hebben een ongeldig formaat")
        else:
            check_media(les["naslag_media"], folder, "naslag", err)
    if name == "lesson-1" and (len(seen) != 30 or seen[:5] != list(COMPONENTS)[:5]
                               or "axis-trainer" not in seen or seen[-4:] != ["experiments", "depth", "challenge", "result"]):
        err("schermvolgorde van Les 1 wijkt af van het tutorialontwerp")
    return seen


def check_quiz(questions, where, err):
    if not isinstance(questions, list) or not questions:
        err(f"{where}: quizvragen ontbreken")
        return
    for question in questions:
        if not isinstance(question, dict) or set(question) != {"question", "choices", "correct_index", "feedback"}:
            err(f"{where}: ongeldige quizvraag")
            continue
        choices = question["choices"]
        answer = question["correct_index"]
        if not isinstance(choices, list) or not 2 <= len(choices) <= 4 or type(answer) is not int or not 0 <= answer < len(choices):
            err(f"{where}: verwacht twee tot vier keuzes en één geldig antwoord")
            continue
        labels = [question["question"], question["feedback"], *choices]
        if any(not isinstance(label, str) or not label.strip() or TEXT_BAD.search(label) for label in labels):
            err(f"{where}: quiz bevat geen geldige platte tekst")
        elif len(set(choices)) != len(choices):
            err(f"{where}: quizkeuzes zijn dubbel")


def check_media(media, folder, where, err):
    for md in media:
        if set(md) != MEDIA_KEYS or md["type"] not in ("image", "video"):
            err(f"{where}: media-veld klopt niet")
            continue
        src = md["src"]
        ext = os.path.splitext(src)[1].lower()
        full = os.path.normpath(os.path.join(folder, src))
        if ".." in src.split("/") or os.path.isabs(src) or not full.startswith(folder + os.sep):
            err(f"{where}: ongeldig mediapad {src}")
        elif ext not in ev.MEDIA_EXT:
            err(f"{where}: extensie {ext} niet toegestaan")
        elif not os.path.isfile(full):
            err(f"{where}: bestand ontbreekt: {src}")


HINT_KEYS = {"tekst", "na_s", "doel"}


def check_hints(hints, kind, where, err, standaard=False):
    """buzz_hints: korte platte tekst, een bekend doel, een redelijke wachttijd en nooit advies om motoren te starten of te vliegen."""
    if not isinstance(hints, list):
        err(f"{where}: buzz_hints moet een lijst zijn")
        return
    if hints and kind in ev.HANDMATIG:
        err(f"{where}: {kind} krijgt geen buzz_hints (alleen een herinnering)")
    for n, hn in enumerate(hints, 1):
        w = f"{where} hint {n}"
        keys = set(hn) - ({"status"} if standaard else set()) if isinstance(hn, dict) else None
        if keys != HINT_KEYS:
            err(f"{w}: velden moeten {sorted(HINT_KEYS)} zijn")
            continue
        t = hn["tekst"]
        if not isinstance(t, str) or not t.strip():
            err(f"{w}: hint zonder tekst")
        elif len(t) > ev.HINT_MAX_TEKST:
            err(f"{w}: tekst is langer dan {ev.HINT_MAX_TEKST} tekens")
        elif TEXT_BAD.search(t) or CMD_BAD.search(t) or PLAATS_BAD.search(t):
            err(f"{w}: uitvoerbare, HTML-achtige of ongepaste tekst")
        elif re.search(ev.HINT_VERBODEN, t, re.I):
            err(f"{w}: hint raadt motoren, opstijgen of vliegen aan: {re.search(ev.HINT_VERBODEN, t, re.I).group(0)!r}")
        if isinstance(t, str) and re.search(r"studio", t, re.I):
            err(f"{w}: de hinttekst bevat het woord 'Studio'")
        if hn["doel"] not in ev.HINT_DOELEN:
            err(f"{w}: onbekend doel {hn['doel']!r} (toegestaan: {sorted(ev.HINT_DOELEN)})")
        if not isinstance(hn["na_s"], int) or isinstance(hn["na_s"], bool) or not 5 <= hn["na_s"] <= 600:
            err(f"{w}: na_s moet een geheel getal van 5 tot 600 zijn")


def main():
    if not os.path.isdir(CURSUS):
        print("check_lessen: geen map cursus/, niets te controleren")
        return 0
    errors, ids = [], {}
    if CURSUS == os.path.join(ROOT, "cursus"):            # tools/eigen_hints.json: elke sleutel moet een bestaande stap zijn
        pad = os.path.join(ROOT, "tools", "eigen_hints.json")
        if os.path.isfile(pad):
            try:
                eigen = {x: v for x, v in json.load(open(pad, encoding="utf-8")).items() if not x.startswith("_")}
            except ValueError:
                eigen = {}
                errors.append("tools/eigen_hints.json is geen geldige JSON")
            for sleutel, lijst in eigen.items():
                les_id, _, stap = sleutel.partition("/")
                try:
                    stappen = [s["id"] for s in json.load(open(os.path.join(CURSUS, les_id, "les.json"), encoding="utf-8"))["steps"]]
                except (OSError, ValueError, KeyError):
                    stappen = []
                if stap not in stappen:
                    errors.append(f"eigen_hints.json: stap bestaat niet: {sleutel}")
                check_hints(lijst, "automatisch", f"eigen hints {sleutel}", errors.append)
    for event, lijst in ev.STANDAARD_HINTS.items():      # de standaardhints in gui/lesson_events.py
        check_hints(lijst, "automatisch", f"standaardhints {event}", errors.append, standaard=True)
    for t in (ev.HERINNERING, ev.DOCENT):
        if re.search(ev.HINT_VERBODEN, t, re.I):
            errors.append(f"herinnering of docent-tekst raadt motoren of vliegen aan: {t!r}")
    for name in sorted(os.listdir(CURSUS)):
        folder = os.path.join(CURSUS, name)
        if os.path.isdir(folder):
            ids[name] = check_les(folder, errors)
    lock = os.path.join(CURSUS, "ids.lock")
    if os.path.isfile(lock):
        try:
            old = json.load(open(lock, encoding="utf-8"))
        except ValueError:
            old = {}
            errors.append("ids.lock is geen geldige JSON")
        for lid, lst in old.items():
            if lid in ids and ids[lid] is not None:
                gone = sorted(set(lst) - set(ids[lid]))
                if gone:
                    errors.append(f"{lid}: stap-ID's verdwenen: {gone} (haal ze bewust uit cursus/ids.lock als dit klopt)")
    for e in errors:
        print("FOUT", e)
    print(f"check_lessen: {len(ids)} lessen, {len(errors)} fouten")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
