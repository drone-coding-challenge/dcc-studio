# Overdracht: wat is gebouwd sinds versie 0.1

Stand: versie 0.8.2 (zie `VERSION` en `CHANGELOG.md`). Alleen in simulatie getest, niet met echte drones (issue #003).

DCC-onderdeel: **applicatie** = het paneel (server, web), **cursus** = lessen en lesmateriaal, **Buzz** = de AI-assistent als los onderdeel.

| Onderdeel | Versie | Wat is gebouwd | Bestanden | DCC-deel |
|---|---|---|---|---|
| Stijl | 0.2, 0.3, 0.3.1 | Lichtthema volgens de Saxion-stijlgids, zelfde layout als donker thema, alle stijl in één CSS-bestand; README bijgewerkt (naam, thema's) | `web/theme.css`, `web/theme.js`, `docs/Visual Style Guide.md`, `DESIGN-0.2.md`, `README.md` | applicatie |
| Les-paneel en cursusformaat | 0.5.0 tot 0.5.2, 0.6.3, 0.7.0, 0.7.1 | Zijpaneel "Les" met automatische stappen uit echte gebeurtenissen, handmatige checklist, voortgang lokaal bewaard; lessen in de repo (`cursus/*/les.json`, gegenereerd uit `lessons-source/`); oude lessenfunctie uit tab Scripts gehaald; lesplaatjes uit de eigen app; hulphints per stap (30/90/180 s) met eigen hints en controle | `web/cursus.js`, `web/cursus.css`, `gui/cursus.py`, `gui/lessons.py`, `gui/lesson_events.py`, `cursus/`, `tools/maak_cursus.py`, `tools/check_lessen.py`, `tools/eigen_hints.json`, `tools/lesplaatjes.json`, `tools/maak_lesplaatjes.py`, `LES-ANALYSE.md` | cursus (paneel zelf: applicatie) |
| Buzz-integratie | 0.5.3, 0.6.0 tot 0.6.2, 0.7.0 | Buzz schuift mee met het Les-paneel (gedeelde breedte), dock in de bovenbalk (lang indrukken, Alt+B), huisje met luik, hulphints via Buzz; Buzz zelf zit niet in de repo (issue #001) | `web/buzz-panel.js`, `web/buzz-bridge.js`, `web/buzz-audio.js`, `gui/buzz.py`, `tools/buzz_installeren.sh`, `BUZZ-ANALYSE.md` | Buzz (koppeling: applicatie) |
| Accuwaarschuwing | 0.8.2 | Band onder de bovenbalk bij minder dan 5% (bijna leeg) en 1% of lager (leeg), per drone, sluitbaar, terug bij verslechtering, weg boven 7%; geen geluid, geen actie op de drone; simulatie-optie "Accu 4%" | `web/accuwaarschuwing.js`, `drivers/sim.py` | applicatie |
| Geluid | 0.8.0 | Geluidjes (Web Audio) en visuele feedback bij stap klaar, checklist, verbinding, hint, Buzz vliegt/dockt, les klaar; luidspreker-knop (standaard aan, laag, bewaard); niet bij reduced motion | `web/sfx.js`, `web/cursus.js`, `web/buzz-panel.js` | applicatie (voor cursus en Buzz) |
| Update- en migratiescripts | 0.4 | Installatie en update wijzen naar CrazyflyClaude; map `~/CrazyflyCoding`, service `crazyfly-coding`; `nieuwe_laptop.sh` stapt veilig over van de oude installatie (back-up, bevestiging, `--droogloop`, `--ja`); `laptop_bijwerken.sh` en `update.sh` voor bestaande laptops; update-icoon | `nieuwe_laptop.sh`, `laptop_bijwerken.sh`, `update.sh`, `install_ubuntu.sh`, `maak_update_icoon.sh`, `MIGRATIE-VOORSTEL.md` | applicatie |

## Open
- Buzz ontbreekt in de repo (#001), vaste drone per laptop (#002), echte vlucht nog niet getest (#003).
- Handmatige hardwaretest: `TESTPLAN-HARDWARE.md`.
- Regels voor AI-assistenten: `AGENTS.md`.
