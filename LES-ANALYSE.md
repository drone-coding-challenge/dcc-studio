# LES-ANALYSE: tabblad "Les" (versie 0.5)

Alleen gelezen en geschreven; er is niets gebouwd. Regelnummers komen uit de gelezen fragmenten en zijn bij benadering.

## 0. Cursusbestanden

Bronnen gelezen: `lessons-source/instructor/Interactive Lesson Integration.md` (hierna *Integratie*), `Level 1 Tutorial Design.md` (*Tutorial*), `Lesson Template.md` (*Template*), plus `lessons-source/docs/01 Build and Connect/README.md` en `02 Fly/steps.json`. Behandeld als gegevens. De docentdocumenten zijn zelf "voorstel", geen runtime-contract (Integratie r.69, Tutorial r.3).

Les 1 noemt in stap 9-12 zelf de checkpoints: hardware (r.539), Crazyradio aansluiten (r.610), Mission Control en eigen drone (r.624-641, met "[TE VALIDEREN DOOR DOCENT]" r.645), telemetry en kantelen (r.651-676), afsluiter (r.682). De tekst noemt "DCC Studio / Mission Control"; dat is in deze app het Panel. De les zegt ook "geen gamecontroller" (r.626), dat past bij uw besluit.

## 1. Structuur van de web-UI

- Tabbladen: knoppen `.tabs button[data-view]` in `web/index.html`; `web/app.js:599-601` verbergt alle `main[id^="view-"]` behalve `view-<data-view>`. Panel en Scripts zijn zulke views. **Admin is geen tab** maar een apart paneel in een iframe (`app.js:627`, `admin-frame`; knop `admin-open`, index.html:45).
- Een tab "Les" is dus: een knop `data-view="les"` plus `<main id="view-les">`. Bestaand en te hergebruiken: `web/lessons.js` (lessen rechts in Scripts, uit `lessen/*.md`, `gui/lessons.py`) en het modeknop-systeem `web/mode.js`.
- Status komt via één WebSocket `/ws` (`app.js:44`), de server stuurt `state_message()` (`gui/hub.py:106`) elke 1/15 s (`UPDATE_HZ = 15`, `gui/server.py:28`, `broadcaster` r.208). Bericht: `drones{naam: snapshot}`, `mission`, `scan`, `gamepad`, `logs`, `t`. Het Les-tabblad kan op dezelfde berichten meeluisteren; er is geen aparte server-API nodig.

## 2. Gebeurtenissen

Alle drone-waarden komen uit `DroneLink.snapshot()` (`gui/drone_link.py:172`).

| Gebeurtenis | Bron | Versheid | In `--sim` | Oordeel |
|---|---|---|---|---|
| Crazyradio herkend | `dongle_count()` (`drivers/crazyflie.py:108`, cflib `get_serials`) | alleen als iemand het aanroept; niet in de state | niet aanwezig in sim | **Ontbreekt** als state: nieuw veld nodig, bijvoorbeeld `radio:{count}` per tweede in `state_message` |
| Radio bruikbaar | nergens apart; alleen indirect via `scan` (`hub.scan_state`) en foutteksten (`core/errors.py:12`) | bij scan | sim-scan geeft altijd drones | **Ontbreekt**; "bruikbaar" = scan geslaagd of verbinding gelukt |
| Drone beschikbaar | `scan_state.found` (`hub.py:189`) | tijdstip van de laatste scan, niet live | sim geeft nepdrones | Aanwezig, maar verouderd na verloop; "beschikbaar" wordt niet vanzelf ongeldig als de usb eruit gaat |
| Drone verbonden | `snapshot.status` (`connected/flying/...`, `live` r.157), `reconnect_try` | live (15 Hz) | sim: altijd verbinden | Betrouwbaar |
| Verse telemetry | `t["updated"] = time.time()` (`drone_link.py:417`) | per pakket | sim zet dit ook | Aanwezig; **de UI moet zelf leeftijd uitrekenen** (`snapshot.t.updated` zit in `data`; `state.t` is de servertijd) |
| Attitude verandert | `roll`/`pitch`/`yaw` uit `stabilizer.*` (r.391-393) | per pakket | sim: constant/gestuurd, niets door kantelen | Waarden aanwezig; "verandert" moet in de UI berekend worden (drempel/venster). **In sim kan de student niet kantelen**: stap alleen handmatig |
| Accuspanning | `vbat`, `vbat_avg` (r.409, 178) | per pakket | sim geeft nepspanning | Betrouwbaar |
| Flow deck herkend | `snapshot.decks` (lijst, `None` = nog niet gelezen; `_detect_decks` r.221, `bcFlow2`) | eenmalig bij verbinden | sim: Flow wel, "nieuwe drone" niet (`sim.py:69`) | Betrouwbaar; let op `None` ≠ afwezig |
| Link quality | `t["link"]` via `_on_link_quality` (r.371) | cflib-callback, meestal 1 Hz | sim: vaste 100 (`sim.py:380`) | Aanwezig; kan `None` zijn |

Conclusie: voor stap 9-12 ontbreken alleen "Crazyradio herkend" en een betrouwbaar "radio weg". Rest is er. Voor "terug naar ongeldig" (uw besluit) moet de UI elke tick opnieuw rekenen op de actuele state; stappen mogen niet vastgezet worden. Een verbinding die wegvalt geeft `status` weer `offline`/`reconnect_try` (r.267, 307).

### 2b. Gebeurtenisnamen uit de docentdocumenten naast de app

**Let op:** in de docentdocumenten staat maar één echte gebeurtenisnaam: `assigned_drone_connected` (Template r.113). `usb_detected`, `telemetry_received` en `checkpoint_confirmed` komen er niet in voor. De documenten noemen alleen soorten ("USB-herkenning, controllerinput, quizfeedback, telemetryprogressie, console-uitvoer, sim voltooid") en zeggen dat de namen "eerst gezamenlijk worden vastgesteld" (Integratie r.71). Alle checkpoints in `02 Fly/steps.json` zijn nu `"type": "manual"`. De namen met * hieronder zijn dus **mijn voorstel**.

| Naam | Betekenis volgens docent | App-veld | Status |
|---|---|---|---|
| `assigned_drone_connected` | toegewezen drone verbonden (Template r.113; les 1 stap 11) | `snapshot.status` in (`connected`,...), `live` (`drone_link.py:157`) | Verbinding **bestaat**. "Toegewezen" (setnummer/setregister, README r.634) bestaat **niet**: nieuw, of afleiden uit de drone die de docent in de instellingen zet |
| `usb_detected`* | Crazyradio herkend én bruikbaar voor de radioservice (steps.json r.89) | `dongle_count()` (`drivers/crazyflie.py:108`), niet in state | **Nieuw** veld in `state_message`; "bruikbaar" is niet los meetbaar (zie §2) |
| `usb_unplugged`* | apparaat weg maakt status ongeldig (steps.json r.89; Tutorial r.38) | zelfde veld, dalend; `status` wordt `offline` | **Nieuw** (radio); drone-kant **bestaat** |
| `controller_input`* | controller + echte input (steps.json r.89) | `state.gamepad` (`hub.py:114`) | Bestaat, maar hoort in les 2, niet les 1 (uw besluit) |
| `telemetry_received`* | telemetry komt binnen (Integratie r.71) | `t["updated"]` (`drone_link.py:417`) | **Bestaat**; versheid moet de UI uit leeftijd berekenen |
| `telemetry_changed`* (attitude) | kantelen zichtbaar (README r.674) | `roll`, `pitch`, `yaw` | Waarden **bestaan**; "verandert" is afgeleid (UI). Niet meetbaar in `--sim` |
| `battery_read`* | accuspanning zichtbaar | `vbat`, `vbat_avg` | **Bestaat** |
| `flow_deck_detected`* | Flow deck erop | `snapshot.decks` (`bcFlow2`) | **Bestaat** (`None` = nog niet gelezen) |
| `link_quality`* | radiokwaliteit | `t["link"]` | **Bestaat**; kan `None` zijn |
| `checkpoint_confirmed`* | student vinkt zelf aan (Template r.123, handmatig) | geen | **Nieuw**, puur UI/voortgang; niet meetbaar en blijft handmatig |
| accu geladen, decks gemonteerd, propellers/prop guards | fysieke veiligheid (Integratie r.91) | spanning/decks zijn te **tonen**, niet te bewijzen | **Niet meetbaar** als bewijs; handmatig |
| motoren/vlucht starten | nooit via een les (Integratie r.93) | n.v.t. | Mag nooit een gebeurtenis zijn |

### 2c. Regels uit de docentdocumenten die voor de app gelden

**Automatisch doorgaan mag:**
- Voltooien en doorbladeren zijn twee dingen: succes meteen tonen; automatisch naar het volgende scherm alleen bij een "expliciet ontworpen, veilige stap", met duidelijke feedback en tijd om te reageren (Integratie r.93). Dit past bij uw besluit (korte tekst, "Nu door", "Blijf hier").
- Automatische voltooiing bij software-/hardwarehandelingen met "betrouwbare actuele hoststatus" (Integratie r.88; Tutorial r.29: "betrouwbare actuele meting").
- Uitleg/intro: vrije navigatie, geen leestimer (Integratie r.85).
- Alleen data van de huidige toegewezen drone en sessie; sim en hardware gescheiden; geen voltooiing uit oude data, andere drone, fout of alleen verstreken tijd (Tutorial r.70).

**Altijd handmatig:**
- Fysieke checklist en veiligheid; niet afleiden uit aanwezigheid van data (Integratie r.91; Tutorial r.29; steps.json r.66: boxjes standaard uit, "geen automatische vrijgave voor vlucht").
- Niet-meetbaar inzicht, reflectie; docent bevestigt fysieke resultaten (Integratie r.71).
- Een docentbevestiging, skip of oude voltooiing omzeilt nooit een actuele safetygate (Integratie r.126).
- Nooit een vlucht of code-run starten via een overgang of les (Integratie r.93).

**Maakt een stap ongeldig:**
- Teruggaan, herverbinding, ander device, andere drone, verlopen telemetry of nieuwe vlucht (Tutorial r.38).
- Verlies van het device (steps.json r.89).
- Een vlucht wordt nooit hersteld uit opgeslagen voortgang; hervatten vanuit veilige toestand met verse preflight (Tutorial r.38; Integratie r.126).

**Overig dat voor de app telt:**
- Voortgangstoestanden: open, bezig, behaald (automatisch), handmatig bevestigd, opnieuw proberen, onbekend/niet meetbaar, overgeslagen; tekst en icoon naast kleur (Integratie r.122). Rood is niet automatisch fout (Tutorial r.58).
- "Volgende" is bij een verplichte oefening standaard geblokkeerd tot de criteria gehaald zijn (Integratie r.122). Dit botst licht met uw "Blijf hier/Nu door"; die knoppen gelden na het groen worden.
- Reset van een opdracht wist alleen lesvoortgang en kan alleen op de grond met motoren uit; geen configuratiereset, radioactie of motorstart (Tutorial r.72). Past bij de Admin-reset in §4.
- Hints zonder AI/internet moeten werken (Integratie r.136). Tijdgrenzen/tijdvensters en drempels pas vaststellen met echte metingen (Tutorial r.70): **geen getallen uit dit document overnemen als "veilig"**.
- Stabiele `id` per stap, `heading` letterlijk uit de Markdown; verandert de kop, dan blijft de ID (Integratie r.69). Schema: `schema_version`, `lesson_id`, `steps[id, section, estimated_seconds, checkpoint{type,event}, coach{inactivity_seconds, repeated_error_threshold, hints[]}, reflection]` (Template r.104-121). `steps.json` gebruikt andere veldnamen (`heading`, `estimated_minutes`, `activity`, `ui_notes`); de validator moet beide vormen kennen of één kiezen.

## 3. Handleiding-paneel en Buzz

- Handleiding: knop `manual-open` (index.html:38), zijpaneel met iframe `manual-frame`; pagina's komen van de server, `gui/manual.py` (`to_html`, r.147). **Er is dus al een eigen Markdown-naar-HTML-renderer (server-side, Python)**, plus tabellen, plaatjes, links. Hulp per onderdeel via `handleiding/hulp.json` en `/api/help-map` (`app.js:677`), elke 800 ms bijgewerkt (r.717). Knoppen: vorige/volgende hoofdstuk en sluiten; precieze set niet volledig nagelopen.
- Lessen in Scripts (`gui/lessons.py` + `web/lessons.js`): Markdown, stappen via koppen, `@open script`, voortgang in `localStorage` onder `cf-les-<id>` (lessons.js:17-18). Dit lijkt het meest op wat u wilt, maar kent geen gebeurtenissen of auto-doorgaan.
- Buzz: losse component in `external/` (niet in de repo; `external/BUZZ_VERSIES`, issue #001 open). `web/buzz-panel.js` stuurt vragen naar `/api/buzz/ask` met context (les, onderdeel, status). Een **vaste hint** is dus haalbaar via de bestaande context/`speak()`, maar werkt alleen als Buzz geïnstalleerd is. Voorstel: hint tonen in het lesscherm zelf en Buzz optioneel laten voorlezen.

## 4. Opslag en reset

- Server: `settings.json`, `admin.json`, `deploy/admin_preset.json`, `data/`, `cache/`, scriptmap (`config.py`, `gui/admin.py`). Browser: `localStorage` (`cf-les-*`, `cf-theme`, `cf-buzz-chat`).
- Admin-knop "Wissen, bijwerken en uitzetten" (`admin.html:130`) zet `.wipe_on_start` (`cleanstart.request_wipe`, r.62). `wipe()` (r.51) wist `settings.json`, de inhoud van `data/` en `cache/` en de scriptmap. **Niet gewist:** `admin.json`, het wachtwoord, en de browseropslag.
- Browseropslag wissen: `api.py:119` geeft `boot: cleanstart.token()` mee, bedoeld om de browser zijn opslag te laten wissen na een nieuwe boot, maar **in `web/` vond ik geen code die dit gebruikt** (zoeken op `.boot` gaf niets). Dus lesvoortgang in `localStorage` zou nu niet gewist worden.
- Voorstel: lesvoortgang op de server in `data/les-voortgang.json` (valt dan automatisch onder `wipe()`), per `lesid` en `stap-id`. Dan is er geen extra code in de resetknop nodig. Alternatief: `localStorage` houden en de `boot`-token in de UI implementeren; fragieler en per browserprofiel.

## 5. Thema (`web/theme.css`)

Donker en licht gebruiken dezelfde variabelen; het lesscherm hoort alleen die te gebruiken, geen vaste kleuren: `--bg`, `--panel`, `--panel-2`, `--hover`, `--border`, `--border-strong`, `--text`, `--muted`, `--accent`, `--accent-hi`, `--accent-text`, `--accent-line`, `--on-accent`; status: `--ok` en `--ok-text` (groene stap), `--warn`/`--warn-text`, `--err`/`--danger-text`; tinten `--tint-04..12`, `--ok-a12..30`; letter `--font`, `--mono`, `--fs-*`. Let op licht: `--warn` is geel en als tekst onleesbaar, gebruik `--warn-text`; groene accenttekst is zwart (`--accent-text`).

## 6. Updates en mapindeling

- `update.sh` doet `git merge --ff-only`; nieuwe mappen komen vanzelf mee. Lokale wijzigingen in gevolgde bestanden blokkeren de update (r.52-57). Niet gevolgde bestanden (`settings.json`, `admin.json`, `data/`, `scripts/`, `external/`) blijven staan; `nieuwe_laptop.sh` (0.4) bewaart ze bij overstap met een back-up.
- **Mapnaam, botsing gecontroleerd:** `lessons/` botst niet op schijf (bestaat niet), maar lijkt te veel op `lessen/` (bestaande Scripts-lessen) en `lessons-source/` (bronmap docent); verwarrend en `gui/lessons.py`/`web/lessons.js` heten al zo. `lessen/` zelf kan niet: `gui/lessons.py:37` leest die map en `NAME_RE = ^\d[\w\-]*\.md$` (r.30), alleen op topniveau via `os.listdir` (r.77). Dus `lessen/docs/` wordt nu **niet** gelezen en veroorzaakt geen botsing, maar `lessen/` mag geen `les.json`-mappen krijgen. **Voorstel: `cursus/<lesid>/{les.json, afbeeldingen/}`** (bestaat nog niet; geen overlap met `lessen/`, `lessons-source/`, `handleiding/`, `knowledge/`). Bestaande lessen in `lessen/` (`01-eerste-script-en-console.md` t/m `06-python-oefenen.md`, `README.md`, `afbeeldingen/`) en `lessen/docs/` blijven **ongewijzigd** en blijven in het tabblad Scripts werken. Een nieuwe cursusversie = `lessons-source/` vervangen en `cursus/` opnieuw genereren/kopiëren, geen codewijziging.
- Open punt: `lessen/docs/` en `lessons-source/docs/` bevatten blijkbaar dezelfde cursus (zelfde mapnamen en bestanden); ik heb niet vergeleken of ze identiek zijn. Voorstel: `lessons-source/` is de enige bron, `lessen/docs/` later opruimen (niet nu).
- Afbeeldingen: les 1 gebruikt `assets/images/*.png` en `assets/video/*.mp4`; de server serveert nu alleen `/web/`, `/data/` en `/lessen/afbeeldingen/{name}` (`api.py:475`). Een nieuwe route voor `cursus/` is nodig (codewijziging, hoort bij bouwen).
- Het eerdere voorstel `lessons/<les>/les.json` vervalt. Voortgang staat apart (`data/`), gekoppeld aan stabiele stap-ID's; veranderen ID's, dan vervalt alleen die voortgang.
- Controlescript `tools/check_lessen.py` (Python, geen afhankelijkheden), draait bij elke wissel en in de build:
  1. JSON geldig, `schema_version` bekend, verplichte velden aanwezig.
  2. Stap-ID's uniek, stabiel (regex), en geen ID verdwenen t.o.v. de vorige versie (lijst in `cursus/ids.lock`).
  3. Alle genoemde afbeeldingen bestaan en hebben een toegestane extensie.
  4. Alleen toegestane gebeurtenisnamen (vaste lijst uit §2b, pas na afstemming met de docent), geen onbekende velden.
  5. Geen uitvoerbare tekst: geen `<script`, `javascript:`, `on…=`, HTML-tags; tekst wordt als platte tekst/veilige Markdown getoond (de bestaande `_inline` in `manual.py` escapet dit nog te controleren).
  6. Elke stap met `veiligheid` of `checklist` heeft `handmatig: true`; geen stap noemt motoren, opstijgen of vlucht-commando's.

## 7. Risico's en open vragen

1. **Gebeurtenisnamen zijn nog niet vastgesteld** door de docent (alleen `assigned_drone_connected` staat in de documenten). Voorstel: de namen met * in §2b voorleggen en pas daarna de validator vastzetten.
2. **Radio-gebeurtenis ontbreekt** en is onder Linux/USB platformafhankelijk (`cflib` leest serials). Voorstel: klein veld in `state_message` (`radio_count`), in sim `1`.
3. **Sim kan niet kantelen of usb losmaken.** Voorstel: in sim die stappen als "simulatie" markeren met handmatige knop.
4. **Auto-doorgaan** kan een stap overslaan bij een flikkerende verbinding. Voorstel: groen pas na een korte stabiele periode (bijvoorbeeld 2 s) en dezelfde voorwaarde nog geldig bij doorgaan.
5. **Voortgang wissen:** zie §4; voorstel server-side bestand in `data/`.
6. **Buzz niet geïnstalleerd** (#001): hint moet ook zonder Buzz werken.
7. **Licentie (#006):** cursusmateriaal en afbeeldingen hebben nog geen vastgelegde licentie; relevant nu de repository publiek is.
8. **Les 1-stap 10-11 is nog "te valideren door docent"** (README r.645). Voorstel: pas automatiseren na validatie.
9. **Naamgeving:** les noemt "DCC Studio / Mission Control". Voorstel: in de lesbestanden vervangen door "Crazyfly Coding" voordat ze gebruikt worden.
