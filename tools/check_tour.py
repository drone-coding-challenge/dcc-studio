"""
Controleert tour.json: python tools/check_tour.py

- doelen alleen uit de vaste lijst (gui/tour.py: DOELEN), klik-stappen alleen op doelen van de witte lijst (WIT)
- geen doel dat een knop is die een drone bedient, verbindt of laat opstijgen (ZWART)
- teksten zijn platte tekst: geen HTML, geen markdown, geen woord "Studio"
- vaste velden, unieke stap-id's, geldige soorten en posities; elke rondleiding noemt een bestaande vervolgrondleiding
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

from gui import tour  # noqa: E402

STEP_KEYS = {"id", "doel", "soort", "positie", "titel", "tekst", "knop", "open", "optioneel", "punten"}
TOUR_KEYS = {"titel", "uitnodiging", "slot_titel", "slot_tekst", "daarna", "daarna_vraag", "stappen"}
PLACEHOLDERS = {"{noodstop}"}
ID_RE = re.compile(r"^[a-z0-9][a-z0-9\-]{0,39}$")
RAW_MARKUP = re.compile(r"[<>`*_#\[\]]|\]\(|https?://")
ERRORS = []


def err(msg):
    ERRORS.append(msg)
    print("FOUT", msg)


def plain(where, text):
    if not isinstance(text, str) or not text.strip():
        return err(f"{where}: tekst ontbreekt of is leeg")
    rest = text
    for p in PLACEHOLDERS:
        rest = rest.replace(p, "")
    if RAW_MARKUP.search(rest) or "{" in rest or "}" in rest:
        err(f"{where}: geen HTML, markdown, links of onbekende {{velden}} in de tekst: {text[:50]!r}")
    if "studio" in text.lower():
        err(f"{where}: het woord Studio hoort er niet in")


def check_tour(name, t):
    where = f"{name}"
    if set(t) - TOUR_KEYS:
        err(f"{where}: onbekende velden {sorted(set(t) - TOUR_KEYS)}")
    for key in ("titel", "uitnodiging", "slot_titel", "slot_tekst"):
        plain(f"{where}.{key}", t.get(key))
    if "daarna" in t:
        plain(f"{where}.daarna_vraag", t.get("daarna_vraag"))
    steps = t.get("stappen")
    if not isinstance(steps, list) or not steps:
        return err(f"{where}: geen stappen")
    seen = set()
    for i, s in enumerate(steps, 1):
        w = f"{where}/stap {i}"
        if not isinstance(s, dict):
            err(f"{w}: geen object")
            continue
        if set(s) - STEP_KEYS:
            err(f"{w}: onbekende velden {sorted(set(s) - STEP_KEYS)}")
        sid = s.get("id")
        if not isinstance(sid, str) or not ID_RE.match(sid):
            err(f"{w}: ongeldig id {sid!r}")
        elif sid in seen:
            err(f"{w}: id {sid!r} komt twee keer voor")
        seen.add(sid)
        if s.get("soort") not in tour.SOORTEN:
            err(f"{w}: soort {s.get('soort')!r} niet in {tour.SOORTEN}")
        if s.get("positie") not in tour.POSITIES:
            err(f"{w}: positie {s.get('positie')!r} niet in {tour.POSITIES}")
        plain(f"{w}.titel", s.get("titel"))
        plain(f"{w}.tekst", s.get("tekst"))
        if "open" in s and s["open"] != "settings":
            err(f"{w}: open mag alleen 'settings' zijn")
        if "optioneel" in s and not isinstance(s["optioneel"], bool):
            err(f"{w}: optioneel moet waar of onwaar zijn")
        for k, pt in enumerate(s.get("punten", []), 1):
            if not isinstance(pt, dict) or set(pt) != {"naam", "uitleg"}:
                err(f"{w}/punt {k}: moet naam en uitleg hebben")
                continue
            plain(f"{w}/punt {k}.naam", pt["naam"])
            plain(f"{w}/punt {k}.uitleg", pt["uitleg"])
        if s.get("soort") == "bevestig":
            plain(f"{w}.knop", s.get("knop"))
        doel = s.get("doel")
        if doel not in tour.DOELEN:
            err(f"{w}: doel {doel!r} staat niet in de vaste lijst")
            continue
        selector = tour.DOELEN[doel]
        if selector and any(z == selector or selector.startswith(z + " ") for z in tour.ZWART) and s.get("soort") == "klik":
            err(f"{w}: klikken op {doel} ({selector}) mag niet: dat bedient de drone")
        if s.get("soort") == "klik" and doel not in tour.WIT:
            err(f"{w}: klik-stap op {doel}, maar dat staat niet op de witte lijst {tour.WIT}")
        if s.get("soort") in ("demo", "oefen", "wacht", "bevestig") and doel != "geen":
            err(f"{w}: soort {s['soort']} hoort bij doel 'geen'")


def main():
    tours = tour.load()
    if not tours:
        err("tour.json ontbreekt, is onleesbaar of heeft geen 'tours'")
    for name, t in tours.items():
        if not isinstance(t, dict):
            err(f"{name}: geen object")
            continue
        check_tour(name, t)
        if t.get("daarna") and t["daarna"] not in tours:
            err(f"{name}: vervolgrondleiding {t['daarna']!r} bestaat niet")
    for d in tour.WIT:
        sel = tour.DOELEN.get(d)
        if sel is None or any(sel == z for z in tour.ZWART):
            err(f"witte lijst: {d} ontbreekt of staat ook op de zwarte lijst")
    print(f"check_tour: {len(tours)} rondleidingen, {len(ERRORS)} fouten")
    return 1 if ERRORS else 0


if __name__ == "__main__":
    sys.exit(main())
