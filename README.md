# Crazyfly Coding - versie 0.4

Eén centraal paneel voor de Crazyflie. In de browser (op dezelfde computer) bedien je de
drones, breng je een kamer in kaart, schrijf je Python-scripts en stel je alles in. Met
nepdrones (`--sim`) probeer je alles zonder drone. Repository:
https://github.com/BasDijkstra1/CrazyflyClaude

## Starten

```
python -m pip install -r requirements.txt   # één keer
python start_interface.py --sim             # zonder drone (nepdrones)
python start_interface.py                   # met drones (Crazyradio nodig)
```

Op Windows kan ook met dubbelklikken: `start.bat` (met drones) of `start_simulatie.bat`
(zonder drones). `start.bat` installeert de pakketten zelf als ze ontbreken. De browser
opent vanzelf op **http://localhost:8080** (de poort staat in Admin). Ctrl+C in het venster
laat alle drones landen en sluit de verbindingen. Ubuntu: zie hieronder.

## Thema's

Het paneel heeft twee thema's: **donker** (standaard) en het lichte **Saxion-thema**. Met de
knop ◐ (**Licht of donker**) rechtsboven wissel je; de keuze wordt in de browser onthouden.
De stijl staat beschreven in [docs/Visual Style Guide.md](docs/Visual%20Style%20Guide.md).

## Lessen

De knop **Les** opent de studentenroute bij **Les 1 - Fly!**. In versie 0.9.12 zijn de eerste vijf schermen interactief uitgewerkt. De overige schermen zijn beschikbaar als naslag. Via **Admin → Tutorial Lab** kies je een scherm en test je de studentenweergave met gesimuleerde of live status. De les, media en vaste hints zijn lokaal beschikbaar.

De offline bron voor Les 1–6 staat onder `lessons-source/docs/` en is vastgezet op [DCC Course 548aeef](https://github.com/drone-coding-challenge/dcc-course/commit/548aeefbe8d4069fe2bc42c5055ce0765f14311c). Gebruik `python tools/maak_cursus.py` gevolgd door `python tools/check_lessen.py` om de lesbestanden opnieuw te maken. De import gebruikt de Markdown-koppen uit `steps.json`. Eigen hints staan in `tools/eigen_hints.json`.

Build & Connect blijft docentnaslag. Bestaande resultaten onder `level-*` blijven opgeslagen onder die ID's. De nieuwe `lesson-*`-route begint met verse beoordelingen. Simulatie, hardware en Tutorial Lab hebben elk hun eigen voortgang. De [teststappen voor versie 0.9.12](TESTPLAN-HARDWARE.md#tutorial-foundation-0912) beschrijven de eerste vijf schermen, de Ubuntu USB-proef en de resterende validatie.

## Nieuwe laptop in één keer

Op een kale Ubuntu 24.04-laptop, in een terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/BasDijkstra1/CrazyflyClaude/main/nieuwe_laptop.sh | bash
```

Het script haalt de repository op naar `~/CrazyflyCoding` en draait `install_ubuntu.sh --service`:
pakketten, Python-omgeving, Crazyradio, de service `crazyfly-coding`, het icoon **Crazyfly Coding**
en het update-icoon. Daarna één keer herstarten. De repository is publiek: inloggen is niet nodig.
Opties (achter `bash -s --`): `--droogloop` laat alleen zien wat er zou gebeuren, `--ja` slaat de
bevestigingsvraag over.

## Overstappen van de oude versie

Staat er nog de oude software (het originele project, in `~/CrazyflieDroneCoding` met de service
`crazyflie-panel`)? Draai dan dezelfde regel als hierboven. Het script herkent de oude installatie en doet
dit, in deze volgorde:

1. Het maakt een back-up van alles wat niet in git staat (instellingen, wachtwoord van Admin,
   vluchtgegevens, eigen scripts en Buzz) in `~/crazyfly-backup-<datum>`. Mislukt dat, dan stopt het
   en wordt er niets verwijderd.
2. Het vraagt om bevestiging en stopt dan de oude service, zodat er nooit twee panelen op poort 8080
   draaien. Daarna verwijdert het alleen de bekende oude onderdelen: de service, de polkit-regel, het
   menu-item, de autostart, de iconen **Crazyflie Control** en **Control Panel updaten** en de map
   `~/CrazyflieDroneCoding`.
3. Het haalt Crazyfly Coding vers op in `~/CrazyflyCoding` en maakt de nieuwe service, het menu-item
   en de iconen.
4. Het zet de back-up terug en herstart het paneel.

Probeer eerst met `curl -fsSL https://raw.githubusercontent.com/BasDijkstra1/CrazyflyClaude/main/nieuwe_laptop.sh | bash -s -- --droogloop`.
Doe dit niet tijdens een vlucht: bij het stoppen van de service landen de drones. De back-up blijft
staan tot je hem zelf verwijdert.

## Installeren en starten op Ubuntu (22.04 of nieuwer)

```bash
cd CrazyflyClaude
./install_ubuntu.sh              # pakketten, .venv, Crazyradio en iconen
./start.sh --sim                 # proberen met nepdrones
./start.sh                       # met echte drones
```

Open daarna **http://localhost:8080**. Na de eerste installatie één keer uit- en inloggen
(of herstarten), omdat je dan in de groep `plugdev` zit. Zonder die groep mag je sessie de
Crazyradio niet gebruiken. Steek de Crazyradio na de installatie opnieuw in de USB-poort.

Automatisch starten bij het opstarten van de computer (systemd):

```bash
./install_ubuntu.sh --service
systemctl status crazyfly-coding          # status
journalctl -u crazyfly-coding -f          # logboek
sudo systemctl restart crazyfly-coding    # na het wijzigen van poort of luisteradres
```

**Admin-wachtwoord:** op elke laptop geldt hetzelfde vaste wachtwoord dat Bas heeft gekozen (in de code staat
alleen de hash), ook als daar eerder een ander wachtwoord was ingesteld. Het kan niet op de admin-pagina
worden gewijzigd. Alleen een bestand `deploy/admin_preset.json` (zie hieronder) gaat voor het vaste wachtwoord.

**Voor meerdere laptops met een eigen gedeeld wachtwoord:**

```bash
python3 set_admin_password.py     # één keer, op je eigen computer: maakt deploy/admin_preset.json
```
Kopieer daarna de hele map (met dat bestand erin) naar elke laptop en draai daar
`./install_ubuntu.sh --service`. Het wachtwoord staat alleen als hash in `deploy/admin_preset.json`
en geldt op elke laptop. Wijzigen kan op de admin-pagina; de nieuwe hash komt dan in dat bestand, dat je daarna naar de andere laptops kopieert. Andere sleutels in dat bestand,
zoals `"manual_url"`, gelden als standaardwaarde op elke laptop.

Wat de installatie met `--service` regelt:
- het paneel start bij het opstarten van de laptop, en de browser opent bij het inloggen;
- een icoon **Crazyfly Coding** op het bureaublad en in het programmamenu start het paneel
  (of opent het, als het al draait);
- afsluiten kan alleen via **Admin → Paneel afsluiten** (de drones moeten dan op de grond staan).
  Gewone gebruikers mogen de service wel starten maar niet stoppen. Iemand met sudo-rechten
  kan het systeem altijd nog zelf stoppen.

### Updaten van alle laptops (git)

De software staat in een git-repository. Op elke laptop:

```bash
git clone https://github.com/BasDijkstra1/CrazyflyClaude.git
cd CrazyflyClaude
./install_ubuntu.sh --service
```
Later updaten gaat met `./update.sh` (of het icoon **Crazyfly Coding updaten**): het haalt de nieuwste
versie op, werkt de Python-pakketten bij, zet de rechten van het paneel goed (onder andere de laptop
uitzetten vanuit Admin), zet het update-icoon op het bureaublad en herstart het paneel. Dat vraagt om
sudo en mag niet tijdens een vlucht.

Een laptop waar het paneel al op staat in één keer bijwerken, zonder te weten in welke map het staat:

```bash
curl -fsSL https://raw.githubusercontent.com/BasDijkstra1/CrazyflyClaude/main/laptop_bijwerken.sh | bash
```
 Per laptop blijven
`settings.json`, `admin.json`, `data/`, `cache/` en eigen scripts (alles in `scripts/`) lokaal en
worden niet overschreven.

`deploy/admin_preset.json` (het gedeelde wachtwoord als hash) staat in `.gitignore`. De repository is
publiek: zet dit bestand dus niet in git, maar kopieer het met een USB-stick naar de andere laptops.

### Kennisbank

De map `knowledge/` bevat korte .md-bestanden over de drone en het paneel (per kopje `##`). Het paneel gebruikt ze zelf niet. Buzz (de AI-assistent, zie `handleiding/09-buzz.md`) is een los onderdeel in `external/` dat je installeert met `bash tools/buzz_installeren.sh`; het paneel werkt ook zonder hem.

Test of de Crazyradio gezien wordt: `lsusb | grep -i 1915` (moet een regel geven).

## Wat zit er in het paneel

| Onderdeel | Waar |
|---|---|
| Besturing, kaart, sensoren, decks, motortest, missie | tab **Panel** |
| Python-editor met console en noodstop | tab **Scripts** |
| Handleiding op GitHub | knop **Handleiding** bovenin |
| Systeeminstellingen, wachtwoord, radio-adressen | knop **Admin** (`/admin`) |

### Scripts schrijven en uitvoeren

Kies in de tab **Scripts** een bestand of maak er een met **Nieuw**. `Ctrl+S` slaat op,
`Ctrl+Enter` voert uit. De uitvoer staat in de console, foutmeldingen in het rood.

- De standaard scripts staan in `standaard_scripts/` (in git, dus op elke laptop): 16 scripts van
  een voorbeeld zonder drone tot een expert-opdracht. Een script toevoegen of aanpassen: zet het in die
  map, push, en draai `./update.sh` op de laptops. De map wordt bij elke aanvraag gelezen, dus een nieuw
  script staat meteen in de lijst. Zet bovenin het script in de beschrijving `Niveau: makkelijk.`
  (of normaal, expert).
- **Modus voor het coderen:** bij Instellingen > Coderen kiest de student Makkelijk, Normaal of Expert.
  Makkelijk laat alleen de makkelijke scripts en lessen zien en voegt bouwstenen en uitleg bij fouten toe.
  Expert laat alles zien, met een commando-overzicht en regel/kolom in de editor.
- **Lessen** staan los van de code in `lessen/` (een Markdown-bestand per les, met stappen en plaatjes in
  `lessen/afbeeldingen/`). Rechts in het tabblad Scripts loopt de student er met pijltjes doorheen. Een les
  toevoegen is een bestand toevoegen: zie `lessen/README.md`.
- **Les-paneel:** de knop **Les** in de bovenbalk opent interactieve lessen in een zijpaneel (voortgang lokaal, weg bij de Admin-reset).
  Zie [Lessen](#lessen) voor de vastgezette bron en het opnieuw genereren van lesbestanden.
- Past een student een standaard script aan, dan wordt dat een eigen kopie in `scripts/`. Met
  Terugzetten komt het standaard script terug. Eigen scripts en kopieën staan in `scripts/`.
- `import cf_script` geeft de radio-adressen uit de instellingen: `cf_script.uri("A")`.
- Gebruik `cflib` zoals in de Bitcraze-voorbeelden (`SyncCrazyflie`, `MotionCommander`).
- De Crazyradio kan maar door één programma tegelijk gebruikt worden. Is een drone verbonden
  met het paneel, dan vraagt het paneel eerst of die verbinding dicht mag. Een drone die vliegt
  houdt het script tegen.
- **Noodstop** (in de console, bovenin, of de spatiebalk) stopt het script direct, laat het
  paneel alle drones landen en stuurt daarna een stopcommando naar elke drone. De drone stopt
  ook zelf als er geen commando's meer binnenkomen.
- In simulatie (`--sim`) werken scripts die een echte drone nodig hebben niet. De voorbeelden
  melden dat netjes.

### Admin

Het admin-wachtwoord is vast (zie Admin-wachtwoord hierboven). Alleen bij een eigen preset wordt het als
hash (scrypt) bewaard. Na 5 foute pogingen is inloggen een minuut
geblokkeerd. Je vergeet het wachtwoord? Stop het paneel, verwijder `admin.json` en kies een nieuw
wachtwoord (de overige admin-instellingen zijn dan ook weer standaard).

Functies (Admin): **Mapping** zet de missie, de live kaart en Eerdere vluchten in het paneel aan
(standaard uit). **Meerdere drones gebruiken** laat meer dan één drone meedoen, tot 9 (standaard één). Extra drones blijven in
`settings.json` bewaard als hij uit staat.

Instelbaar: handleiding-URL, radio-adres per drone (radio, kanaal, snelheid, adres), poort
en luisteradres, scriptmap, maximale scripttijd en automatisch openen van de browser.

### Handleiding, volledig scherm en meer

- **Handleiding:** de knop opent een zijpaneel rechts (geen nieuw tabblad). Standaard staan daar de
  Bitcraze-tutorials. Het webadres pas je aan op de admin-pagina. Pagina's van bitcraze.io gaan via
  het paneel zelf, in een afgeschermd venster; andere sites worden direct getoond en kunnen
  weigeren om ingesloten te worden. De laptop heeft internet nodig.
- **Positie en gyroscoop:** de drone bepaalt zijn positie met de Kalman-schatter in de firmware. Die
  combineert de gyroscoop en versnellingsmeter met het Flow deck (beweging over de vloer) en de
  hoogtemeter. Alleen met de gyroscoop kan een positie niet: die geeft draaisnelheid, en na een paar
  seconden loopt een positie uit de versnelling zelf weg. Vóór opstijgen en vóór een missie wacht het paneel
  nu tot de gyroscoop en versnellingsmeter stilstaan, zet de Kalman-schatter aan, reset de positie en wacht
  tot de schatting rustig is. Drijft hij daarna toch weg: zorg voor een vloer met een patroon (geen
  effen kleur of glanzend), genoeg licht, hoogte tussen 0,2 en 3 m en een schoon Flow deck.
- **Volledig scherm:** het icoon, de browser bij het inloggen en `start_interface.py` openen het paneel
  in volledig scherm (Chrome/Chromium: F11 om te stoppen; Firefox kioskmodus: Alt+F4 sluit het
  venster). Uitzetten kan op de admin-pagina. De knop ⛶ rechtsboven schakelt volledig scherm.

### Veiligheid van het paneel

- Standaard luistert het paneel alleen op `127.0.0.1`. Andere websites in je browser kunnen het
  niet bedienen: aanvragen met een vreemde `Origin` of `Host` worden geweigerd.
- Wil je erbij vanaf een andere computer, zet dan op de admin-pagina het luisteradres op
  `0.0.0.0` en herstart. Iedereen met toegang kan dan scripts uitvoeren op deze computer
  en de drones bedienen, dus doe dat alleen op een vertrouwd netwerk.

---

# Kamer in kaart brengen (de missie)

Eén of meer Crazyflies (met Flow deck v2 en Multi-ranger deck) vliegen zelf door een
kamer en maken er een plattegrond van. Elke drone vliegt op zijn eigen hoogte en in
zijn eigen strook van de kamer. Na de vlucht krijg je een kaart, exportbestanden en
een verslag.

## In 6 stappen

(Op Ubuntu: zie hierboven. Voor Windows gelden de `.bat`-bestanden.)

1. **Installeren.** Installeer Python 3.10 of nieuwer. Op Windows heeft de Crazyradio
   een USB-driver nodig: installeer die één keer met Zadig (zie de Bitcraze-handleiding
   "Crazyradio on Windows").
2. **Proberen zonder drones.** Dubbelklik `start_simulatie.bat`. De eerste keer worden de
   Python-pakketten geïnstalleerd. De browser opent vanzelf. Druk op **Start** en kijk hoe
   twee nepdrones de nepkamer in kaart brengen.
3. **Instellen.** Dubbelklik `start.bat` (echte drones) en klik rechtsboven op
   **Instellingen**. Vul in:
   - de lengte en breedte van de kamer
   - per drone het radio-adres, de vlieghoogte en de startplek. Meet de startplek vanaf de
     hoek linksonder van de kamer (x langs de lengte, y langs de breedte).
4. **Zoeken en testen.** Zet de drones aan. De interface zoekt bij het opstarten zelf
   naar drones en laat zien welke gevonden zijn. Klik **Zoeken, verbinden en motortest**:
   alle gevonden drones worden verbonden, gecontroleerd, en daarna draaien bij elke drone
   de motoren één voor één kort. Een nieuwe drone die nog niet in de instellingen staat,
   voeg je toe met **Toevoegen**. Zonder interface: dubbelklik `zoek_en_test.bat`.
5. **Klaarzetten.** Zet elke drone plat op zijn startplek met de neus in de x-richting
   (of de richting die je bij "Richting" invulde). Zet de drones aan.
6. **Starten.** Druk op **Start**. De rest gaat vanzelf: verbinden, controle, opstijgen,
   verkennen, landen, kaart en verslag. **Noodstop** (of de spatiebalk) zet alle motoren direct uit en ontarmt.

De resultaten staan in `data/<datum_tijd>/` en onder **Eerdere vluchten** in de interface.

## Wat je krijgt na een vlucht

| Bestand | Inhoud |
|---|---|
| `verslag.md` | samenvatting: dekking, duur, afstand, accu, kleinste afstand tussen drones |
| `kaart.png` | kaart per drone en samen |
| `kaart_raster.csv` | elke kaartcel met kans op bezet (voor Excel of Python) |
| `punten.csv`, `puntenwolk.ply` | gemeten punten op muren en obstakels, als 3D-puntenwolk (MeshLab, CloudCompare) |
| `drone_A.csv`, ... | alle ruwe metingen, 20 per seconde |
| `logboek.txt` | elke melding met tijd |
| `info.json` | instellingen die bij deze vlucht hoorden |

Onder **Eerdere vluchten** kun je een vlucht opnieuw afspelen op de live kaart (1x, 4x, 10x).
Kaart en verslag opnieuw maken: `python build_map.py data/<map>`.

## Zoeken en motortest

- **Zoeken:** de Crazyradio zoekt op alle kanalen. Hij vindt alleen drones waarvan hij het
  adres kent, daarom zoekt hij op het standaardadres (E7E7E7E7E7) en op elk adres uit de
  instellingen. Dat duurt een paar seconden per adres.
- **Motortest:** elke motor draait 0,8 s op laag vermogen (12000 van 65535), te weinig om op
  te stijgen. De test controleert of elke motor het vermogen echt krijgt. Of de motor ook
  draait, zie en hoor je zelf: kijk tijdens de test naar de drone. Noodstop of
  **Motoren uit** breekt de test af.
- Een motor die "geen vermogen" krijgt: de firmware ondersteunt `motorPowerSet` niet, of er
  is iets mis met de verbinding. Draait een motor niet terwijl hij wel vermogen krijgt,
  controleer dan de stekker van die motor en of de propeller vrij draait.

## Veiligheid

- **Noodstop** bovenaan (spatiebalk, of Back op de gamecontroller) zet bij alle drones direct de motoren uit, ontarmt ze en stopt de missie. Rustig landen doe je met Landen.
  **Motoren uit** per drone zet de motoren direct uit; de drone valt dan.
- **Controle voor de start:** accu, decks, sensordata, recht op de grond, niets boven de drone,
  radiokwaliteit. Een drone die niet door de controle komt, stijgt niet op.
- **Accu:** onder de ingestelde spanning landt de drone vanzelf, ook bij handbesturing.
- **Radio weg:** de interface probeert 3 keer opnieuw te verbinden. Hangt de drone dan nog
  in de lucht, dan landt hij. Zonder commando's stopt een Crazyflie zelf na ongeveer 2 seconden.
- **Afstand:** drones komen niet dichter bij elkaar dan de ingestelde afstand. De laagste drone
  wacht, de hoogste heeft voorrang.
- **Kamer:** drones blijven binnen de kamer, op de ingestelde afstand van de rand. Ook bij
  handbesturing kun je niet de kamer uit vliegen.
- **Uitval:** valt een drone uit, dan vliegt de rest door en neemt zijn strook over.

## Zoekpatronen

- **Muur volgen:** zoekt een muur en houdt die rechts. Goed voor de omtrek van de kamer.
- **Raster:** vliegt heen en weer in banen van 50 cm. Snelste dekking in een lege kamer.
- **Willekeurig stuiteren:** rechtdoor tot er iets voor zit, dan een willekeurige draai.
  Werkt ook in een rommelige kamer.

De missie stopt als het ingestelde deel van de kamer gezien is (standaard 90 %) of als de
vliegtijd op is.

## Handbesturing in de interface

Kies een drone (1, 2, ...), klik **Controle voor de start**, dan `T` om op te stijgen.
`W A S D` bewegen, `Q E` draaien, `R F` hoger en lager, `L` landen.
Rechts zie je het 3D-model, de afstandssensoren, gyro, versnelling, motoren, LED's en
kun je elke parameter lezen en schrijven.

## Zonder interface

```
python main.py                 hele missie, wacht op Enter voor het opstijgen
python main.py --drones A      alleen drone A
python main.py --sim --yes     met nepdrones, zonder te wachten
python simulate.py             snelle simulatie (een paar seconden)
python simulate.py --fail A:30 drone A valt na 30 s uit
python zoek_en_test.py         zoeken, verbinden en motortest (of zoek_en_test.bat)
python test_sensors.py A       sensoren van A uitlezen zonder te vliegen (of test_sensoren.bat)
python test_alles.py           alle tests, ongeveer een minuut
```

## Mapstructuur

```
CrazyflyClaude/
├── start.bat, start_simulatie.bat, zoek_en_test.bat, test_sensoren.bat   dubbelklikken
├── install_ubuntu.sh    installatie op Ubuntu (--service voor systemd), start.sh start het panel
├── deploy/              udev-regels voor de Crazyradio en het sjabloon van de systemd-service
├── settings.json        jouw instellingen (wordt gemaakt bij Opslaan)
├── admin.json           admin-instellingen en de wachtwoordhash (alleen leesbaar voor jou)
├── standaard_scripts/   standaard scripts voor alle laptops (in git)
├── scripts/             eigen scripts en aangepaste kopieën (alleen op deze laptop)
├── lessen/              lesmateriaal: een bestand per les, plaatjes in lessen/afbeeldingen/
├── handleiding/         handleiding (Markdown), plaatjes in handleiding/afbeeldingen/, hulp.json
├── tools/maak_handleiding_plaatjes.py   maakt de schermafbeeldingen voor handleiding en lessen opnieuw
├── cf_script.py         hulpje voor scripts (radio-adressen uit de instellingen)
├── test_panel.py        tests van scripts, admin en paneel
├── config.py            standaardwaarden en controle van de instellingen
├── start_interface.py   interface starten
├── main.py              missie zonder interface
├── zoek_en_test.py      zoeken, verbinden en motortest zonder interface
├── simulate.py          snelle simulatie
├── build_map.py         kaart, export en verslag van een vlucht
├── test_alles.py        tests
├── core/                de logica, los van de drone
│   ├── safety.py        veiligheidsregels: kamer, strook, afstand, accu, tijd
│   ├── explorer.py      zoekpatronen
│   ├── flight.py        opstijgen, verkennen, landen
│   ├── commander.py     het enige punt waar de vlucht de drone aanstuurt
│   ├── mapping.py       kaart (occupancy grid) en dekking
│   ├── export.py        CSV en PLY
│   ├── report.py        verslag.md
│   ├── plotting.py      kaart.png
│   ├── data_logger.py   CSV, logboek en info.json
│   ├── drone_state.py   gedeelde toestand van de drones
│   ├── sensors.py       hulpfuncties voor de sensoren
│   ├── errors.py        foutmeldingen in gewone taal
│   └── decks.py         welke decks er zijn en hoe je ze test
├── drivers/             de verbinding met de drone
│   ├── crazyflie.py     echte Crazyflie via de Crazyradio
│   ├── sim.py           nepdrone (A: buzzer, B: LED-ring, nieuwe drone: AI-deck zonder Flow)
│   ├── sim_aideck.py    nep-AI-deck camera
│   └── sim_world.py     nepkamer
├── gui/                 interface-server
│   ├── hub.py           drones, missie en logboek bij elkaar
│   ├── drone_link.py    één drone: verbinden, controle, handbesturing, parameters
│   ├── mission.py       de missie van begin tot eind
│   ├── aideck.py        camerabeeld van het AI-deck via wifi
│   └── server.py        webserver en websocket
└── web/                 de pagina in de browser
```

**Ander type drone of sensor aansluiten:** schrijf een nieuw bestand in `drivers/` met een
functie `open_link()` (zie de uitleg bovenin `drivers/crazyflie.py`) en kies het in
`drivers/__init__.py`. Een ander zoekpatroon: voeg een klasse toe in `core/explorer.py`.
De rest blijft hetzelfde.

## Andere drones en decks testen

Elke Crazyflie verbindt, welke decks er ook op zitten. Bij het verbinden leest de app welke
decks erop zitten (chips op de dronekaart). Rechts onder **Decks** staat per deck een test:

| Deck | Test |
|---|---|
| Buzzer | speelt een deuntje; ook zelf geluiden kiezen en afspelen |
| LED-ring | rood, groen, blauw, wit en koplampen; zelf effect en kleur kiezen, kleurknoppen en een regenboogtest (ook tijdens het vliegen) |
| Color LED deck | kleur kiezen voor de onder- en bovenkant, kleurknoppen en een regenboogtest |
| AI-deck | camerabeeld via wifi (zie hieronder) |
| Micro SD | controleert of de kaart klaar is om te loggen |
| Flow deck / Z-ranger | drone optillen: de hoogte moet meeveranderen |
| Multi-ranger | hand voor elke sensor houden |
| Active marker | LED's even aan |
| alle andere | herkend; lees en schrijf hun parameters en volg hun logwaarden |

Onder **Logwaarden volgen** kies je elke sensorwaarde die de firmware kent (tot 6 tegelijk).
Het parameterveld vult zich met alle parameters van die drone.

**Zoeken, verbinden en motortest** doet ook de decktests die geen handwerk nodig hebben
(buzzer, LED-ring, SD-kaart, marker).

Een drone zonder Flow-, Lighthouse- of Loco-deck kan niet zelf blijven hangen. Die kun je
verbinden en testen, maar opstijgen weigert de app. Aan het in kaart brengen doen alleen
drones mee met een Flow deck (of ander positiedeck) en een Multi-ranger.

**AI-deck camera:** zet het voorbeeld `wifi-img-streamer` uit `aideck-gap8-examples` op het
AI-deck. Verbind de pc met de wifi van het AI-deck (standaard 192.168.4.1, poort 5000), of
vul het IP-adres in als het AI-deck op je eigen netwerk zit. Klik **Camera aan**.

## Motoren draaien bij de motortest, maar niet bij opstijgen

De motortest stuurt de motoren rechtstreeks aan. Opstijgen gaat via de **supervisor** in de
firmware, en die laat de motoren pas draaien als de drone gearmd is en niets mis is.
De app leest die toestand uit (regel **Firmware** rechts) en armt de drone zelf vlak voor
het opstijgen. Lukt het toch niet, dan staat in het logboek waarom:

| Firmware | Wat te doen |
|---|---|
| vergrendeld | na een noodstop of crash: drone uit en weer aan |
| gecrasht | recht neerzetten; lukt het niet, uit en weer aan |
| ligt scheef | plat en recht neerzetten |
| controle niet gehaald | decks controleren, uit en weer aan |
| onbekend | oude firmware: update via de cfclient (Connect > Bootloader) |

Meldt hij dat cflib niet kan armen: `python -m pip install -U cflib`.

## Bekende beperkingen

- De Flow deck drift. Na een paar minuten kan de positie tientallen centimeters afwijken.
  Houd vluchten kort en zet de drones steeds op dezelfde plek. Met het Lighthouse-systeem
  wordt de kaart veel nauwkeuriger.
- Vliegt een drone boven een andere, dan meet de Flow deck van de bovenste de onderste als
  vloer en verspringt zijn hoogte. De stroken zijn er om dat te voorkomen.
- Alles is getest in simulatie. Bij de eerste echte vlucht: begin met één drone en een
  korte vliegtijd (30 s), en houd de noodstop onder je vinger.
- Kantelt de neus in het 3D-model de verkeerde kant op, zet dan `PITCH_SIGN` bovenaan
  `web/drone3d.js` op -1.

## Drone zoeken en verbinden

Standaard staat er geen drone in het paneel. Zet je drone aan en klik op **Zoeken, verbinden en
motortest**. Wordt er precies één nieuwe drone gevonden, dan komt die er meteen bij als drone A,
wordt hij verbonden en worden de motoren getest. Staan er meer drones aan in het lokaal, dan kies je je
eigen drone met **Toevoegen** in de lijst onder de zoekknoppen. Eén drone die op buurkanalen of een
andere snelheid antwoordt, telt maar één keer. Later kan een laptop een vaste drone krijgen.

## Handleiding

De eigen handleiding voor cursisten staat als Markdown in `handleiding/`: een hoofdstuk "Begin hier", dan
drone, veiligheid, accu en lampjes, het paneel, verbinden, vliegen, sensoren, Python-scripts, problemen
oplossen, een deel voor docenten en een overzicht van commando's. Alle plaatjes staan in
`handleiding/afbeeldingen/`. De knop **Handleiding** in het paneel toont hem, ook zonder internet
(`/handleiding/`).

De handleiding past zich aan op waar de student mee bezig is: de knop opent het hoofdstuk bij het
huidige onderdeel (verbinden, vliegen, scripts, instellingen, ...), naast veel titels staat een **?** met
uitleg bij dat onderdeel, en bovenin de handleiding staat "Nu: ..." met een knop naar het bijbehorende
hoofdstuk. Welk hoofdstuk bij welk onderdeel hoort, staat in `handleiding/hulp.json`.

Pas een bestand aan, push, en na een update staat de nieuwe tekst op alle laptops. De schermafbeeldingen
maak je opnieuw met `python tools/maak_handleiding_plaatjes.py`. In Admin kun je de knop ook naar een
webadres laten wijzen.

## Buzz, de AI-assistent

Buzz zit er tijdelijk niet in; een collega voegt hem later zelf toe. De vorige versie staat in de
geschiedenis van git (tot en met versie 1.41).

## Grenzen

Grenzen werken in drie lagen: een vaste grens in de code, een plafond van Admin en de waarde van de
student (Instellingen en het schuifje in het paneel). De student kan nooit voorbij het plafond, en het
plafond nooit voorbij de vaste grens. De hoogte kan nooit boven 1,2 m.

| Grens | Standaard | Plafond (Admin) | Vaste grens |
| --- | --- | --- | --- |
| Maximale hoogte | 0,8 m | 1,0 m | 1,2 m |
| Maximale snelheid | 0,3 m/s | 0,5 m/s | 1,0 m/s |
| Afstand tot obstakel (minimaal) | 0,3 m | 0,3 m | 0,15 m |
| Automatisch landen onder | 3,4 V | 3,4 V | 3,0 V |
| Opstijgen vanaf | 3,7 V | 3,7 V | 3,3 V |

Bij een **obstakel** (Multi-ranger) remt de drone af voor de ingestelde afstand (25 cm
ervoor, plus 0,6 s reactietijd keer de snelheid) en gaat hij niet verder dan die afstand. Komt hij er
toch binnen, dan duwt hij zich met hooguit 0,15 m/s terug. Bij handbesturing zijn er geen muren op basis van de geschatte
positie (geen kamerrand en geen border): die schatting van het Flow deck loopt weg, en dan stopte de
drone voor een muur die er niet was.

## Besturen: de stappen

1. **Zoeken, verbinden en motortest** (links) zoekt de drones, verbindt en test de motoren.
2. **Controle voor de start** laat zien of alles klaar is.
3. **Armen** zet de motoren klaar; de drone stijgt nog niet op. **Ontarmen** zet ze weer vast.
4. **Opstijgen** (T). Is de drone net gearmd, dan wacht hij 1 seconde. Niet gearmd? Dan armt hij eerst zelf.
5. Bewegen met W A S D, draaien met Q E, hoger en lager met R F. **Landen** met L.
6. **Noodstop** (spatiebalk) zet alle motoren direct uit en ontarmt.

Na het armen zet de firmware het bit "kan gearmd worden" uit. Dat werd eerder als fout gezien, waardoor
opstijgen werd geweigerd. Gearmd telt nu als klaar.

## Bronvermelding

Dit project is gebaseerd op het originele project **CrazyflieDroneCoding**
(https://github.com/BasDijkstra1/CrazyflieDroneCoding).

