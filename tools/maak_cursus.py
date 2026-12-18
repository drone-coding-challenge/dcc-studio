#!/usr/bin/env python3
"""
Zet de cursus uit lessons-source/docs/ om naar cursus/<lesid>/les.json (+ media). Geen afhankelijkheden.

    python tools/maak_cursus.py

- Niveau 0 (01 Build and Connect) heeft alleen een README: de stappen komen uit de koppen.
- Niveau 1 t/m 6 (02 t/m 07) komen uit steps.json.
- Een stap met een onbekende of ontbrekende gebeurtenis wordt handmatig (uitleg).
- Ontbreekt een video in lessons-source, dan wordt hij uit lessen/docs gehaald.
- Stap-ID's blijven stabiel; cursus/ids.lock onthoudt ze (zie tools/check_lessen.py).
"""
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from gui import lesson_events as ev  # noqa: E402
from gui.tutorial_contract import COMPONENTS, MISSION_ITEMS, OPTIONAL  # noqa: E402

SRC = os.path.join(ROOT, "lessons-source", "docs")
ALT_SRC = os.path.join(ROOT, "lessen", "docs")
OUT = os.path.join(ROOT, "cursus")
COURSE_COMMIT = os.path.join(ROOT, "lessons-source", "COURSE_COMMIT")
STUDENT_LESSONS = {f"lesson-{n}" for n in range(1, 7)}

# Welke stap meet welke gebeurtenis, en welke stappen mogen vanzelf doorgaan (veilig: alleen kijken/lezen).
LEVEL0_EVENTS = {
    "stap-10": ("usb_detected", True, ["radio_count"]),
    "stap-11": ("assigned_drone_connected", True, ["status", "link"]),
    "stap-12": ("telemetry_received", False, ["telemetry_age", "vbat", "link", "roll", "pitch", "yaw"]),
}
STEPS_EVENTS = {   # steps.json: id -> (gebeurtenis, veilig doorgaan, meetregel)
    "usb": ("usb_detected", True, ["radio_count"]),
    "connect": ("assigned_drone_connected", True, ["status", "link"]),
    "flow-check": ("flow_deck_detected", True, ["decks"]),
    "estop-training": ("emergency_pressed", False, []),     # de student drukt echt op de noodstop
}
SAFETY_IDS = {"safety", "flight-area", "preflight", "takeoff", "hover", "pitch-flight",
              "roll-flight", "yaw-flight", "height-flight", "land", "core-flight", "stap-9", "stap-8",
              "hardware-checkpoint", "verbinding-checkpoint"}
LEVEL0_SAFETY = {"safety", "hardware-checkpoint", "stap-4", "stap-9"}
LEVEL0_VIDEOS = {"stap-2": ["install-motor-cable", "install-motor-screws"], "stap-3": ["install-prop", "detach-prop"],
                 "stap-4": ["install-prop-guards", "detach-prop-guards"], "stap-5": ["battery-foam"],
                 "stap-6": ["install-pin-headers"], "stap-8": ["battery-install"], "stap-9": ["power-on-button"]}
APP_NAAM = "de app"     # hoe de lessen de app noemen; hier aanpassen (aan het begin van een zin: hoofdletter)
RENAMES = (("DCC Studio", APP_NAAM), ("Crazyfly Coding", APP_NAAM), ("Studio", APP_NAAM), ("Mission Control", "het Panel"))

IMG_RE = re.compile(r"!\[([^\]]*)\]\(([^)]+)\)")


# Plaatsaanduidingen uit de bron, het hele blok tussen blokhaken, bijvoorbeeld [AFBEELDING TOEVOEGEN: ...]
PLAATS_RE = re.compile(r"\[[^\[\]]*TOEVOEGEN[^\[\]]*\]")


def clean(text):
    for a, b in RENAMES:
        if b[:1].islower():       # aan het begin van een zin of regel een hoofdletter
            text = re.sub(r"(^|[.!?:]\s+|\n\s*(?:[-*]\s+)?)" + re.escape(a), lambda m: m.group(1) + b[:1].upper() + b[1:], text)
        text = text.replace(a, b)
    text = PLAATS_RE.sub("", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def slug(text):
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s[:48] or "stap"


def copy_media(src_dir, rel, out_dir):
    """Kopieert een bestand naar cursus/<les>/media/. Geeft de nieuwe relatieve naam of None."""
    rel = rel.replace("%20", " ")
    name = os.path.basename(rel)
    if os.path.splitext(name)[1].lower() not in ev.MEDIA_EXT:
        return None
    candidates = [os.path.join(src_dir, rel),
                  os.path.join(ALT_SRC, os.path.relpath(src_dir, SRC), rel)]
    for path in candidates:
        if os.path.isfile(path):
            os.makedirs(os.path.join(out_dir, "media"), exist_ok=True)
            shutil.copy2(path, os.path.join(out_dir, "media", name))
            return "media/" + name
    return None


def media_of(src_dir, out_dir, text):
    """Plaatjes uit de tekst: (tekst zonder plaatjes, lijst media)."""
    media = []

    def take(m):
        src = copy_media(src_dir, m.group(2), out_dir)
        if src:
            media.append({"type": "image", "src": src, "alt": m.group(1)[:200]})
        return ""
    return IMG_RE.sub(take, text), media


def eigen_hints():
    """tools/eigen_hints.json: per 'les/stap-id' eigen hints. De hints uit de bronstappen van de docent nemen we niet over."""
    pad = os.path.join(os.path.dirname(os.path.abspath(__file__)), "eigen_hints.json")
    if not os.path.isfile(pad):
        return {}
    return {k: v for k, v in json.load(open(pad, encoding="utf-8")).items() if not k.startswith("_")}


def buzz_hints(kind, lid, sid):
    """Eigen hints voor deze stap; veiligheid en checklist krijgen er geen (daar komt alleen een herinnering)."""
    if kind in ev.HANDMATIG:
        return []
    return [{"tekst": clean(h["tekst"]), "na_s": h["na_s"], "doel": h["doel"]} for h in EIGEN.get(f"{lid}/{sid}", [])]


EIGEN = eigen_hints()


def step(sid, kind, titel, tekst, media, event=None, veilig=False, meter=(), items=(), hints=()):
    if event not in ev.EVENTS:
        event = None
    if kind in ev.HANDMATIG:
        event, veilig = None, False
    if event is None and kind == "automatisch":
        kind = "uitleg"
    if event is not None:
        kind = "automatisch"
    veilig = veilig or (event in ev.VEILIG_DOORGAAN)
    return {"id": sid, "kind": kind, "titel": titel[:120], "tekst": clean(tekst), "media": media,
            "event": event, "veilig_doorgaan": bool(veilig and event in ev.VEILIG_DOORGAAN and kind not in ev.HANDMATIG),
            "meter": [m for m in meter if m in ev.METERS], "items": [clean(i) for i in items],
            "hints": [],
            "buzz_hints": []}


def level0(path, out_dir):
    src_dir = os.path.dirname(path)
    text = open(path, encoding="utf-8").read().splitlines()
    start = next(i for i, l in enumerate(text) if l.startswith("## 1. "))
    wanted = ("1.", "2.", "3.", "4.", "9.", "10.", "11.")     # ## kopen die een stap worden
    sections, cur = [], None
    for line in text[start:]:
        m = re.match(r"^(##|###) (.+)$", line)
        if m and m.group(1) == "##":
            cur = {"head": m.group(2), "body": []} if m.group(2).startswith(wanted) else None
            if cur:
                sections.append(cur)
        elif m and m.group(2).startswith("Stap "):
            cur = {"head": m.group(2), "body": []}
            sections.append(cur)
        elif cur is not None:
            cur["body"].append(line)
    steps = []
    for s in sections:
        head = s["head"]
        body = "\n".join(s["body"])
        items = [re.sub(r"^- \[ \] ", "", l) for l in s["body"] if l.startswith("- [ ] ")]
        body = "\n".join(l for l in s["body"] if not l.startswith("- [ ] "))
        body = re.sub(r"^> \[TE VALIDEREN.*$", "", body, flags=re.M)
        body = re.sub(r"^\[FOTO TOEVOEGEN.*$", "", body, flags=re.M)
        body, media = media_of(src_dir, out_dir, body)
        m = re.match(r"^Stap (\d+) - (.+)$", head)
        if m:
            sid, titel = "stap-" + m.group(1), m.group(2)
        else:
            titel = re.sub(r"^\d+\. ", "", head)
            sid = {"Checkpoint - Hardware": "hardware-checkpoint", "Checkpoint - Verbinding": "verbinding-checkpoint",
                   "Safety check": "safety"}.get(titel, slug(titel))
        kind = "uitleg"
        if items:
            kind = "checklist"
        if sid in LEVEL0_SAFETY:
            kind = "veiligheid" if not items else "checklist"
        event, veilig, meter = LEVEL0_EVENTS.get(sid, (None, False, ()))
        if sid == "verbinding-checkpoint":
            meter = ["radio_count", "status", "vbat", "link", "roll", "pitch"]
        steps.append(step(sid, kind, titel, body, media, event, veilig, meter, items))
    return {"schema_version": 1, "lesson_id": "level-0", "titel": "Level 0 - Build & Connect",
            "missie": "Bouw je Crazyflie op, maak verbinding en zorg dat je live informatie van jouw drone op het scherm krijgt.",
            "steps": steps}


def from_legacy_steps_json(path, out_dir):
    src_dir = os.path.dirname(path)
    d = json.load(open(path, encoding="utf-8"))
    steps = []
    for s in d["steps"] + [dict(o, optional=True) for o in d.get("optional", [])]:
        sid = s["id"]
        body = s.get("activity") or ""
        if s.get("progress_items"):
            body += "\n" + "\n".join("- " + p for p in s["progress_items"])
        body, media = media_of(src_dir, out_dir, body)
        items = s.get("checklist") or []
        kind = "checklist" if items else ("veiligheid" if sid in SAFETY_IDS else "uitleg")
        event, veilig, meter = STEPS_EVENTS.get(sid, (None, False, ()))
        titel = re.sub(r"^\d+\. ", "", s.get("heading", sid))
        steps.append(step(sid, kind, titel, body, media, event, veilig, meter, items,
                          (s.get("coach") or {}).get("hints", [])))
    return {"schema_version": 1, "lesson_id": d["lesson_id"], "titel": d.get("core_mission", d["lesson_id"]),
            "missie": "", "steps": steps}


HEADING = re.compile(r"^(#{2,6}) (.+)$")


def student_sections(text, wanted):
    """Splits alleen studentinhoud. Lagere tussenkoppen en codeblokken blijven bij hun sectie."""
    _, marker, student = text.partition("\n# Studentles\n")
    if not marker:
        raise ValueError("Kop '# Studentles' ontbreekt")
    sections = {}
    reference = []
    current = reference
    level = None
    fence = None
    for line in student.splitlines():
        if line.startswith(("```", "~~~")):
            if fence is None:
                fence = line[:3]
            elif line.strip() == fence:
                fence = None
            current.append(line)
            continue
        heading = HEADING.fullmatch(line) if fence is None else None
        if heading:
            title = heading[2].strip()
            depth = len(heading[1])
            if title in wanted:
                if title in sections:
                    raise ValueError(f"Dubbele kop in studentles: {title}")
                current = sections[title] = []
                level = depth
                continue
            if level is not None and depth <= level:
                current, level = reference, None
        current.append(line)
    if missing := wanted - sections.keys():
        raise ValueError(f"Koppen ontbreken in studentles: {sorted(missing)}")
    return sections, reference


def from_steps_json(path, out_dir):
    src_dir = os.path.dirname(path)
    with open(path, encoding="utf-8") as file:
        source = json.load(file)
    with open(os.path.join(src_dir, "README.md"), encoding="utf-8") as file:
        markdown = file.read()
    lid = source["lesson_id"]
    screens = source["steps"] + source.get("optional", [])
    if (len(screens) != len({s["id"] for s in screens})
            or len(screens) != len({s["heading"] for s in screens})):
        raise ValueError(f"{lid}: dubbele scherm-ID of Markdown-kop")
    # In de bron staan optionele schermen apart. Ze horen vóór het afsluitscherm.
    result = next((i for i, screen in enumerate(screens) if screen["id"] == "result"), None)
    if result is not None:
        screens.append(screens.pop(result))
    sections, reference = student_sections(markdown, {s["heading"] for s in screens})
    steps = []
    for screen in screens:
        sid = screen["id"]
        component, kind = COMPONENTS.get(sid, ("reference", "uitleg")) if lid == "lesson-1" else ("reference", "uitleg")
        items = screen["checklist"] if kind == "checklist" else []
        lines = sections[screen["heading"]]
        if items:
            labels = [line[6:] for line in lines if line.startswith("- [ ] ")]
            if labels != items:
                raise ValueError(f"{lid}/{sid}: checklist verschilt tussen Markdown en metadata")
            lines = [line for line in lines if not line.startswith("- [ ] ")]
        body = re.sub(r"\n---\s*$", "", "\n".join(lines).strip()).strip()
        body, media = media_of(src_dir, out_dir, body)
        event = "tutorial_usb" if component == "hardware-status" else None
        title = re.sub(r"^\d+\. ", "", screen["heading"])
        rendered = step(sid, kind, title, "", media, event=event)
        rendered.update(component=component, tekst=body, items=items)
        if component == "quiz":
            rendered["quiz"] = screen["quiz"]
        if lid == "lesson-1" and sid in MISSION_ITEMS:
            rendered["progress_items"] = screen["progress_items"]
        if lid == "lesson-1" and sid in OPTIONAL:
            if screen.get("required") is not False:
                raise ValueError(f"{lid}/{sid}: verwacht een optioneel scherm")
            rendered["optional"] = True
        steps.append(rendered)
    reference_text, reference_media = media_of(src_dir, out_dir, "\n".join(reference).strip())
    return {"schema_version": 1, "lesson_id": lid, "titel": markdown.splitlines()[0].removeprefix("# "),
            "missie": source["core_mission"], "steps": steps,
            "naslag": reference_text, "naslag_media": reference_media}


def koppel_plaatjes(les, lid, out_dir):
    """Voegt de plaatjes uit tools/lesplaatjes.json (gemaakt met tools/maak_lesplaatjes.py) toe aan hun stap."""
    pad = os.path.join(os.path.dirname(os.path.abspath(__file__)), "lesplaatjes.json")
    if not os.path.isfile(pad):
        return
    for p in json.load(open(pad, encoding="utf-8"))["plaatjes"]:
        if p["les"] != lid:
            continue
        st = next((s for s in les["steps"] if s["id"] == p["stap"]), None)
        if st is None:
            print(f"  let op: stap {p['stap']} bestaat niet in {lid}")
        elif not os.path.isfile(os.path.join(out_dir, "media", "gen", p["naam"])):
            print(f"  let op: plaatje {p['naam']} ontbreekt, stap {p['stap']} blijft zonder (draai tools/maak_lesplaatjes.py)")
        else:
            st["media"].append({"type": "image", "src": "media/gen/" + p["naam"], "alt": p["alt"][:200]})


def main():
    modern = os.path.isfile(COURSE_COMMIT)
    if modern:
        with open(COURSE_COMMIT, encoding="utf-8") as file:
            commit = file.read().strip()
        if not re.fullmatch(r"[a-f0-9]{40}", commit):
            raise ValueError("COURSE_COMMIT moet de volledige SHA van DCC Course bevatten")
        print(f"DCC Course {commit}")
    jobs = []
    imported = set()
    for name in sorted(os.listdir(SRC)):
        folder = os.path.join(SRC, name)
        if os.path.isfile(os.path.join(folder, "steps.json")):
            path = os.path.join(folder, "steps.json")
            with open(path, encoding="utf-8") as file:
                lid = json.load(file)["lesson_id"]
            if lid in STUDENT_LESSONS and modern:
                if lid in imported or not name.startswith(f"0{lid[-1]} "):
                    raise ValueError(f"{lid}: dubbele vermelding of verkeerde bronmap")
                imported.add(lid)
                jobs.append((path, from_steps_json))
            elif not modern and re.fullmatch(r"level-[1-6]", lid):
                jobs.append((path, from_legacy_steps_json))
        elif not modern and name.startswith("01 ") and os.path.isfile(os.path.join(folder, "README.md")):
            jobs.append((os.path.join(folder, "README.md"), level0))
    if modern and imported != STUDENT_LESSONS:
        raise ValueError(f"Vastgezette lessen ontbreken: {sorted(STUDENT_LESSONS - imported)}")
    ids = {}
    for path, fn in jobs:
        lid = "level-0" if fn is level0 else json.load(open(path, encoding="utf-8"))["lesson_id"]
        out_dir = os.path.join(OUT, lid)
        os.makedirs(out_dir, exist_ok=True)   # behoud handmatig beheerde en gegenereerde media
        les = fn(path, out_dir)
        if fn is not from_steps_json:
            les["titel"] = clean(les["titel"])
        # videos: alleen als de README ze noemt is niet nodig; kopieer wat er in assets/video staat
        for base in (os.path.dirname(path), os.path.join(ALT_SRC, os.path.basename(os.path.dirname(path)))):
            vdir = os.path.join(base, "assets", "video")
            if os.path.isdir(vdir):
                for f in sorted(os.listdir(vdir)):
                    if f.lower().endswith((".mp4", ".webm")):
                        os.makedirs(os.path.join(out_dir, "media"), exist_ok=True)
                        dst = os.path.join(out_dir, "media", f)
                        if not os.path.exists(dst):
                            shutil.copy2(os.path.join(vdir, f), dst)
        if lid == "level-0":
            for st in les["steps"]:
                for v in LEVEL0_VIDEOS.get(st["id"], []):
                    if os.path.isfile(os.path.join(out_dir, "media", v + ".mp4")):
                        st["media"].append({"type": "video", "src": "media/" + v + ".mp4", "alt": v.replace("-", " ")})
        koppel_plaatjes(les, lid, out_dir)
        for st in les["steps"]:
            st["buzz_hints"] = buzz_hints(st["kind"], lid, st["id"])
        for k in EIGEN:
            if k.split("/")[0] == lid and k.split("/", 1)[1] not in [st["id"] for st in les["steps"]]:
                print(f"  let op: eigen hints voor onbekende stap {k}")
        tmp = os.path.join(out_dir, "les.json.tmp")
        with open(tmp, "w", encoding="utf-8", newline="\n") as f:
            json.dump(les, f, ensure_ascii=False, indent=1)
            f.write("\n")
        os.replace(tmp, os.path.join(out_dir, "les.json"))
        ids[lid] = [s["id"] for s in les["steps"]]
        print(f"{lid}: {len(les['steps'])} stappen, {sum(1 for s in les['steps'] if s['event'])} automatisch")
    lock = os.path.join(OUT, "ids.lock")
    old = json.load(open(lock, encoding="utf-8")) if os.path.isfile(lock) else {}
    for lid, lst in ids.items():                       # een ID dat eens bestond blijft in het slot staan
        old[lid] = sorted(set(old.get(lid, [])) | set(lst))
    with open(lock, "w", encoding="utf-8", newline="\n") as f:
        json.dump(old, f, indent=1, sort_keys=True)
        f.write("\n")


if __name__ == "__main__":
    main()
