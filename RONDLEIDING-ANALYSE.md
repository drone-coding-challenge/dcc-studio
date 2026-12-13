# Rondleiding: analyse (alleen lezen, geen code gewijzigd)

Gelezen: `web/index.html`, `app.js`, `style.css`, `cursus.css`, `cursus.js`, `buzz-panel.js`, `buzz-bridge.js`, `accuwaarschuwing.js`, `panels.js` (instellingen), `mode.js`, `config.py` (SCHEMA/LIMITS), `gui/admin.py`, `gui/cleanstart.py`, `external/BUZZ_VERSIES`.
`external/dcc-buzz` staat niet in deze map: wat Buzz kan, is afgeleid uit hoe `buzz-panel.js` en `buzz-bridge.js` hem aanroepen, niet uit zijn broncode.

## Bevindingen die het ontwerp bepalen

- **Toetsenbord kan de drone besturen.** `app.js:575` stuurt bij `T` een opstijgopdracht, bij `L` landen, bij WASD en pijltjes bewegen, bij `1`-`9` een drone kiezen. Een overlay met `pointer-events` houdt dat niet tegen. De rondleiding moet toetsen in de capture-fase onderscheppen en alleen Spatie (Noodstop), Escape en Tab doorlaten.
- **Controller (gamepad).** `app.js:541` stuurt ook opdrachten vanuit de controller. Tijdens de rondleiding moet dit uit staan of de rondleiding start niet zolang een drone vliegt of een controller is verbonden. Dit raakt `app.js`, dus eerst overleggen.
- **Z-indexen.** Accuband 45 (in de flow, geen fixed), Les-paneel 50, Buzz-podium 55, dock 56, vraagvenster 57, Buzz-chat 59, handleiding 60, admin 80. Het instellingenvenster is een `.modal` met z-index 10, dus onder het Les-paneel. De overlay komt op ~52: boven de pagina en het Les-paneel, onder Buzz (55+).
- **Buzz kan de bovenrand niet bereiken.** Zijn eigen randmarge houdt hem onder de bovenbalk (commentaar bij `reach()` in `buzz-panel.js`). Voor stappen in de bovenbalk vliegt hij naast het doel, eronder.
- **Er is geen sessie of leerlingaccount.** Voortgang is per laptop (`data/lessen_voortgang.json`), niet per student.

## 1. Onderdelen van de interface

"Veilig" = mag de student tijdens de rondleiding zelf aanklikken. Alles wat de drone bedient, verbindt, laat opstijgen of een script met echte drone start, is **nooit** klikbaar. Een "kijk"-stap blokkeert ook klikken in de uitsparing.

| Onderdeel | Selector | Wat het doet | Klikken tijdens rondleiding |
|---|---|---|---|
| Bovenbalk | `header.topbar` (controleer de echte tag in index.html) | Tabs, status, knoppen | kijk |
| Tab Panel | `.tabs [data-view="panel"]` | Dronepaneel | **klik: ja** |
| Tab Scripts | `.tabs [data-view="scripts"]` | Code-editor | **klik: ja** |
| Serverstatus | `.top-status` (`#server-dot`, `#server-text`) | Verbinding met de server | kijk |
| Simulatiebadge | `#sim-badge` | Toont dat alles gesimuleerd is; kan verborgen zijn | kijk |
| Buzz-huisje | `#buzz-station` | Buzz naar zijn dock sturen en terughalen | nee (zou Buzz verplaatsen) |
| Chat met Buzz | `#buzz-chat-open` | Chatvenster; kan verborgen zijn | nee |
| Les-knop | `#les-open` | Opent het Les-paneel | **klik: ja** |
| Handleiding | `#manual-open` | Zijpaneel z-index 60, boven de overlay | nee (alleen noemen) |
| Volledig scherm | `#fs-toggle` | Browser naar volledig scherm | kijk |
| Eerdere vluchten | `#open-sessions` | Venster met sessies (`#sessions`) | kijk |
| Thema | `#theme-toggle` | Licht of donker | **klik: ja** (veilig, omkeerbaar) |
| Instellingen | `#open-settings` | Opent `#settings` | **klik: ja** |
| Admin | `#admin-open` | Wachtwoord nodig | nee, alleen noemen |
| **Noodstop** | `#emergency` | Alle motoren uit; Spatie ook | **nooit** aanklikken in een stap; blijft wel altijd werken |
| Accuband | `.accu-warn` (`.accu-row`, `.empty`) | Waarschuwing bij lage accu; er is niet altijd een | kijk, alleen noemen als hij er is |
| Dronelijst | `#drone-list`, `#drone-hint` | Gevonden drones | kijk |
| Zoeken/verbinden | `#check-all`, `#scan`, `#scan-deep`, `#connect-all` | Verbindt en test motoren | **nooit** |
| Missie | `#mission-section`, `#mission-start`, `#mission-stop` | Start vlucht | **nooit** (sectie vaak verborgen) |
| Logboek | `#log` | Meldingen | kijk |
| Kaart | `#center`, `#map`, `#map-clear`, `#replay-play` | Kaart en terugspelen | kijk; terugspelen is veilig maar niet nodig |
| 3D-weergave | `#scene` (`#scene-empty` als er geen drone is) | Drone in 3D | kijk |
| Rechterpaneel | `aside.inspector` | Vliegen, sensoren, onderdelen, decks | kijk |
| Vliegknoppen | `#btn-check`, `#btn-arm`, `#btn-disarm`, `#btn-takeoff`, `#btn-land`, `#hold-toggle`, `#btn-kill` | Bedient de drone | **nooit** |
| Onderdelen | `#btn-motor`, `#btn-proptest`, `#btn-reset`, `#btn-calibrate`, `#param-get`, `#param-set`, `#led-toggle` | Motoren, parameters, LED | **nooit** |
| Decks | `#buzzer-play`, `#ring-*`, `#led-*`, `#cam-*`, `#watch-add` | Buzzer, lampjes, camera | **nooit** (sturen de echte drone) |
| Scripts-lijst | `.sc-side` (`#sc-list`, `#sc-new`) | Scripts kiezen of maken | kijk |
| Bouwstenen | `#sc-blocks` | Alleen in modus Makkelijk | kijk; kan verborgen zijn |
| Editor | `#code` | Python-code | kijk |
| Uitvoerknoppen | `#sc-sim-run` | Script met nagebootste drone | kijk, niet klikbaar |
| | `#sc-run` | Script met de echte drone | **nooit** |
| Console | `#console` | Uitvoer van scripts | kijk |
| Les-paneel | `#les-panel` (`.cur`) | Lessen; 380 px breed | kijk |
| Buzz | `#buzz`, `#buzz-dock`, `#buzz-quick` | Figuurtje | niet te klikken tijdens de rondleiding |
| Instellingen-venster | `#settings`, `#settings-form`, `#settings-tabs` | Zie vraag 2 | kijk; het openen is klikbaar |
| Instellingen-knoppen | `#settings-defaults`, `#settings-save` | Standaardwaarden en opslaan | **nooit** tijdens de rondleiding |

Het is niet gecontroleerd welke elementen `easy-only` of `expert-only` zijn, behalve `#sc-blocks`. Een stap met een verborgen doel (`.hidden`, `display:none`, breedte 0) moet **automatisch worden overgeslagen**.

## 2. Instellingen met uitleg

Bron: `config.SCHEMA`. De groep "Vlucht" is alleen zichtbaar als `schema.mapping` waar is (`panels.js:142`). Er zijn ook de dronetabel (`#settings-drones`: naam, adres, startplek) en het tabblad Controller (`#settings-controller`, alleen als er een controller is). De Admin-instellingen staan achter een wachtwoord en horen niet in de rondleiding.

"Student" = mag zelf veranderen. Bij Veiligheid begrenzen `config.LIMITS` en de `limit_*`-plafonds in Admin de waarde al. Of de server een te hoge waarde afwijst, heb ik niet nagelopen.

| Instelling | Uitleg voor de student | Student |
|---|---|---|
| Lengte (x) | Hoe lang de kamer is waarin je vliegt, in meters. | ja |
| Breedte (y) | Hoe breed de kamer is, in meters. | ja |
| Afstand tot rand | Hoe ver de drone minstens van de muur blijft. | ja |
| Maximale vliegtijd | Na zoveel seconden landt de drone vanzelf. | ja |
| Zoekpatroon | Op welke manier de drone de kamer afzoekt. | ja |
| Snelheid | Hoe snel de drone vooruit vliegt. Rustig is makkelijker. | ja |
| Stoppen bij dekking | Als zoveel procent van de kamer is gezien, stopt de missie. | ja |
| Modus voor het coderen | Makkelijk toont bouwstenen en minder scripts. Expert toont alles. | ja |
| Maximale hoogte | Hoger dan dit gaat de drone niet. | alleen lager |
| Maximale snelheid | Sneller dan dit gaat de drone niet. | alleen lager |
| Niet dichter bij een obstakel dan | De drone houdt minstens zoveel afstand van dingen. | alleen hoger |
| Wegschuiven van een obstakel | Hoe snel de drone van een obstakel wegschuift. | docent |
| Maximale stijgsnelheid | Hoe snel de drone omhoog mag gaan. | alleen lager |
| Afstand tussen drones | Hoe ver drones van elkaar blijven. | alleen hoger |
| Automatisch landen onder | Is de accu zo leeg, dan landt de drone zelf. | alleen hoger |
| Opstijgen vanaf | Onder deze accuspanning stijgt de drone niet op. | alleen hoger |
| Dronetabel (adres, startplek) | Welke drone waar staat. | docent |
| Controller | Welke knop wat doet op de gamepad. | docent |

De rondleiding noemt alleen de groepen (Kamer, Vlucht, Coderen, Veiligheid) en één voorbeeld per groep. De volledige uitleg staat als hover-tekst of in `tour.json`.

## 3. Donkere, wazige laag met uitsparing

Eén vaste `div#tour-overlay` (z-index ~52, `inset:0`) met `background: rgba(0,0,0,.55)` en `backdrop-filter: blur(4px)`. De uitsparing komt uit `clip-path: path(evenodd, "...")` die JS opbouwt:

- Subpad 1: het hele scherm.
- Subpad 2: afgeronde rechthoek om het doel (`getBoundingClientRect()` plus 6 px marge).
- Extra subpaden, altijd aanwezig: **Noodstop** en **accuband**.
- Een gebied buiten het clip-pad ontvangt geen kliks en wordt niet gewazigd. Daardoor werkt een "klik"-stap vanzelf: de student klikt in het gat op het echte element.
- Voor "kijk"-stappen komt er in het gat een transparante `div` die klikken opvangt (`pointer-events:auto`). Die dekt het gat, maar nooit de Noodstop-uitsparing.
- De rand en de lijn naar de ballon zijn een los SVG (`pointer-events:none`) boven de overlay. Een rand om de uitsparing, plus een lijn van de rand naar de ballon.
- **Noodstop en Spatie.** Spatie loopt via een `window`-keydown in `app.js`. De tour mag hem nooit stoppen of `stopPropagation` gebruiken. De Noodstopknop blijft in een permanente uitsparing klikbaar. Er is geen apart `z-index` nodig.
- **Accuband.** Hij zit in de flow tussen bovenbalk en inhoud (hoogte `--accu-h`). De uitsparing gebruikt `getBoundingClientRect()` met een `ResizeObserver`, zodat hij meeverschuift als de band verschijnt, verdwijnt of groeit. Zonder uitsparing zou een lege accu tijdens de tour verborgen zijn.
- **Focus en toetsen.** `inert` op `#view-panel`, `#view-scripts` en `#les-panel` houdt tabben en Enter op verborgen knoppen buiten de tour. Zet het niet op de bovenbalk (Noodstop). Los daarvan moet een capture-keydown `T`, `L`, WASD, pijltjes en cijfers wegvangen (zie de bevindingen bovenaan).
- **Vensterbreedte.**
  - Herbereken bij `resize`, `scroll` (capture, ook het scrollen van `.inspector`) en na `scrollIntoView({block:'center'})`.
  - Onder 1100 px schuift het Les-paneel over de inhoud in plaats van ernaast te staan (`cursus.css:8`). De rondleiding sluit het Les-paneel (`cf-les-open` bewaard en teruggezet), behalve in de Les-stap zelf. In die stap is het Les-paneel het doel.
  - Smalle vensters: ballon boven of onder het doel, anders in het midden vastgezet binnen `innerWidth - 16`.
  - Een doel buiten beeld of verborgen: stap overslaan.
- **Instellingenvenster.** Dat is een `.modal` met z-index 10 en eigen `backdrop-filter: blur`. Open het via de echte knop. Dan staat de overlay er (z 52) boven en wordt het venster als doel belicht. De modal-overlay erachter wordt dubbel donker; test of dat er goed uitziet.
- **Handleiding (60), Buzz-chat (59) en Admin (80)** liggen boven de overlay. De tour opent ze nooit en sluit ze bij de start.
- **Open vraag.** Of `clip-path` ook de `backdrop-filter` wegknipt, moet in Chromium getest worden. Dat is waarschijnlijk zo, maar ik heb het niet kunnen draaien. Terugval: twee lagen (dim zonder blur, blur apart).

## 4. Buzz

**Kan vanuit onze pagina** (aangeroepen in `buzz-panel.js`):

- `flyTo({x, y}, {duration})` met viewportcoördinaten, awaitbaar; `{duration:0}` is een sprong. Hij klemt op zijn eigen randmarge.
- `speak(tekst, {proactive:true, duration, avoid})` en `dismissSpeech()`. Met `avoid` (rechthoeken) wijkt de ballon uit.
- `pauseAutonomy(true)`, `wakeUp()`, `setState`, `lookAt`, `celebrate`, `playAnimation`, `playScene`, `playEffect`.
- Schalen met CSS: `buzz.style.scale` met `transformOrigin` (patroon `reach()` en `scaleBuzz()`), zoals voor het dock.
- `buzz.position` lezen; `docked` en `bridge.quiet` zijn onze eigen vlaggen. `body.dataset.buzz` is `none`, `docked` of `out`.

**Kan niet zonder het externe component te wijzigen:**

- Een eigen pad of curve voor `flyTo`: alleen punt naar punt.
- De staart van de tekstballon naar een willekeurig punt richten. Hij staat bij Buzz.
- Zeker weten hoe `flyTo` zich gedraagt bij een snelle reeks korte stukken (stoppen en starten, eventueel zwevend).

**Cirkelbaan:** 10 tot 16 punten op een cirkel, elk stuk `await flyTo(p, {duration: ~150})`. Dat is veelhoekig, maar bij 16 punten geloofwaardig. Alternatief: elke frame `flyTo(p, {duration:0})` via `requestAnimationFrame`; dat is gladder maar ongetest en kan Buzz' houding verstoren. Eerst proberen en beoordelen.

**Uit het dock en terug:** `setDocked()` is niet geëxporteerd. De enige publieke weg is een klik op `#buzz-station` (of Alt+B). Zit Buzz in het dock, dan zegt het advies: niet uit het dock halen, maar de tekstballon gebruiken. Wil je hem wel laten komen, dan is er een kleine export of een event nodig (een wijziging in `buzz-panel.js`, dus eerst overleggen).

**Hulphints en dock.**

- Hulphints (`cf-les-hint` van `cursus.js`) en de rondleiding mogen niet tegelijk praten. Tijdens de tour: `document.body.dataset.tour = '1'` en `hintTick` stopt (één regel in `cursus.js`). `hintShow` in `buzz-panel.js` krijgt dezelfde vlag.
- In het dock geven hints nu al niets (`cursus.js:274`); de rondleiding doet dan hetzelfde met een eigen ballon en geen vliegbeweging.
- De tour zet `bridge.setQuiet`-achtig gedrag niet aan, want dat zou de spraak uit zetten. Hij roept `dismissSpeech()` bij elke stap.
- Vraagvenster (`#buzz-quick`) en chat sluiten bij de start. Klik op Buzz tijdens de tour doet niets.

**Zonder Buzz** (`dataset.buzz` is `none`) of **in het dock**: een eigen tekstballon (`div#tour-ballon`) met pijl en lijn, geen vlieg- of schaalstap, geen geluid van Buzz.

## 5. Slot: cirkel en wegvegen

Aanpak met Buzz:

1. Buzz vliegt een grote cirkel (ongeveer 40% van het kleinste scherm, middelpunt in het midden). De overlay en de ballon blijven staan.
2. Tegelijk groeit een masker. `mask-image: radial-gradient(circle at X Y, transparent var(--r), #000 calc(var(--r) + 40px))`. `X Y` en `--r` gaan per frame mee met Buzz' straal en middelpunt. Daardoor vegen donker en blur weg zoals Buzz de cirkel uitbreidt.
3. Bij `--r` groter dan de schermdiagonaal: overlay en ballon verwijderen, `inert` weg, Buzz terug naar `restSpot()`, `les_klaar`-geluidje (`sfx`).

Terugval:

- **Zonder Buzz:** hetzelfde masker groeit vanuit het midden van de ballon. Duur ~700 ms.
- **`prefers-reduced-motion`:** geen cirkel en geen groeiend masker. Overlay vervaagt in 150 ms of verdwijnt direct. Buzz springt met `{duration:0}`. Dit volgt het patroon `reduced()` in `buzz-panel.js`.
- **Maskers op `backdrop-filter`:** zelfde open vraag als bij 3. Terugval: de blurlaag fade-t apart uit.

## 6. Opslag en herstart

- **Bestand:** `data/rondleiding.json`, `{"versie": 1, "status": "gedaan" | "overgeslagen"}`, via een route als `/api/rondleiding` (GET en POST), naar het voorbeeld van `/api/cursus/voortgang` in `gui/api.py`.
- **Admin-reset:** `cleanstart.wipe()` leegt `config.DATA_DIR` en de browser-opslag (via `token()`). Een bestand in `data/` verdwijnt dus bij "Wissen en bijwerken" en bij schoon starten. Dat geeft het gewenste gedrag zonder extra code. Een apart "alleen rondleiding resetten" bestaat nog niet; zie vraag in run 2.
- **Een nieuwe versie van de tour:** bij een hoger `versie` in `tour.json` dan in het bestand komt de kaart terug.
- **Geen `localStorage`** als hoofdopslag: dan overleeft hij een nieuwe browser niet en klopt hij niet met de Admin-reset. Wel een geheugen per sessie ("nu niet") in `sessionStorage` met try/catch.
- **Opnieuw starten:** een knop **Rondleiding** in `Instellingen` (onderaan) of in de topbalk naast Handleiding. Mijn voorkeur: de topbalk is al vol, dus Instellingen plus `?rondleiding=1`. Dat is een ontwerpkeuze voor jou.
- **Startkaart:** verschijnt na het laden van de pagina als `status` ontbreekt, en niet gelijktijdig met de zwaaibeweging van Buzz (`welcome()`, sessionStorage `buzz-welcome`). Drie knoppen: Ja, Later, Nee (slaat "overgeslagen" op).

## 7. Voorstel: 15 stappen

Bestand `tour.json`, elke stap `{id, doel, soort, tekst, daarna}`. `doel` is een sleutel uit een **vaste lijst** (zie vraag 8), geen vrije selector. "Daarna" is wat er gebeurt.

| # | Doel | Soort | Tekst voor Buzz | Daarna |
|---|---|---|---|---|
| 1 | `scherm` (midden) | kijk | "Hoi! Ik ben Buzz. Ik laat je zien waar alles zit. Je kunt altijd stoppen met Escape." | Volgende |
| 2 | `noodstop` | kijk | "Dit is de Noodstop. Druk op de spatiebalk en alle motoren gaan uit. Dit werkt altijd, ook nu." | Volgende |
| 3 | `status` | kijk | "Hier zie je of de app met de server praat, en of je in simulatie werkt." | Volgende |
| 4 | `tab_scripts` | klik | "Klik op Scripts om te zien waar je code schrijft." | Doorgaan bij de klik; schakelt tab |
| 5 | `editor` | kijk | "Hier typ je Python. De bouwstenen links helpen als je begint." | Volgende |
| 6 | `uitvoerknoppen` | kijk | "Met de eerste knop test je veilig op het scherm. De tweede stuurt een echte drone. Die gebruiken we nu niet." | Volgende |
| 7 | `tab_panel` | klik | "Klik op Panel om terug te gaan naar de drones." | Doorgaan bij de klik |
| 8 | `dronelijst` | kijk | "Hier verschijnen de drones die je kunt gebruiken. Gebruik alleen de drone met jouw nummer." | Volgende |
| 9 | `kaart_3d` | kijk | "Hier zie je waar de drone is: links de kaart, rechts in 3D." | Volgende |
| 10 | `meters` | kijk | "Hier zie je de accu en hoe goed de verbinding is. Is de accu bijna leeg, dan zie je bovenaan een rode band." | Volgende |
| 11 | `logboek` | kijk | "In het logboek staat wat er gebeurt. Lees het als iets niet lukt." | Volgende |
| 12 | `les_knop` | klik | "Klik op Les. Daar staan de opdrachten stap voor stap." | Doorgaan bij de klik; opent het Les-paneel |
| 13 | `les_paneel` | kijk | "Elke stap controleert zelf of het gelukt is. Soms vink je zelf iets af." | Volgende |
| 14 | `instellingen` | klik, daarna kijk | "Klik op Instellingen. Hier stel je de kamer, de vlucht en de veiligheid in. Alles blijft binnen veilige grenzen." | Doorgaan bij de klik, venster open |
| 15 | `einde` (midden) | kijk | "Dat was het! Je kunt de rondleiding later opnieuw starten via Instellingen. Veel plezier!" | Slotanimatie, tour klaar |

Eerdere "Handleiding", "Thema", "Eerdere vluchten" en "Volledig scherm" zijn bewust weggelaten (compact). Het bestand moet na stap 14 het instellingenvenster zelf sluiten; dat is een eigen stap ("klik Sluit"?) of Escape. Nog uit te werken. Stap 8 en 10 zijn leeg bij een lege dronelijst: dan ballon in het midden of stap overslaan.

## 8. Bouw in drie runs

**Controle (zo klein mogelijk):** een eigen `tools/check_tour.py` (liever dan `check_lessen.py`, dat een strak schema heeft: `STEP_KEYS` en `HANDMATIG`). Het controleert:

- JSON-schema en unieke stap-id's.
- Elk `doel` staat in de vaste lijst `DOELEN` (in `tour.json` zelf: `{sleutel: {selector, veilig, klik}}`).
- Elke selector komt voor in `web/index.html` (id of klasse).
- `klik` is alleen toegestaan voor een witte lijst (`tab_panel`, `tab_scripts`, `les_knop`, `instellingen`, `thema`).
- Verboden: elke selector uit de lijst "nooit" bij vraag 1 (vliegknoppen, `#check-all`, `#scan*`, `#connect-all`, `#mission-*`, `#sc-run`, `#settings-save`, `#emergency`) mag in geen enkele stap voorkomen als klik.
- Teksten: niet leeg, korter dan ~200 tekens, geen HTML (alles via `textContent`).

**Run 1: motor en overlay.** Nieuw: `web/rondleiding.js`, `web/rondleiding.css`, `tour.json` (alleen stap 1 tot 3 om te testen), `tools/check_tour.py`. Wijzigt: `web/index.html` (script- en CSS-regel), `gui/api.py` plus `gui/rondleiding.py` (bewaren), `web/cursus.js` en `web/buzz-panel.js` (één vlag `dataset.tour` zodat hints zwijgen). Bevat uitsparing, tekstballon, toetsenvanger, Noodstop- en accu-uitsparing, startkaart, opslag, Escape. Nog zonder Buzz-vlucht. Test in `test_browser.py`: Spatie werkt tijdens de tour; `T` doet niets; accuband zichtbaar.
**Jij beoordeelt:** blur en dim, of Spatie en Noodstop echt altijd werken (live, liefst met de simulatie), de uitsparing bij 1000, 1400 en 1920 px, en de keuze over de controller (zie bevindingen).

**Run 2: teksten en stappen incl. instellingen.** Wijzigt: `tour.json` (alle 15 stappen), de uitleg per instelling (in `tour.json` of `config.py`), `web/rondleiding.js` (Buzz vliegt naar het doel via `flyTo`, ballon met `speak`, zonder Buzz en in dock een eigen ballon), startknop in Instellingen (`web/index.html`, `web/panels.js`).
**Jij beoordeelt:** de teksten (taalniveau, toon), welke instellingen de student mag veranderen (tabel bij vraag 2), en of de startknop in Instellingen of in de topbalk hoort.

**Run 3: slotanimatie en geluid.** Wijzigt: `web/rondleiding.js`, `web/rondleiding.css`, `web/sfx.js` (nieuwe klanken: stap, einde), eventueel `web/buzz-panel.js` voor een export van `setDocked` (alleen na overleg). Bevat de cirkel, het groeiende masker, `prefers-reduced-motion`, terugval zonder Buzz, `CHANGELOG.md` en `VERSION`.
**Jij beoordeelt:** of de cirkel er mooi uitziet (veelhoekig of vloeiend), of het masker de blur meeneemt, en het geluid.

## Niet gecontroleerd of onzeker

- Het gedrag van `dcc-buzz` (`flyTo` bij korte stappen, `speak` met `avoid`) is niet in de broncode gelezen: die map ontbreekt.
- `clip-path` en `mask` op een element met `backdrop-filter` (Chromium, Firefox) is niet getest.
- Welke elementen per modus verborgen zijn, is niet volledig nagelopen.
- De servercontrole op de Veiligheid-limieten (kan een student een te hoge waarde opslaan?) is niet gelezen.
- De exacte tag en klasse van de bovenbalk is niet geopend; controleer in `index.html`.
