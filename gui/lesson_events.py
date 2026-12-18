"""
Gebeurtenissen en vaste lijsten voor het tabblad Les. Dit is de ENIGE plek met deze namen.

De browser (web/cursus.js) rekent elke gebeurtenis uit de status van de server uit; de namen moeten daar
dezelfde zijn. tools/check_lessen.py weigert lesbestanden met een naam die hier niet staat.

blijvend=True: een toestand die waar moet blijven. Valt hij weg (usb eruit, verbinding weg), dan wordt de
stap weer ongeldig. blijvend=False: een eenmalige waarneming (bijvoorbeeld "de drone is gekanteld").
Geen enkele gebeurtenis start motoren of een vlucht: dit zijn alleen metingen.
"""

EVENTS = {
    "tutorial_usb": {"blijvend": True, "tekst": "Crazyradio 2.0, cursuscontroller en nieuwe stickinput"},
    "usb_detected": {"blijvend": True, "tekst": "Crazyradio herkend (radio_count)"},
    "assigned_drone_connected": {"blijvend": True, "tekst": "Je drone is verbonden"},
    "telemetry_received": {"blijvend": True, "tekst": "Verse telemetry van je drone"},
    "telemetry_changed": {"blijvend": False, "tekst": "Stand (roll/pitch) veranderd"},
    "battery_read": {"blijvend": False, "tekst": "Accuspanning wordt gemeten"},
    "flow_deck_detected": {"blijvend": True, "tekst": "Flow deck herkend"},
    "link_quality": {"blijvend": False, "tekst": "Link quality wordt gemeten"},
    "emergency_pressed": {"blijvend": False, "tekst": "Noodstop ingedrukt"},
    "controller_input": {"blijvend": False, "tekst": "Controller beweegt"},
}

# Alleen stappen die op deze gebeurtenissen wachten mogen vanzelf doorgaan (radio gevonden, drone verbonden, telemetrie ontvangen).
VEILIG_DOORGAAN = ("usb_detected", "assigned_drone_connected", "telemetry_received")
# Stappen met deze gebeurtenissen zijn in de simulatie niet te meten (kantelen, controller): daar mag een knop "simulatie" blijven.
SIM_HANDMATIG = ("telemetry_changed", "controller_input")
KINDS = ("uitleg", "automatisch", "checklist", "veiligheid", "oefening")
HANDMATIG = ("checklist", "veiligheid")          # altijd met de hand, nooit automatisch
METERS = ("radio_count", "status", "vbat", "link", "roll", "pitch", "yaw", "decks", "telemetry_age")
MEDIA_EXT = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
             ".webp": "image/webp", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".webm": "video/webm"}
STATUSES = ("gedaan", "overgeslagen", "bekeken")
MODES = ("sim", "hw")
ID_RE = r"^[a-z0-9][a-z0-9\-]{0,63}$"
STABLE_S = 2.0          # een gebeurtenis moet zo lang waar blijven voor hij telt
AUTO_NEXT_S = 10.0      # daarna gaat een veilig gemarkeerde stap vanzelf door

# ---- Hulphints (Buzz of een tip in het Les-paneel). Alleen deze doelen zijn toegestaan: naam -> CSS-selector van een bestaand element.
HINT_DOELEN = {
    "zoek_knop": "#scan",
    "verbind_knop": "#check-all",
    "drone_lijst": "#drone-list",
    "drone_kaart": ".drone-card",
    "accumeting": ".drone-card .batt",
    "drone_3d": "#center",
    "les_status": ".cur-state",
    "stap_kaart": ".cur-card",
    "chat_knop": "#buzz-chat-open",
}
HINT_NA_S = (30, 90, 180)       # standaard wachttijden in seconden
HINT_MAX_TEKST = 200
# Een hint raadt nooit motoren, opstijgen of vliegen aan; check_lessen.py controleert dit op alle hints.
HINT_VERBODEN = r"motor|opstijg|vlieg|vlucht|take-?off|\barm(en)?\b|propeller"
HERINNERING = "Neem de tijd voor deze controle. Twijfel je? Vraag je docent."
DOCENT = "Vraag je docent om hulp."


def _h(tekst, na_s, doel, status=False):
    d = {"tekst": tekst, "na_s": na_s, "doel": doel}
    if status:
        d["status"] = True     # de browser zet er een regel bij van wat de app nu wel en niet ziet
    return d


# Voor stappen die zelf geen hints hebben, per gebeurtenis. De derde zegt altijd "Vraag je docent".
STANDAARD_HINTS = {
    "usb_detected": [_h("Zit de Crazyradio goed in de usb-poort? Probeer een andere poort.", 30, "zoek_knop"),
                     _h("Steek de Crazyradio eruit en weer erin. Klik daarna op Zoeken.", 90, "zoek_knop"),
                     _h(DOCENT, 180, "zoek_knop", True)],
    "assigned_drone_connected": [_h("Staat de drone aan en heb je de goede drone gekozen?", 30, "verbind_knop"),
                                 _h("Klik op de verbindknop en wacht tot de kaart van de drone 'verbonden' toont.", 90, "drone_lijst"),
                                 _h(DOCENT, 180, "drone_lijst", True)],
    "telemetry_received": [_h("Zie je cijfers bij de accu en de verbinding? Wacht even, ze komen elke seconde.", 30, "drone_kaart"),
                           _h("Verbreek de drone en verbind hem opnieuw met de knop op de kaart.", 90, "drone_kaart"),
                           _h(DOCENT, 180, "drone_kaart", True)],
    "telemetry_changed": [_h("Kantel de drone met je hand een klein beetje. Kijk of de hoek op het scherm verandert.", 30, "drone_3d"),
                          _h("Kantel rustig verder, ook naar de andere kant. De hoek moet meebewegen.", 90, "drone_3d"),
                          _h(DOCENT, 180, "drone_3d", True)],
    "battery_read": [_h("Kijk op de kaart van de drone naar het accupercentage en de spanning.", 30, "accumeting"),
                     _h("Zit de accu goed vast en staat de drone aan?", 90, "drone_kaart"),
                     _h(DOCENT, 180, "drone_kaart", True)],
    "flow_deck_detected": [_h("Zit het Flow deck goed op de drone, met de sensor naar beneden?", 30, "drone_kaart"),
                           _h("Controleer of de pinnetjes recht in de connector zitten.", 90, "drone_kaart"),
                           _h(DOCENT, 180, "drone_kaart", True)],
    "link_quality": [_h("Staat de drone dicht genoeg bij de laptop?", 30, "drone_kaart"),
                     _h("Steek de Crazyradio goed vast en haal obstakels tussen drone en laptop weg.", 90, "drone_kaart"),
                     _h(DOCENT, 180, "drone_kaart", True)],
    "controller_input": [_h("Is de controller aangesloten en aan? Beweeg een stick en kijk of het scherm reageert.", 30, "les_status"),
                         _h("Probeer een andere usb-poort voor de controller.", 90, "les_status"),
                         _h(DOCENT, 180, "les_status", True)],
}

