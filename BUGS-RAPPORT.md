# BUGS-RAPPORT versie 0.9.2

## 1. Opgelost

| # | Bestand | Oorzaak | Oplossing |
|---|---|---|---|
| #011 | web/cursus.js, web/cursus.css | De Markdown-weergave kende `---` niet en toonde het als gewone tekst. | Een regel met alleen `---` wordt een `<hr>`; stijl in cursus.css. |
| #012 | test_browser.py, tools/maak_handleiding_plaatjes.py | Zochten `.les-card`, `#les-prev`, `#les-count`, `#les-list` (sinds 0.5.2 weg). | Vervangen door een test van het Les-paneel (`#les-open`, `#les-panel`). |
| #013 | web/index.html | Verouderde zin over `lessen/` in het tabblad Scripts. | Zin verwijderd. |
| Versie | version.py | **Oorzaak:** `version.py` had een eigen hardgecodeerd `VERSION = "0.8.2"`, los van het bestand `VERSION`. De instellingenpagina leest `/api/version`, dus toont dat getal. Na elke wijziging van alleen `VERSION` liepen de twee uit elkaar. Het getal "8" op de laptop komt dus uit een oudere `version.py` of een server die nog niet herstart is (de pagina toont wel "herstart nodig" via `restart_needed`). | `version.py` leest nu alleen het bestand `VERSION` (één bron), bij het opstarten. |
| Voortgang | gui/cursus.py | Een voortgangsbestand dat geen object is (`[]`, `null`) of een les die geen object is gaf een fout (500). | Beschadigde inhoud wordt als leeg behandeld. Een niet-tekst `lesson` in de POST geeft nu "onbekende les". |
| Accu | web/accuwaarschuwing.js | Een ongeldige meting (NaN) werd als niveau 0 behandeld en wiste een lopende waarschuwing. | Ongeldige meting wordt genegeerd; het niveau blijft zoals het was. |
| Les-stap | web/cursus.js | Werd een eerdere stap ongeldig (usb eruit, verbinding weg, andere drone) terwijl je op een latere checklist stond, dan bleef die checklist bevestigbaar. | Het paneel gaat dan terug naar de eerste geblokkeerde stap. |

## 2. Niet opgelost (ook in issues.txt)

- #014 test_panel.py: "noodstop stopt het script direct" en "paneel stopt netjes (afsluitcode 0)" falen op Windows; test_browser.py loopt vast bij het verbinden van de nepdrone (`#deck-ring`). Voorstel: draaien op Ubuntu. Risico: laag, het kan een Windows-effect zijn, maar niet bewezen.
- #016 update.sh gebruikt bij de eerste update `git checkout -f -B`; lokale wijzigingen in gevolgde bestanden (cursus/) gaan dan verloren. `data/` staat in .gitignore en blijft staan. Ontwerpkeuze, dus niet gewijzigd.

## 3. Niet gecontroleerd of onzeker

- shellcheck is niet beschikbaar; alleen `bash -n` is gedaan (alle .sh: geen fouten). Zie #015.
- Buzz-tests zijn overgeslagen (external/dcc-buzz ontbreekt). Dock- en hintgedrag in web/buzz-panel.js is alleen gelezen, niet uitgevoerd.
- Niet regel voor regel nagelopen: gui/hub.py, gui/api.py (buiten /cursus), drivers/sim.py, tools/*.py (behalve maak_cursus.py en check_lessen.py die draaien), web/sfx.js, web/scripts.js, nieuwe_laptop.sh, update.sh (alleen gedeeltelijk gelezen).
- Geen handmatige test van de accuband naast de Noodstop (CSS gelezen, niet bekeken in een browser) en van timers/luisteraars bij 15 statusupdates per seconde.
- Padtraversal in `/cursus/{lesid}/{path}`: de code controleert `realpath` en de les-id met een patroon; niet met een aanval getest.
- innerHTML: in de lescode (cursus.js) staat geen innerHTML; alle tekst gaat via textContent. In scripts.js staat innerHTML voor de scriptlijst; of de scriptnaam daar ge-escaped wordt is niet nagelopen (namen worden server-side beperkt tot `[A-Za-z0-9_-]`).
- localStorage in cursus.js en buzz-panel.js zit in try/catch (gezien); overige bestanden niet allemaal nagelopen.

## Uitgevoerd

compileall: gelukt. node --check op alle web/*.js: geen fouten. bash -n op alle .sh: geen fouten. tools/maak_cursus.py: cursus/*/les.json ongewijzigd (md5 gelijk). tools/check_lessen.py: 7 lessen, 0 fouten. test_panel.py: draait, 2 fouten (zie #014). test_browser.py: alle controles tot de nepdrone OK, daarna time-out (zie #014).
