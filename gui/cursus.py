"""
De cursus voor het tabblad Les: lessen uit cursus/<lesid>/les.json (gemaakt met tools/maak_cursus.py),
de media daarbij en de voortgang van de student (data/lessen_voortgang.json).

Voortgang staat in data/, dus de Admin-resetknop (cleanstart.wipe) wist hem ook.
Simulatie en echte drone hebben elk hun eigen voortgang: een simulatie telt nooit als hardware-resultaat.
"""
import json
import os
import re

import config
from gui import lesson_events as ev

ID_RE = re.compile(ev.ID_RE)
LES_ID_RE = re.compile(r"^[a-z0-9][a-z0-9\-]{0,31}$")


def cursus_dir():
    return os.path.join(config.ROOT, "cursus")


def progress_file():
    return os.path.join(config.DATA_DIR, "lessen_voortgang.json")


def _load(lesid):
    if not isinstance(lesid, str) or not LES_ID_RE.match(lesid):    # ook ongeldige JSON-waarden geven 'onbekende les', geen 500
        return None
    try:
        with open(os.path.join(cursus_dir(), lesid, "les.json"), encoding="utf-8") as f:
            les = json.load(f)
        return les if isinstance(les, dict) and les.get("schema_version") == 1 else None
    except (OSError, ValueError):
        return None


HIDDEN = ("level-0",)     # Build and Connect wordt niet gegeven; bestanden en voortgang blijven staan (bouwinfo: handleiding)


def list_cursus():
    """Alle lessen met hun stappen, plus de gebeurtenissen die de browser mag gebruiken."""
    lessen = []
    d = cursus_dir()
    if os.path.isdir(d):
        names = set(os.listdir(d))
        for name in sorted(names):
            if name in HIDDEN or (name.startswith("level-") and "lesson-" + name[6:] in names):
                continue
            les = _load(name)
            if les:
                lessen.append(les)
    return {"lessen": lessen, "events": {k: v["blijvend"] for k, v in ev.EVENTS.items()},
            "sim_handmatig": list(ev.SIM_HANDMATIG), "hint_doelen": ev.HINT_DOELEN, "hint_standaard": ev.STANDAARD_HINTS,
            "hint_herinnering": ev.HERINNERING, "stable_s": ev.STABLE_S, "auto_next_s": ev.AUTO_NEXT_S}


def media(lesid, path):
    """(content_type, bestandspad) of None. Alleen toegestane extensies, nooit buiten cursus/<lesid>/."""
    if not LES_ID_RE.match(lesid or "") or not path or "\\" in path or "\x00" in path:
        return None
    if any(part in ("", ".", "..") for part in path.split("/")):
        return None
    ctype = ev.MEDIA_EXT.get(os.path.splitext(path)[1].lower())
    if ctype is None:
        return None
    base = os.path.realpath(os.path.join(cursus_dir(), lesid))
    full = os.path.realpath(os.path.join(base, path))
    if not full.startswith(base + os.sep) or not os.path.isfile(full):
        return None
    return ctype, full


def read_progress():
    try:
        with open(progress_file(), encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, ValueError):
        data = {}
    if not isinstance(data, dict):          # beschadigd bestand (bijvoorbeeld [] of null): begin leeg
        data = {}
    return {m: data.get(m, {}) if isinstance(data.get(m), dict) else {} for m in ev.MODES}


def set_progress(mode, lesid, step_id, status):
    """status None = wissen (stap weer ongeldig). Geeft een foutmelding of None."""
    if mode not in ev.MODES:
        return "Onbekende modus"
    les = _load(lesid)
    if les is None:
        return "Onbekende les"
    step = next((s for s in les.get("steps", []) if s.get("id") == step_id), None)
    if step is None:
        return "Onbekende stap"
    if status is not None and status not in ev.STATUSES:
        return "Onbekende status"
    component = step.get("component")
    if status == "bekeken" and step.get("kind") != "uitleg":
        return "Alleen uitleg kan als bekeken worden gemarkeerd"
    if status is not None and component == "reference":
        return "Naslag registreert geen resultaat"
    if status == "gedaan" and mode == "sim" and component == "hardware-status":
        return "Kies de simulatieroute voor deze USB-stap"
    sim_usb = component == "hardware-status" and mode == "sim"
    if status == "overgeslagen" and step.get("event") and not sim_usb:
        return "Een gemeten stap kun je niet overslaan"
    if status == "overgeslagen" and step.get("kind") == "oefening" and not step.get("optional"):
        return "Deze oefening is verplicht"
    if status == "overgeslagen" and step.get("kind") in ev.HANDMATIG:
        return "Een veiligheidsstap of checklist kun je niet overslaan"
    data = read_progress()
    mine = data[mode].get(lesid)
    if not isinstance(mine, dict):
        mine = data[mode][lesid] = {}
    if status is None:
        mine.pop(step_id, None)
    else:
        mine[step_id] = status
    os.makedirs(config.DATA_DIR, exist_ok=True)
    tmp = progress_file() + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False)
    os.replace(tmp, progress_file())
    return None
