# Plan: lesplaatjes uit de eigen app

Alleen onderzoek. Er is niets gebouwd of gewijzigd behalve dit bestand. Gelezen: `tools/maak_handleiding_plaatjes.py`, `test_browser.py`, `tools/maak_cursus.py`, alle `cursus/*/les.json`, `issues.txt`.

## 1. Hoe plaatjes nu ontstaan

- **`tools/maak_handleiding_plaatjes.py`** start een eigen server (`start_interface.py --no-browser --port N`, met of zonder `--sim`) met tijdelijke instellingen (`CF_DATA_DIR`, `CF_SETTINGS_FILE`, `CF_ADMIN_FILE`) en stuurt met **Playwright (Chromium)** een venster van 1500×900 aan. `shot()` maakt een screenshot van de pagina of van één element (`.sidebar`, `.inspector`, `#deck-ring`) en zet Buzz weg met `#buzz-dock{display:none}`. Resultaat: `handleiding/afbeeldingen/*.png` (en `lessen/afbeeldingen/scripts-les.png`).
- **`test_browser.py`** gebruikt dezelfde start-methode (poort 8098, `--sim`) en slaat optioneel schermafbeeldingen op (`CF_SHOTS`). Overslaan als Playwright ontbreekt.
- **Hergebruik: ja.** `start_server`/`stop_server`/`schoon`/`shot` en de `met_drone`-stap (alle nepdrones verbinden en wachten tot `#deck-ring` zichtbaar is) zijn precies wat nodig is. Aanbevolen: die hulpfuncties verplaatsen naar een gedeelde module, of `tools/maak_lesplaatjes.py` ze importeren.
- **Headless Edge of Chrome zonder Playwright:** kan (ik deed dat in deze sessie met `--remote-debugging-port` en een CDP-script), maar Playwright is voor wachten op elementen en screenshots van één element veel eenvoudiger. Playwright is op deze computer **niet geïnstalleerd** (`ModuleNotFoundError`). Playwright kan ook de al aanwezige Edge gebruiken met `channel="msedge"`, dus geen aparte Chromium-download nodig.
- **Wat faalt door de oude lesknoppen (0.5.2):** `test_browser.py` regels ±106 tot 124 en ±149 verwachten `.les-card`, `#les-count`, `#les-prev`, `#les-next`, `#les-back`, `#les-list` en `.les-open`. Die bestaan niet meer (oude lessen uit Scripts gehaald, `web/lessons.js` weg). Die stappen falen of lopen in een timeout. `maak_handleiding_plaatjes.py` maakt in zijn Scripts-deel `scripts-les.png` van het oude lessenpaneel; die opname klopt niet meer. **Herstel:** het blok "Scripts, lessen en modi" in `test_browser.py` vervangen door een test van het Les-paneel (`#les-open` klikken, `.cur-row` telt 7, een rij openen, stappenrail, grote afbeelding) en het oude lesplaatje uit het script halen. De bestanden `lessen/afbeeldingen/scripts-les.png` kunnen blijven staan.
- **Let op:** issues **#010 en #012 staan niet in `issues.txt`** (het eindigt bij #009). Ze moeten nog worden aangemaakt: #010 voor de zichtbare plaatsaanduidingen, #012 voor de falende browsertest.

## 2. Stappen en afbeeldingen

Legenda: **A** = heeft al afbeelding of video; **P** = zichtbare plaatsaanduiding in de tekst (`[AFBEELDING/SCHERMAFBEELDING TOEVOEGEN: …]`); `[FOTO TOEVOEGEN: …]` wordt al door `maak_cursus.py` weggehaald. In de levels 1 tot 6 heeft **geen enkele stap** een afbeelding; Les 1 heeft 19 stappen.

| Les | Stap-ID | Titel | A | P | Screenshot uit eigen app? |
|---|---|---|---|---|---|
| 1 | wat-ga-je-maken | Wat ga je maken? | 2 afb. | nee | nee, van de docent |
| 1 | stap-2/3/4 | Monteer motoren, propellers, prop guards | afb. + video | stap-2/3 P (foto) | nee, van de docent (hardware) |
| 1 | stap-5, 6, 8 | Foam pad, pins, accu | video | stap-6 P (exploded view) | nee, van de docent |
| 1 | stap-7 | Monteer de Flow Deck V2 | nee | P (optical flow/ToF) | nee, van de docent |
| 1 | stap-9 | Eerste keer inschakelen | video | P (M1 tot M4, LED's) | nee, van de docent |
| 1 | stap-10 | Sluit de Crazyradio aan | nee | P (schermafbeelding) | **ja**: Panel, `.sidebar` met radio (in `--sim` ontbreekt de echte dongel, zie voorbehoud) |
| 1 | stap-11 | Verbind jouw Crazyflie | nee | P | **ja**: Panel, setkaart in `.sidebar` met verbonden drone |
| 1 | stap-12 | Controleer verbinding en telemetry | nee | 2× P (Panel + roll/pitch/yaw) | **ja** voor het Panel (`.inspector` met accu, link, attitude); de roll/pitch/yaw-tekening: nee, van de docent |
| 1 | checkpoints, safety, opdracht | | nee | nee | nee (geen scherm) |
| 2 | usb | Sluit controller en Crazyradio aan | nee | nee | ja: `.sidebar`; controller: nee, van de docent |
| 2 | controller-map | Leer de controller kennen | nee | nee | nee, controller is hardware (docent) |
| 2 | connect | Verbind je eigen Crazyflie | nee | nee | ja: `.sidebar` |
| 2 | flow-check | Controleer de Flow deck | nee | nee | ja: `#deck-ring` |
| 2 | axis-trainer, hover-trainer, predict | Roll/pitch/yaw/thrust, Hover | nee | nee | ja: Panel `.inspector` (attitude en besturing) |
| 2 | takeoff, hover, pitch/roll/yaw/height-flight, land | Vluchtstappen | nee | nee | ja: besturing in het Panel (alleen tonen, niet vliegen) |
| 2 | floor, ground-effect, flight-area, preflight | | nee | nee | nee, fysiek of tekening (docent) |
| 3 | flow, variables, directions, vectors, yaw, square, circle, figure-eight | Fly a Square, Circle, enz. | nee | nee | ja: Scripts, editor met voorbeeldscript + simulatiebeeld (`#sc-sim-canvas`) |
| 4 | directions, read, multiple, missing, detective, compare, free-space | Sensor Detective | nee | nee | ja: Scripts, console met sensorwaarden; `drone-bovenaanzicht.svg` en `multiranger-richtingen.svg` bestaan al (herbruikbaar) |
| 5 | if, missing, loop, behavior, compare, stop, distance, center | Don't Crash | nee | nee | ja: Scripts, editor en simulatie |
| 6 | setup, conditions, states, test, mission, choose, two | A to B | nee | nee | ja: Scripts, editor en simulatie; `setup`: nee (opstelling, docent) |
| 7 | point, list, drift, map, patterns, home | Make a Map | nee | nee | ja: Panel met kaart (`.center` mapping) en Scripts |

(In `cursus/` heten de lessen `level-0` tot `level-6`, in het paneel Les 1 tot 7.)
De exacte koppeling van elke stap aan scherm en element gebeurt in de lijst uit punt 3. Bij twijfel krijgt een stap geen screenshot.

## 3. Voorstel

**Lijst (één klein bestand):** `tools/lesplaatjes.json`, per plaatje: `les`, `stap` (stap-ID), `naam` (bestandsnaam, bijvoorbeeld `usb-radio.png`), `scherm` (`panel` of `scripts`), `modus` (`sim`), `voorbereiding` (vaste lijst: `verbind_drones`, `open_script:<naam>`, `wacht:#deck-ring`), `element` (CSS-selector, leeg is hele pagina), optioneel `rand` (kleur uit een vaste lijst) en `alt` (tekst). De lijst bevat alleen veilige, vaste acties (geen vrije code).

**Script `tools/maak_lesplaatjes.py`:** gebruikt de hulpfuncties van `maak_handleiding_plaatjes.py` (start de server met `--sim`, wacht tot de drones zijn verbonden, zet Buzz en meldingen weg, vast venster 1500×900, thema donker en licht naar keuze) en schrijft naar `cursus/<les>/media/gen/<naam>.png`. Een optionele rand tekent het script met een CSS-outline vlak voor de opname. Draait zonder netwerk; foutmelding bij een ontbrekend element. Eén keer draaien na elke UI-wijziging.

**Koppeling in de converter:** `maak_cursus.py` leest `tools/lesplaatjes.json` en voegt voor elke vermelde stap een `media`-item (`type: image`, `src`, `alt`) toe, na eventuele docentplaatjes. De bestaande regels in `check_lessen.py` (bestand bestaat, toegestane extensie) controleren het. Een stap uit de lijst zonder gegenereerd bestand levert een foutmelding, geen kapotte verwijzing. De stap-ID's blijven ongewijzigd, dus `ids.lock` en voortgang blijven kloppen.

**Plaatsaanduidingen weg (#010):** in `maak_cursus.py` de ene regel `^\[FOTO TOEVOEGEN` uitbreiden naar `^\[(FOTO|AFBEELDING|SCHERMAFBEELDING|VIDEO)[^\]]*TOEVOEGEN[^\]]*\]\s*$`. In `check_lessen.py` een regel toevoegen die faalt als `TOEVOEGEN:` nog in de lestekst staat. Zo komt een nieuwe plaatsaanduiding uit de bron nooit in het paneel.

**Voorbehouden:**
- **Hardware en echte radio:** in `--sim` bestaat geen echte Crazyradio. De stap `stap-10` toont dus de sim-situatie (`radio_count` 1), niet een echte dongel. Dat moet in `alt` staan, of de docent levert die opname.
- **Playwright** moet geïnstalleerd worden (`pip install playwright`, daarna `channel="msedge"` of `playwright install chromium`).
- **Auteursrecht:** `cursus/` en `lessons-source/` staan in `.gitignore`; de gegenereerde plaatjes in `cursus/` komen dus niet op GitHub, tenzij dat later verandert. Plaatjes uit de eigen app zijn wel vrij te gebruiken.
- **Thema:** een plaatje is donker of licht. Voorstel: donker, zoals de handleiding.
- Plaatjes die de docent levert blijven voorrang houden; de gegenereerde komen eronder.
