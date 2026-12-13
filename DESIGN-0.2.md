> **Let op (versie 0.3):** de layoutonderdelen in dit bestand gelden niet meer. Licht en donker hebben dezelfde layout en vormgeving, alleen de kleuren verschillen (volgens de Saxion-stijlgids).

# DESIGN-0.2 – UI naar de Visual Style Guide (fase 1: voorstel)

Bron: `docs/Visual Style Guide.md` (de naam heeft spaties). `docs/DCC-STANDARDS.md` bestaat **niet**, ook al verwijst de gids ernaar. Alles hieronder is dus op de gids alleen gebaseerd. Er is niets aangepast; dit is een voorstel.

## a. Huidige situatie

- **Techniek:** gewone HTML, CSS en JavaScript (ES-modules), zonder UI-framework. 3D met three.js (`web/vendor/`), kaart en grafieken op `<canvas>`. De server (`gui/`, aiohttp) levert alleen de bestanden.
- **Schermen:** `web/index.html` bevat drie weergaven: *Panel* (besturing links, 3D/kaart midden, sensoren rechts), *Scripts* (lijst, editor + console, lessen) en een instellingen-venster. Verder `web/admin.html` (Admin, tabs) en zijpanelen voor Handleiding en Buzz.
- **Waar de stijl staat:** grotendeels op één plek, `web/style.css` regel 1–46 (`:root` met kleuren, `--radius`, `--font`, `--mono`) en een licht thema vanaf regel 486. `web/admin.css` (39 regels) hergebruikt die variabelen. `web/theme.js` schakelt donker/licht (`cf-theme`), standaard **donker**.
- **Afwijkingen van de gids:**
  - donkere achtergrond `#08090a`, accent paars `#5e6ad2` (style.css:2, 14–15);
  - lettertype Inter (style.css:19) met monospace; 13 verschillende tekstgroottes (10–16 px, meest 12 px);
  - 58 keer `border-radius` (6–12 px, pillen 99 px);
  - kleuren ook los in JS: `charts.js:4` (assen rood/groen/blauw), `livemap.js` (8), `scripts.js` (5), `decks.js` (4), `app.js` (1), `panels.js` (1);
  - LED-kleurknoppen in `index.html` 250–281 zijn hardwarekleuren (de LED van de drone) en blijven buiten het schema.
- **UI-issues in issues.txt:** geen. #004 (richting 3D-neus, `web/drone3d.js`) is een functioneel punt, geen stijl.

## b. Kleurenschema

Eén kleur = één betekenis. "Eigen voorstel" = de gids legt de HEX niet vast.

| Naam | HEX | Betekenis / gebruik | Bron |
|---|---|---|---|
| Achtergrond | `#FFFFFF` | alle vlakken | gids (wit) |
| Tekst | `#1A1A1A` | leestekst, koppen | gids (zwart/donkergrijs) |
| Tekst gedempt | `#5A5A55` | hints, labels (contrast 6,9:1) | eigen voorstel |
| Saxion-groen | `#009C82` | navigatie, actieve tab, hoofdknop, kopjes, "actief/verbonden" | gids |
| Groen donker | `#00705D` | kleine groene tekst (witte-achtergrondcontrast 5,9:1) | eigen voorstel |
| Lichtgrijs | `#C6C5BF` | randen, secundaire vlakken, inactief, uit | gids |
| Lichtgrijs zacht | `#EFEEEA` | paneelkoppen, tabelrij om-en-om | eigen voorstel (lichte tint) |
| Lichtblauw | `#85CEE4` | informatie, simulatie-badge, niet-kritieke data | gids |
| Veilig / correct | `#2E7D32` | "klaar", accu goed, test geslaagd | eigen voorstel (afwijkend van Saxion-groen) |
| Waarschuwing | `#FFDD00` (tekst zwart) | accu laag, aandacht | gids (geel) |
| Fout / stop / gevaar | `#C8102E` | Noodstop, fouten, obstakel | eigen voorstel (gids zegt alleen "rood") |
| Drone A / categorie A | `#1F6FB5` | drone A (kaart, 3D, grafiek) | eigen voorstel (gids: blauw) |
| Drone B / categorie B | `#E87A00` | drone B | eigen voorstel (gids: oranje) |
| Buzz / AI | `#6A4C93` | alleen Buzz en AI-laag | eigen voorstel (gids: paars) |
| Roze | `#DB0651` | **niet gebruikt** (zie h.2) | gids |

Assen X/Y/Z in grafieken (nu rood/groen/blauw, botst met stop/veilig): voorstel X `#0B3C73`, Y `#6A4C93`, Z `#1A1A1A`, altijd met label en verschillende lijnstijl (zie h.3).

## c. Typografie

Alleen Arial (geen fontbestanden). Drie groottes:

| Maat | Gebruik |
|---|---|
| 12 px | hints, labels, tabelcellen, tijdstempels, console |
| 14 px | basistekst, knoppen, invoervelden, tabs |
| 18 px | schermtitels en kopjes van blokken (vet) |

De code-editor en console hebben vaste breedte nodig: voorstel systeemfont `Consolas, "Courier New", monospace` op 12 px, zonder bestand (zie h.4).

## d. Layout (1/3 – 2/3, wit, rechte lijnen, geen ronde hoeken)

```
Panel
+--------------------------------------------------------------+
| [LOGO]  Control Panel  | Panel | Scripts |      [NOODSTOP]   |
+-------------------+------------------------------------------+
| 1/3               | 2/3                                      |
| Drones            |  3D-weergave / live kaart                |
| Besturing         |                                          |
| Controle voor     |------------------------------------------|
|  de start         |  Sensoren en grafieken                   |
| Sensoren, decks   |                                          |
+-------------------+------------------------------------------+

Scripts                              Admin
+-----------+--------------------+   +-----------+--------------+
| 1/3       | 2/3                |   | 1/3       | 2/3          |
| scripts   | editor             |   | menu:     | formulier    |
| lessen    |--------------------|   | drones,   | van het      |
|           | console            |   | wachtwoord| gekozen      |
+-----------+--------------------+   | radio     | onderdeel    |
                                     +-----------+--------------+
```
Handleiding en Buzz blijven zijpanelen over 1/3 van de breedte. Het instellingen-venster is een rechthoek met rand, zonder schaduw.

## e. Componenten

- **Knoppen:** hoofdactie = vol Saxion-groen, witte vette tekst 14 px. Secundair = wit met 1 px rand `#C6C5BF`, zwarte tekst; hover lichtgrijs zacht. Stop/gevaar = vol `#C8102E`, witte tekst (Noodstop groter). Uit = lichtgrijs `#C6C5BF` met gedempte tekst. Hoogte 32 px, hoeken recht.
- **Status:** vierkant blokje (10 px) plus tekst, nooit alleen kleur. Verbonden/actief = groen `#009C82`, klaar/veilig = `#2E7D32` met ✓, waarschuwing = geel met "!", fout = rood met ✗, offline = grijs.
- **Invoervelden:** wit, 1 px rand `#C6C5BF`, recht; focus = 2 px rand Saxion-groen. Label erboven, 12 px.
- **Tabellen en lijsten:** witte rijen met dunne grijze lijn, kop in lichtgrijs zacht met vette tekst 12 px; geselecteerde rij = linkerbalk Saxion-groen.
- **Meldingen:** rechthoekig blok met 4 px balk links in de rolkleur en zwarte tekst op wit (info = lichtblauw vlak, waarschuwing = geel vlak, fout = rode balk), geen schaduw.

## f. Logo

Alleen een officieel Saxion-logobestand; ik teken of maak er geen. Plek: links in de topbalk (nu het kleine drone-icoontje, `index.html` 20–24), met vrije ruimte rondom ter grootte van de bounding box; geen tekst of rand erin of erop. Ook op het inlogscherm van Admin. Zet het bestand in `assets/shared/logos/saxion/` (die map bestaat nog niet) en meld de bestandsnaam, bijvoorbeeld `saxion-hogeschool-nl.svg` (Nederlandse variant, kleur, op wit). Tot dan blijft de plek leeg.

## g. Wijzigingen per bestand (fase 2)

| Bestand | Wat |
|---|---|
| `web/theme.css` (nieuw) | één plek voor alle kleur-, lettertype- en maatvariabelen (tabel b en c) |
| `web/style.css` | `:root` weg of verwijzen naar theme.css; radius 0; fonts Arial; 3 maten; layout 1/3 – 2/3; donker thema verwijderen (regel 486 e.v. wordt de basis) |
| `web/admin.css`, `web/admin.html` | zelfde tokens; 1/3 – 2/3 met menu links |
| `web/index.html` | logo-plek, drie schermen naar 1/3 – 2/3, noodstop-knop stijl; LED-knoppen blijven |
| `web/theme.js` | donker/licht-wissel weg; `CFTheme.color()` blijft voor canvas en 3D |
| `web/charts.js`, `livemap.js`, `decks.js`, `scripts.js`, `app.js`, `panels.js` | losse hex-kleuren vervangen door `CFTheme.color('--…')` |
| `web/drone3d.js` | alleen scènekleuren (witte achtergrond), geen logica |
| `gui/server.py` | controleren of `assets/` geserveerd wordt; zo niet, één route voor het logo |
| `handleiding/` (weergave) | eventuele eigen CSS bekijken en op dezelfde tokens zetten |

Versienummer en CHANGELOG volgen pas bij afronding van fase 2.

## h. Risico's en open vragen

1. **Saxion-groen "actief" tegenover groen "veilig".** De gids noemt beide groen. Voorstel: "actief/verbonden" = `#009C82`, "veilig/klaar" = `#2E7D32`, altijd met ✓ en tekst; nooit alleen kleur.
2. **Roze en geel als CTA, terwijl geel ook waarschuwing is en roze dicht bij stop ligt.** Voorstel: geel alleen voor waarschuwing/aandacht, roze niet gebruiken.
3. **Assen X/Y/Z en CW/CCW zijn in de gids "nog te bepalen".** Voorstel: X `#0B3C73`, Y `#6A4C93`, Z `#1A1A1A`, met label en lijnstijl; jij beslist.
4. **Monospace.** De gids kent alleen Arial. Voorstel: systeemfont Consolas/Courier New voor code en console.
5. **Contrast van wit op `#009C82` is ~3,4:1.** Voorstel: wit alleen bij vette tekst van 14 px of groter; kleine tekst gebruikt `#00705D`.
6. **Donker thema.** De gids wil een witte achtergrond. Voorstel: donker thema verwijderen. De 3D-scène en kaart worden dan licht; dat vraagt controle van de zichtbaarheid van het spoor en de hulplijnen.
7. **"Neue Frutiger" en vrije ruimte logo** zijn niet te controleren zonder officiële bestanden; voorstel: Arial en een lege plek.
8. **Gids gaat over cursusafbeeldingen**, niet over software. Ik pas de gids dus naar analogie toe op de UI; zeg het als je strengere of ruimere regels bedoelt.
