"""
De rondleiding: stappen uit tour.json, de vaste lijst met doelen en de keuze van de student (data/rondleiding.json).

DOELEN is de enige lijst met plekken in het scherm waar een rondleiding naartoe mag wijzen. WIT zijn de doelen
waarop een klik-stap mag laten klikken (alleen tabbladen). ZWART zijn knoppen die een drone bedienen, verbinden
of laten opstijgen: die zijn nooit klikbaar tijdens een rondleiding. tools/check_tour.py bewaakt dit.
"""
import json
import os

import config

SOORTEN = ("kijk", "klik", "bevestig", "wacht", "demo", "oefen")
POSITIES = ("onder", "boven", "links", "rechts", "midden")
STATUSSEN = ("gedaan", "overgeslagen")

DOELEN = {
    "bovenbalk": ".topbar",
    "tab_panel": ".tabs button[data-view='panel']",
    "tab_scripts": ".tabs button[data-view='scripts']",
    "noodstop": "#emergency",
    "status": "#server-text",
    "editor": "#code",
    "uitvoerknoppen": "#sc-sim-run",
    "dronelijst": "#drone-list",
    "kaart_3d": "#scene",
    "logboek": "#log",
    "handleiding": "#manual-open",
    "les_knop": "#les-open",
    "les_paneel": "#les-panel",
    "buzz_huisje": "#buzz-station",
    "instellingen_knop": "#open-settings",
    # " => .x": het omhullende onderdeel van het eerste deel (de hele instellingengroep)
    "set_kamer": "#settings-form [data-key='ROOM_LENGTH'] => .sgroup",
    "set_vlucht": "#settings-form [data-key='FLIGHT_TIME'] => .sgroup",
    "set_coderen": "#settings-form [data-key='CODE_MODE'] => .sgroup",
    "set_veiligheid": "#settings-form [data-key='MAX_HEIGHT'] => .sgroup",
    "set_drones": "#settings-drones",
    "set_controller": "#settings-tabs",
    "geen": "",                      # geen doel: de ballon staat in het midden
}
WIT = ("tab_panel", "tab_scripts", "les_knop", "instellingen_knop")
ZWART = ("#emergency", "#check-all", "#scan", "#scan-deep", "#connect-all", "#btn-calibrate", "#sc-run", "#sc-sim-run",
         "#pad button", "#mission-start", "#mission-stop", "#drone-list button")


def tour_file():
    return os.path.join(config.ROOT, "tour.json")


def state_file():
    return os.path.join(config.DATA_DIR, "rondleiding.json")


def load():
    """De rondleidingen uit tour.json, of {} als het bestand ontbreekt of niet te lezen is."""
    try:
        with open(tour_file(), encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, ValueError):
        return {}
    tours = data.get("tours") if isinstance(data, dict) else None
    return tours if isinstance(tours, dict) else {}


def read_state():
    try:
        with open(state_file(), encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, ValueError):
        return {}
    if not isinstance(data, dict):
        return {}
    return {k: v for k, v in data.items() if isinstance(k, str) and v in STATUSSEN}


def set_state(tour, status):
    """Bewaart gedaan of overgeslagen (status None wist de keuze). Geeft een foutmelding of None."""
    tours = load()
    if tour not in tours:
        return "onbekende rondleiding"
    if status is not None and status not in STATUSSEN:
        return "onbekende status"
    data = read_state()
    if status is None:
        data.pop(tour, None)
    else:
        data[tour] = status
    try:
        os.makedirs(config.DATA_DIR, exist_ok=True)
        tmp = state_file() + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False)
        os.replace(tmp, state_file())
    except OSError:
        return "opslaan lukt niet"
    return None


def payload():
    return {"tours": load(), "doelen": DOELEN, "wit": list(WIT), "state": read_state()}
