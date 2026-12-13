"""
Hulpfuncties voor de sensoren: positie (Flow deck) en afstanden (Multi-ranger deck).
Het uitlezen zelf gebeurt in drivers/.
"""

import math

RANGE_NAMES = ["front", "back", "left", "right", "up"]


def mm_to_m(value):
    """De Multi-ranger geeft 8000 of meer als hij niets ziet."""
    if value >= 8000:
        return None
    return value / 1000.0


def to_world(lx, ly, lyaw, start, start_yaw):
    """
    Elke drone begint op (0, 0) in zijn eigen assenstelsel.
    Hier wordt dat omgerekend naar het gezamenlijke assenstelsel van de kamer.
    """
    a = math.radians(start_yaw)
    wx = start[0] + math.cos(a) * lx - math.sin(a) * ly
    wy = start[1] + math.sin(a) * lx + math.cos(a) * ly
    return wx, wy, lyaw + start_yaw


# supervisor.info: bitveld van de firmware dat zegt of de drone mag vliegen.
SUPERVISOR_BITS = ["can_be_armed", "armed", "auto_arm", "can_fly", "flying",
                   "tumbled", "locked", "crashed"]


def decode_supervisor(value):
    """Van getal naar {naam: True/False}. None als de firmware het niet meestuurt."""
    if value is None:
        return None
    value = int(value)
    return {name: bool(value >> i & 1) for i, name in enumerate(SUPERVISOR_BITS)}


def supervisor_text(sv):
    """Korte omschrijving van de toestand, voor in de interface."""
    if sv is None:
        return "onbekend"
    if sv["locked"]:
        return "vergrendeld"
    if sv["crashed"]:
        return "gecrasht"
    if sv["tumbled"]:
        return "ligt scheef"
    if sv["flying"]:
        return "vliegt"
    if sv["armed"]:
        return "gearmd, klaar"
    if sv["can_be_armed"]:
        return "klaar om te armen"
    if sv["can_fly"]:
        return "klaar"
    return "controle niet gehaald"


def supervisor_problem(sv):
    """Uitleg + oplossing als de firmware vliegen tegenhoudt, anders None."""
    if sv is None:
        return None
    if sv["locked"]:
        return ("De firmware is vergrendeld na een noodstop of crash. Zet de drone uit en "
                "weer aan (knopje), dan is hij weer vrij")
    if sv["crashed"]:
        return ("De firmware denkt dat de drone gecrasht is. Zet hem recht neer. Lukt het "
                "dan nog niet, zet hem uit en weer aan")
    if sv["tumbled"]:
        return "De drone ligt scheef of op zijn kop. Zet hem plat en recht neer"
    # Na het armen zet de firmware "kan gearmd worden" uit. Dat is dan geen fout.
    if not sv["can_be_armed"] and not (sv["armed"] or sv["can_fly"] or sv["flying"]):
        return ("De firmware-controle is niet gehaald, bijvoorbeeld door een deckfout. "
                "Controleer of de decks goed vastzitten en zet de drone uit en aan")
    return None


HEALTH_LABELS = {"off": "offline", "ok": "OK", "warn": "Let op", "crit": "Reset", "fly": "Vliegt"}
MANUAL = "/handleiding/"


def drone_health(status, sv, vbat, link, battery_min, takeoff_min):
    """
    Eén kleur voor de statusbalk, uit bestaande gegevens (status van de verbinding, supervisor-bits, accu, radio).
    Geeft {"level": off|ok|warn|crit|fly, "label", "why" (één zin met wat te doen), "page" (handleiding of None)}.
    Rood (crit): drone moet uit en aan. Oranje (warn): snel op te lossen. Groen: klaar (niet gearmd is normaal: het paneel en de scripts armen zelf bij het opstijgen). Blauw: vliegt. Grijs: offline.
    """
    def out(level, why, page=None, label=None, short=None):
        # short: wat er aan de hand is in gewone woorden (max ~30 tekens), voor de bovenbalk
        return {"level": level, "label": label or HEALTH_LABELS[level], "why": why, "page": page, "short": short}

    if status in ("offline", "error"):
        return out("off", "Niet verbonden met het paneel. Klik op Verbinden." if status == "offline" else
                   "Verbinden mislukt. Controleer of de drone aan staat en de Crazyradio goed zit.",
                   "05-verbinden.md#geen-drone-in-de-lijst",
                   short="niet verbonden" if status == "offline" else "verbinden mislukt")
    if status == "connecting":
        return out("off", "Bezig met verbinden…", None, "verbinden", "bezig met verbinden")
    if status == "reconnecting":
        return out("warn", "De verbinding viel weg, het paneel verbindt opnieuw. Wacht even.",
                   "05-verbinden.md#geen-drone-in-de-lijst", "Opnieuw", "verbinding weg, herstelt")
    if sv is not None:
        if sv["locked"]:
            return out("crit", "De firmware is vergrendeld. Zet de drone uit en weer aan.", "10-problemen.md",
                       short="vergrendeld – zet hem uit en aan")
        if sv["tumbled"]:
            return out("crit", "De drone ligt scheef of op zijn kop. Zet hem plat neer en zet hem uit en weer aan.",
                       "10-problemen.md", short="ligt scheef – zet hem uit en aan")
        if not sv["can_be_armed"] and not (sv["armed"] or sv["can_fly"] or sv["flying"]):
            return out("crit", "De firmware-controle is niet gehaald (bijvoorbeeld een deck dat los zit). "
                       "Controleer de decks en zet de drone uit en weer aan.", "01-de-drone.md#decks-monteren", short="firmwarefout – zet uit en aan")
    if status in ("flying", "mission") or (sv is not None and sv["flying"]):
        low = vbat and vbat < battery_min + 0.15
        if low:
            return out("warn", "De accu is bijna leeg. Land nu.", "03-accu-en-lampjes.md#laden", "Accu", "accu bijna leeg – land nu")
        return out("fly", "De drone vliegt.", "06-vliegen.md#landen", short="vliegt")
    if status == "testing":
        return out("fly", "Motortest bezig.", None, "Test", "motortest bezig")
    if sv is not None and sv["crashed"]:
        return out("warn", "De firmware denkt dat de drone gecrasht is. Zet hem recht neer, het paneel probeert te "
                   "herstellen (crash recovery). Lukt het niet: uit en aan.", "10-problemen.md", "Crash", "crash – zet hem recht neer")
    if vbat and vbat < takeoff_min:
        return out("warn", "De accu is te laag om op te stijgen. Laad hem op.", "03-accu-en-lampjes.md#laden", "Accu", "accu bijna leeg")
    if link is not None and link < 50:
        return out("warn", "De radioverbinding is zwak. Zet de Crazyradio dichterbij.",
                   "05-verbinden.md#geen-drone-in-de-lijst", "Zwak", "verbinding zwak")
    return out("ok", "Verbonden en klaar om te vliegen.", "06-vliegen.md#voor-de-start", short="klaar om te vliegen")
