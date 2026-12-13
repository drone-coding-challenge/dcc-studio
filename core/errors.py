"""
Foutmeldingen in gewone taal, met erbij wat je kunt doen.

explain(fout) geeft een zin terug die je aan de gebruiker laat zien.
Nieuwe meldingen voeg je toe aan HINTS: (stukje tekst uit de fout, uitleg).
"""

# (stukje tekst uit de fout, uitleg, handleiding-pagina of None)
# Herstarten van de pc staat nooit in een melding: eerst kleinere stappen (radio eruit en erin, drone uit en aan,
# app opnieuw starten). Zie FOUTMELDINGEN.md.
HINTS = [
    ("Too many packets lost",
     "De drone antwoordt niet. Staat hij aan en is de accu vol? Klopt het radio-adres in Instellingen? "
     "Zet de drone uit en weer aan en probeer opnieuw.", "05-verbinden.md#geen-drone-in-de-lijst"),
    ("Cannot find a Crazyradio",
     "Geen Crazyradio gevonden. Haal de Crazyradio uit de pc en steek hem er weer in. Op Windows heeft hij de "
     "juiste driver nodig (Zadig, zie README).", "05-verbinden.md#stappen"),
    ("No such device",
     "Geen Crazyradio gevonden. Haal de Crazyradio uit de pc, steek hem er weer in en probeer opnieuw.",
     "05-verbinden.md#stappen"),
    ("Access denied",
     "Windows geeft geen toegang tot de Crazyradio. Sluit de cfclient en andere scripts die de radio gebruiken, "
     "haal de Crazyradio eruit en steek hem er weer in. Helpt dat niet: installeer de driver opnieuw met Zadig.",
     "05-verbinden.md#stappen"),
    ("Resource busy",
     "De Crazyradio is nog in gebruik (bijvoorbeeld door een script dat nog stopt of de cfclient). Wacht een "
     "paar seconden en probeer opnieuw. Helpt dat niet: haal de Crazyradio uit de pc en steek hem er weer in.",
     "10-problemen.md"),
    ("Errno 16",
     "De Crazyradio is nog in gebruik. Wacht een paar seconden en probeer opnieuw. Helpt dat niet: haal de "
     "Crazyradio uit de pc en steek hem er weer in.", "10-problemen.md"),
    ("LIBUSB_ERROR",
     "Probleem met de USB-verbinding van de Crazyradio. Haal hem eruit en steek hem in een andere USB-poort. "
     "Sluit ook de cfclient.", "05-verbinden.md#stappen"),
    ("Flow deck", "Het Flow deck wordt niet gezien. Controleer of het goed onder de drone zit "
     "(pinnetjes recht) en zet de drone uit en aan.", "03-accu-en-lampjes.md"),
    ("Multi-ranger", "Het Multi-ranger deck wordt niet gezien. Controleer of het goed op de "
     "drone zit en zet de drone uit en aan.", "07-sensoren.md"),
    ("not in param TOC", "Deze parameter bestaat niet op deze drone. Controleer de naam.", None),
    ("not in the TOC", "Deze parameter bestaat niet op deze drone. Controleer de naam.", None),
    ("Invalid URI", "Het radio-adres klopt niet. Het moet er zo uitzien: "
     "radio://0/80/2M/E7E7E7E701", "05-verbinden.md#stappen"),
    ("No module named 'cflib'",
     "cflib is niet geïnstalleerd. Start via start.bat, of typ: python -m pip install -r requirements.txt", None),
    ("No module named", "Er mist een Python-pakket. Start via start.bat, of typ: "
     "python -m pip install -r requirements.txt", None),
    ("Address already in use", "De interface draait al (of een ander programma gebruikt "
     "poort 8080). Sluit het andere venster of start met --port 8081.", None),
    ("Permission denied", "Geen toegang tot een bestand. Staat het open in een ander "
     "programma, zoals Excel? Sluit het en probeer opnieuw.", None),
    ("Geen metingen", "Er zijn geen metingen opgeslagen. Is de drone wel opgestegen?", None),
]

MANUAL = "/handleiding/"


def explain(error):
    text = str(error) or type(error).__name__
    for needle, hint, page in HINTS:
        if needle.lower() in text.lower() or needle in type(error).__name__:
            return f"{hint} Zie de handleiding: {MANUAL}{page}" if page else hint
    return f"Er ging iets mis: {text}"
