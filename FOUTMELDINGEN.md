# Foutmeldingen

Alle meldingen die de student kan zien. Gemaakt voor versie 0.9.7. Camera-meldingen staan er alleen voor zover ze al op main bestonden.

Regels voor meldingen:
- Een melding zegt wat er is en wat de student zelf kan doen, zonder technische fouttekst.
- Eerst de kleinste stap: Crazyradio eruit en erin, drone uit en aan, app opnieuw starten. De pc herstarten staat in geen enkele melding (laatste controle: versie 0.9.7).
- Meldingen over hardware, verbinden en accu verwijzen naar een hoofdstuk van de handleiding (`/handleiding/...`).

## 1. Vertaalde fouttekst (core/errors.py)

`explain(fout)` zet technische fouten van cflib/USB om. Gebruikt bij verbinden, vliegen, motortest, decktest en scannen.

| Fout bevat | Oorzaak | Wat de student leest | Handleiding |
|---|---|---|---|
| `Too many packets lost` | zie tekst | De drone antwoordt niet. Staat hij aan en is de accu vol? Klopt het radio-adres in Instellingen? Zet de drone uit en weer aan en probeer opnieuw. | 05-verbinden.md#geen-drone-in-de-lijst |
| `Cannot find a Crazyradio` | zie tekst | Geen Crazyradio gevonden. Haal de Crazyradio uit de pc en steek hem er weer in. Op Windows heeft hij de juiste driver nodig (Zadig, zie README). | 05-verbinden.md#stappen |
| `No such device` | zie tekst | Geen Crazyradio gevonden. Haal de Crazyradio uit de pc, steek hem er weer in en probeer opnieuw. | 05-verbinden.md#stappen |
| `Access denied` | zie tekst | Windows geeft geen toegang tot de Crazyradio. Sluit de cfclient en andere scripts die de radio gebruiken, haal de Crazyradio eruit en steek hem er weer in. Helpt dat niet: installeer de driver opnieuw met Zadig. | 05-verbinden.md#stappen |
| `Resource busy` | zie tekst | De Crazyradio is nog in gebruik (bijvoorbeeld door een script dat nog stopt of de cfclient). Wacht een paar seconden en probeer opnieuw. Helpt dat niet: haal de Crazyradio uit de pc en steek hem er weer in. | 10-problemen.md |
| `Errno 16` | zie tekst | De Crazyradio is nog in gebruik. Wacht een paar seconden en probeer opnieuw. Helpt dat niet: haal de Crazyradio uit de pc en steek hem er weer in. | 10-problemen.md |
| `LIBUSB_ERROR` | zie tekst | Probleem met de USB-verbinding van de Crazyradio. Haal hem eruit en steek hem in een andere USB-poort. Sluit ook de cfclient. | 05-verbinden.md#stappen |
| `Flow deck` | zie tekst | Het Flow deck wordt niet gezien. Controleer of het goed onder de drone zit (pinnetjes recht) en zet de drone uit en aan. | 03-accu-en-lampjes.md |
| `Multi-ranger` | zie tekst | Het Multi-ranger deck wordt niet gezien. Controleer of het goed op de drone zit en zet de drone uit en aan. | 07-sensoren.md |
| `not in param TOC` | zie tekst | Deze parameter bestaat niet op deze drone. Controleer de naam. | - |
| `not in the TOC` | zie tekst | Deze parameter bestaat niet op deze drone. Controleer de naam. | - |
| `Invalid URI` | zie tekst | Het radio-adres klopt niet. Het moet er zo uitzien: radio://0/80/2M/E7E7E7E701 | 05-verbinden.md#stappen |
| `No module named 'cflib'` | zie tekst | cflib is niet geïnstalleerd. Start via start.bat, of typ: python -m pip install -r requirements.txt | - |
| `No module named` | zie tekst | Er mist een Python-pakket. Start via start.bat, of typ: python -m pip install -r requirements.txt | - |
| `Address already in use` | zie tekst | De interface draait al (of een ander programma gebruikt poort 8080). Sluit het andere venster of start met --port 8081. | - |
| `Permission denied` | zie tekst | Geen toegang tot een bestand. Staat het open in een ander programma, zoals Excel? Sluit het en probeer opnieuw. | - |
| `Geen metingen` | zie tekst | Er zijn geen metingen opgeslagen. Is de drone wel opgestegen? | - |

## 2. Meldingen na een script (gui/scripts.py)

| Melding | Waar | Oorzaak | Wat de student doet |
|---|---|---|---|
| Landen… (de drone daalt rustig, dit duurt tot 8 s) | `ScriptRunner.stop` | Stop is ingedrukt, het script mag landen (MotionCommander daalt met 0,2 m/s) | Wachten tot "gestopt" verschijnt. Pas na 8 s wordt het script hard gestopt. Noodstop blijft direct |
| Drone X is niet meer verbonden met het paneel. Klik op Opnieuw verbinden… | `ScriptRunner._reconnect_after` + rode balk onder de console | Na het script lukte opnieuw verbinden niet in 5 pogingen (radio nog bezet, drone uit, accu leeg) | Op **Opnieuw verbinden** klikken. Lukt dat niet: Crazyradio eruit en erin, drone aan controleren |
| Loskoppelen van de drone duurt te lang… | `ScriptRunner.start` | Verbinding met het paneel gaat niet dicht | Drone uit en aan, of Crazyradio eruit en erin |
| Drone X is bezig. Laat eerst landen. | `ScriptRunner.start` | Script starten terwijl de drone vliegt | Eerst landen |

## 3. Alle waarschuwingen en fouten in het logboek (automatisch uit de code gehaald)

De tekst staat zoals in de code; `…` is een ingevulde waarde (drone, getal, fouttekst). Fouten (`error`) komen ook als venster met OK.


### core/flight.py

| Regel | Niveau | Melding |
|---|---|---|
| 75 | error | …: fout tijdens de vlucht (…) |

### gui/api.py

| Regel | Niveau | Melding |
|---|---|---|
| 376 | warn | Afsluiten via de admin-pagina |
| 436 | warn | Wissen en bijwerken via de admin-pagina: nieuwste versie ophalen… |
| 452 | warn |  |
| 454 | warn |  |
| 489 | warn | Grens van Admin: … |
| 443 | error | Bijwerken mislukt, er is niets gewist |

### gui/drone_link.py

| Regel | Niveau | Melding |
|---|---|---|
| 289 | error |  |
| 310 | error | …: opnieuw verbinden lukt niet. Staat de drone aan en is de accu vol? Klik daarna op Verbinden. |
| 666 | warn | …: uitval gesimuleerd |
| 680 | warn | …: storing nagedaan: … |
| 739 | error |  |
| 240 | warn | …: decks konden niet gelezen worden (de drone antwoordt traag). Verbreek en verbind opnieuw |
| 257 | warn | …: geen Flow-, Lighthouse- of Loco-deck. Verbinden en testen kan, zelf vliegen niet |
| 265 | warn | …: eerst landen, dan verbreken |
| 333 | warn | …: na het landen meldt de firmware: … (…). … |
| 529 | warn | …: kan nu niet opstijgen (…) |
| 546 | warn | …: opstijgen geweigerd. … |
| 558 | warn | …: opstijgen afgebroken |
| 692 | warn | …: armen kan alleen als hij verbonden is en op de grond staat |
| 699 | error | …: armen lukt niet. … |
| 1035 | warn | …: calibreren kan alleen als hij verbonden is en op de grond staat |
| 1048 | warn | …: te weinig metingen binnengekomen om te calibreren |
| 1054 | warn | …: calibreren mislukt: de drone beweegt. Zet hem plat neer, raak hem niet aan en probeer opnieuw |
| 1074 | warn |  |
| 1166 | warn | …: motortest kan alleen als hij verbonden is en op de grond staat |
| 1169 | warn | …: motortest alleen op de grond |
| 1221 | warn | …: … zit niet op deze drone |
| 1224 | warn | …: decks testen kan alleen als hij verbonden is en stilstaat |
| 1243 | warn | …: de lampjes bedienen kan alleen als hij verbonden is |
| 1252 | warn | …: de drone kent de lampjesinstelling ring.effect niet, dus de firmware ziet geen LED-ring. Gevonden decks: …. Zit het deck goed vast en is de firmware bijgewerkt? |
| 1353 | warn | …: … zit niet op deze drone |
| 1357 | warn | …: parameter … bestaat niet in deze firmware. Wel gevonden: … |
| 1502 | warn | …: propellertest kan alleen op de grond |
| 370 | error | …: landen mislukt (…) |
| 551 | warn |  |
| 709 | warn | …: deze cflib-versie kan niet ontarmen |
| 755 | error | …: kan niet opstijgen. … |
| 774 | error |  |
| 869 | error | …: fout tijdens vliegen. … |
| 915 | warn | …: stijgsnelheid instellen lukt niet. … |
| 992 | warn | …: deze firmware kan het Flow deck niet tijdelijk uitzetten (motion.disable ontbreekt); opstijgen gaat met het Flow deck aan |
| 1042 | warn | …: calibreren afgebroken |
| 1198 | error | …: motortest mislukt. … |
| 203 | warn |  |
| 219 | error | …: verbinden mislukt. … |
| 305 | warn | …: hangt nog in de lucht, veilig landen |
| 797 | error | …: de firmware meldt dat de drone is gecrasht of omgevallen, de motoren zijn uit. Zet hem rechtop en probeer opnieuw |
| 484 | warn | …: … |
| 790 | warn | …: accu bijna leeg (… V), landen |
| 807 | warn | …: het Flow deck ziet de vloer slecht (kwaliteit …, goed is boven …). Daardoor kan de drone wegdrijven. Meer licht of een vloer met meer contrast helpt |
| 820 | warn | …: …, die kant op kan niet |
| 1319 | warn | …: regenboogtest gestopt, schrijven naar de lampjes lukt niet. … |

### gui/gamepad.py

| Regel | Niveau | Melding |
|---|---|---|
| 151 | warn | Controller losgekoppeld |
| 179 | error | Noodstop via de controller |
| 235 | warn | Controller: open eerst een script in het tabblad Scripts |
| 240 | warn | Controller: script … starten lukt niet. … |
| 127 | warn | Controller gevonden, maar het paneel mag hem niet lezen (…). Draai ./install_ubuntu.sh opnieuw en log uit en weer in |

### gui/hub.py

| Regel | Niveau | Melding |
|---|---|---|
| 58 | warn |  |
| 155 | error | NOODSTOP: alle motoren uit |
| 157 | warn | Noodstop gedrukt, maar er is geen drone met het paneel verbonden |
| 253 | error | Toevoegen lukt niet automatisch: … Pas het aan in Instellingen. |
| 268 | warn | Land eerst alle drones |
| 215 | warn |  |
| 220 | warn | Nieuwe drone gevonden op …. Klik Toevoegen om hem te gebruiken |
| 222 | warn |  |
| 227 | error | Zoeken mislukt. … |
| 235 | warn | Meerdere drones gebruiken staat uit. Een beheerder zet dat aan op de admin-pagina. |
| 237 | warn | Er zijn al … drones, meer kan niet. |
| 294 | warn | Geen drone om te testen |
| 359 | warn |  |
| 178 | warn | Zoeken kan niet tijdens een missie |
| 183 | warn | Zoeken kan niet terwijl … vliegt. Land eerst |
| 282 | warn | … nieuwe drones gevonden. Kies je eigen drone met Toevoegen (lijst onder de zoekknoppen) |
| 340 | warn | …: nieuw radio-adres werkt na opnieuw verbinden |

### gui/mission.py

| Regel | Niveau | Melding |
|---|---|---|
| 64 | warn | Er loopt al een missie |
| 67 | warn | Land eerst alle drones die met de hand vliegen |
| 107 | error | Geen enkele drone is klaar om te vliegen. Bekijk de meldingen hierboven. |
| 288 | warn | Missie gestopt, alle drones landen |
| 95 | warn | …: doet niet mee (…) |
| 98 | warn | …: doet niet mee, voor de kaart zijn een Flow deck en een Multi-ranger nodig |
| 105 | warn | …: doet niet mee, controle niet in orde |
| 205 | error | …: kan niet opstijgen. … |
| 218 | error | …: fout in missie. … |
| 271 | error | Kaart maken mislukt. … |
| 283 | warn | …: uit de missie gehaald, de andere drones gaan door |
| 128 | warn | …: … |
| 130 | warn | …: … |

### gui/scripts.py

| Regel | Niveau | Melding |
|---|---|---|
| 544 | warn | Drone …: opnieuw verbinden mislukt (poging …/…) |
| 549 | error |  |
| 619 | warn | Noodstop na het script: Crazyradio niet bereikbaar (…). De drone stopt zelf zodra er geen commando's meer komen |
| 624 | warn | …: motoren uit en ontarmd |
| 626 | warn | …: geen antwoord op de noodstop (de drone stopt zelf zodra er geen commando's meer komen) |
| 540 | warn | Drone …: opnieuw verbinden gaf een fout (…) |

### gui/server.py

| Regel | Niveau | Melding |
|---|---|---|
| 44 | warn | Kies eerst een drone. |
| 273 | warn | Camera-instelling niet opgeslagen: … |
| 57 | error |  |
| 188 | error | Commando mislukt. … |
| 84 | warn | Er draait een script dat de Crazyradio gebruikt. Stop het script eerst, dan kun je zoeken |
| 100 | warn | Onbekend commando of drone: … |
| 152 | warn | …: parameters schrijven kan alleen als de drone op de grond staat |
| 171 | warn | Onbekend commando: … |
| 157 | warn | …: de waarde voor … moet een getal zijn |

## 4. Testlijst voor Bas (met de hand)

Vink af wat je gezien hebt. Zonder drone kan alles met `--sim` behalve de punten met (drone).

| # | Wat je ziet | Zo roep je het op |
|---|---|---|
| 1 | Armen werkt (geen "Supervisor not defined") | (drone) Verbinden, Armen. Daarna een standaardscript, bv. 02 Hover 5 seconden. In `--sim` ook |
| 2 | Landen… in de console | Start 02 Hover en druk meteen op **Stop**. De console toont "Stoppen…" en "Landen…", de drone landt zelf (vanaf ruim 0,4 m) |
| 3 | Noodstop blijft direct | Start een script en druk op **Noodstop**: motoren meteen uit |
| 4 | Rode balk "niet meer verbonden" + Opnieuw verbinden | (drone) Start een script, trek tijdens het script de Crazyradio uit. Na het einde verschijnt de balk. Steek hem erin, klik op Opnieuw verbinden |
| 5 | Resource busy opgelost | (drone) Start een script en stop het meteen, herhaal 5 keer. Het paneel verbindt daarna vanzelf opnieuw. Of: open de cfclient tegelijk, dan komt de melding uit sectie 1 |
| 6 | Laden / Vol bij de accu | (drone) Sluit de drone op de lader aan terwijl hij verbonden is: bij de accu staat "⚡ Laden", na het laden "🔌 Vol" |
| 7 | Buzz standaard antwoord | Typ bij Buzz: "verbinden lukt niet", "drone stijgt niet op", "hoe land ik", "resource busy", "noodstop". Antwoord komt meteen, met link naar de handleiding |
| 8 | Buzz past een antwoord aan | Pas een tekst aan in `knowledge/standaard_antwoorden.json`, stel dezelfde vraag opnieuw (geen herstart nodig) |
| 9 | Geen Crazyradio | (drone) Verbinden zonder Crazyradio: melding "Geen Crazyradio gevonden. Haal de Crazyradio uit de pc…" + link |
| 10 | Drone antwoordt niet | (drone) Drone uit, dan Verbinden: "De drone antwoordt niet…" + link |
| 11 | Ongeldig radio-adres | Instellingen: adres `abc` invullen, Verbinden |
| 12 | Accu bijna leeg | (drone) Vlieg tot de accu laag is: melding "accu bijna leeg", de drone landt |
| 13 | Script met fout | Script met `print(1/0)` starten: console rood, "stopte met foutcode 1" |
| 14 | Script te lang | Admin: maximale scripttijd laag zetten, script met een lus starten |
