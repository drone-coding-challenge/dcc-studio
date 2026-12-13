# Migratievoorstel: oude software vervangen door "crazyfly coding"

Status: voorstel, nog niets uitgevoerd. Regelnummers verwijzen naar de huidige scripts.

## 1. Wat er nu op de laptops staat

- **Besturingssysteem:** Ubuntu 24.04 (`nieuwe_laptop.sh` r.2, `install_ubuntu.sh` r.2: "Ubuntu 22.04 of nieuwer"). `start.bat` en `start_simulatie.bat` zijn alleen voor Windows-ontwikkeling; er is geen Windows-installatie.
- **Map:** `~/CrazyflieDroneCoding` (`nieuwe_laptop.sh` r.16, ook `laptop_bijwerken.sh` r.22-23). `CF_DIR` kan dit overschrijven. Ouder: mapnaam `crazyflie_mapping` (README).
- **Bron:** `https://github.com/BasDijkstra1/CrazyflieDroneCoding.git` (`nieuwe_laptop.sh` r.14, `update.sh` r.11). `update.sh` r.35 zet `origin` bij elke update terug naar `$REPO`.
- **Aangemaakt door `install_ubuntu.sh`:**
  - `.venv/` in de projectmap (r.35-38).
  - `/etc/udev/rules.d/99-crazyradio.rules` (r.41).
  - systemd-service `/etc/systemd/system/crazyflie-panel.service`, ingeschakeld bij het opstarten (r.80-86).
  - polkit-regel `/etc/polkit-1/rules.d/50-crazyflie-panel.rules` (r.84; ook `update.sh` r.94).
  - Menu-item `~/.local/share/applications/crazyflie-panel.desktop` en autostart `~/.config/autostart/crazyflie-panel.desktop` (r.58-61).
  - Bureaubladicoon `Crazyflie Control.desktop` (r.64-66) en pictogram `crazyflie-panel.svg` (r.57).
  - Updateicoon "Control Panel updaten" (`maak_update_icoon.sh` r.25, via `install_ubuntu.sh` r.71).
  - Gebruiker toegevoegd aan groep `plugdev` (r.99). Dit hoort bij de Crazyradio en kan blijven.
- **Buiten de map:** `~/.cache/crazyflie-panel/launch.log` en `~/.config/crazyflie-panel-browser` (`launcher.py` r.15, r.71).
- **Naam in het product:** venstertitels "Control Panel" (`web/index.html` r.6, `web/admin.html` r.6), icoon "Crazyflie Control", `version.py` r.2, README, handleiding.

### Wat een gebruiker kwijtraakt bij verwijderen
Alles wat niet in git staat (`.gitignore`) staat alleen in de projectmap:
`settings.json`, `admin.json` (wachtwoordhash), `deploy/admin_preset.json`, `data/` (vluchtgegevens, kaarten), `cache/`, `scripts/` (eigen scripts) en `external/` (Buzz, geïnstalleerd met `tools/buzz_installeren.sh`). Let op: met "Schoon starten" aan (`gui/cleanstart.py` r.4-12) wordt dit na elke herstart van de laptop al gewist; dan valt er weinig te redden.

### Herkennen van een oude installatie
Een script kan een oude installatie vinden aan: de map `~/CrazyflieDroneCoding` of `~/crazyflie_mapping` met `update.sh` en `start_interface.py` (zo zoekt `laptop_bijwerken.sh` r.26-27), het bestand `/etc/systemd/system/crazyflie-panel.service`, of `git remote get-url origin` met "CrazyflieDroneCoding".

## 2. Stappenplan per laptop

1. **Back-up** naar een USB-stick: `settings.json`, `admin.json`, `deploy/admin_preset.json`, `data/` en `scripts/` uit de oude map. Sla `.venv/` en `cache/` over.
2. **Service stoppen en verwijderen:** `sudo systemctl disable --now crazyflie-panel`, dan `sudo rm /etc/systemd/system/crazyflie-panel.service /etc/polkit-1/rules.d/50-crazyflie-panel.rules` en `sudo systemctl daemon-reload`. Het paneel landt de drones bij stoppen (service r.11-13); doe dit dus niet tijdens een vlucht. De udev-regel laten staan.
3. **Snelkoppelingen verwijderen:** `~/.local/share/applications/crazyflie-panel.desktop`, `~/.config/autostart/crazyflie-panel.desktop`, op het bureaublad `Crazyflie Control.desktop` en `Control Panel updaten*.desktop`, en `~/.config/crazyflie-panel-browser`.
4. **Oude map verwijderen** (pas na een gelukte back-up): `rm -rf ~/CrazyflieDroneCoding`.
5. **Nieuwe versie installeren** met het aangepaste `nieuwe_laptop.sh` van `https://github.com/BasDijkstra1/CrazyflyClaude`.
6. **Terugzetten:** back-upbestanden in de nieuwe map plaatsen, dan `sudo systemctl restart crazyflie-panel` (of herstarten van de laptop).
7. **Controle:** icoon "crazyfly coding" start het paneel, `http://localhost:8080` opent, versie in Instellingen is 0.3.1, en `python start_interface.py --sim` werkt.

Een script voor stap 2-4 (`migreren.sh`) zou dit voor alle laptops gelijk maken. Dat heb ik niet geschreven.

## 3. Nodige wijzigingen in scripts en documentatie

| Bestand | Wijziging |
|---|---|
| `nieuwe_laptop.sh` (#005) | r.5, 9, 14, 16: URL naar `BasDijkstra1/CrazyflyClaude`; map `~/CrazyflyClaude` of nieuwe naam (zie vraag 1). |
| `laptop_bijwerken.sh` (#005) | r.4, 6, 22-23, 32: URL en mapnaam. Oude map ook herkennen (zie stap hierboven). |
| `update.sh` (#005) | r.11: `REPO` naar de nieuwe repository. Let op r.35 en r.63. |
| `install_ubuntu.sh` | r.64-66, 101: icoonnaam; eventueel r.58-61 en r.80-87 voor servicenaam. |
| `maak_update_icoon.sh` | r.25, 34: "Control Panel updaten" hernoemen. |
| `deploy/*.in`, `open_panel.py`, `launcher.py` | Naam, bestandsnamen en servicenaam, als die ook veranderen. |
| `web/index.html`, `web/admin.html`, `version.py` | Titel en naam. Programmacode: apart issue. |
| `README.md`, `handleiding/11-docenten.md` | r.86 en r.96 (curl-URL's), "Control Panel updaten", mapnamen. |

## 4. Risico's

- **Privé repository:** `curl | bash` en `git clone` falen zonder inloggen (`update.sh` r.42 noemt dit al). Laptops hebben dan een token nodig; dat in het script zetten is onveilig.
- **Geen LICENSE (#006):** het origineel heeft ook geen aanwijsbare licentie, dus de rechten om te verspreiden zijn onduidelijk.
- **Verschillende git-geschiedenis:** is CrazyflyClaude geen voortzetting van de oude repository, dan faalt `git merge --ff-only` (`update.sh` r.63). Een verse clone is veiliger dan een update op de oude map.
- **`rm -rf` en `sudo`:** een typefout wist de verkeerde map. Daarom eerst back-up, en een script dat het pad controleert.
- **Servicenaam wijzigen:** blijft de oude service bestaan, dan draaien twee panelen op poort 8080 en start het ene niet.
- **Wachtwoord:** zonder `deploy/admin_preset.json` geldt het standaardwachtwoord (`install_ubuntu.sh` r.93).

## 5. Open vragen

1. **Naam "crazyfly coding":** map, icoon en service hernoemen? Voorstel: map `~/CrazyflyCoding`, icoon "Crazyfly Coding", maar servicenaam `crazyflie-panel` behouden (minder risico; de naam is niet zichtbaar).
2. **Repository publiek of privé?** Voorstel: publiek tot de laptops zijn gemigreerd, of een read-only deploy key per laptop.
3. **Update op de oude map of verse installatie?** Voorstel: verse installatie met back-up (stappenplan hierboven).
4. **Moet `migreren.sh` er komen?** Voorstel: ja, met een vraag om bevestiging en een controle dat de back-up bestaat.
5. **Branch:** blijft `dev` bestaan in de nieuwe repository? Voorstel: alleen `main`.
6. **Licentie (#006):** welke kiezen? Voorstel: eerst navragen bij de maker van het origineel.
7. **Schoon-starten-laptops:** is er data die niet verloren mag gaan? Voorstel: eerst navragen of de back-up nodig is.
