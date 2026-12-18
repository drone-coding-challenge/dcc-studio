# Les 1 - Fly!

> **Missie:** Laat de Crazyflie voor het eerst gecontroleerd vliegen met een gamecontroller en Flow Deck Hover mode.

---

# Lesontwikkeling - alleen voor docent/ontwikkelaar

## Ontwikkelstatus

**Status:** PROTOTYPE  
**Laatste update:** 2026-12-14  
**Laatste hardwaretest:** nog niet uitgevoerd  
**Getest door:** -

## Studio-tutorialontwerp (3 december 2026)

Vanaf Les 1 is DCC Studio het primaire lesformat: één scherm per stap, met korte tekst, interactie en voortgang. GitHub blijft de bron voor inhoud, naslag en ontwerp; geen lange Markdown-pagina als standaard lesinterface. Zie [steps.json](steps.json) voor schermvolgorde, UI-notities, checkpoints en quizdata en [Tutorial Design](../../instructor/Lesson%201%20Tutorial%20Design.md) voor de technische uitwerking. De oorspronkelijke ontwikkelstatus blijft PROTOTYPE; geen hardwaretests uitgevoerd.

## Bronnen voor validatie

- [Bitcraze - Getting started with the Crazyflie 2.1 Brushless](https://www.bitcraze.io/documentation/tutorials/getting-started-with-crazyflie-brushless/)
- [Bitcraze - Getting started with the Flow deck](https://www.bitcraze.io/documentation/tutorials/getting-started-with-flow-deck/)
- [Bitcraze - cfclient input devices](https://www.bitcraze.io/documentation/repository/crazyflie-clients-python/master/userguides/inputdevices/)
- [Bitcraze - Flightcontrol tab](https://www.bitcraze.io/documentation/repository/crazyflie-clients-python/master/userguides/userguide_client/flightcontrol_tab/)

## Nog te doen / toevoegen

- [x] definitieve cursuscontroller gekozen: 8BitDo Ultimate 2C Wired Controller
- [ ] controller via USB testen
- [ ] definitieve controller mapping vastleggen
- [ ] Assist mode knop vastleggen
- [ ] Emergency stop procedure valideren
- [ ] Hover mode met Flow Deck V2 testen
- [ ] eerste take-off vanaf 40 cm hover testen
- [ ] bewegen in X/Y testen
- [ ] yaw testen
- [ ] hoogtebediening testen
- [ ] normale landingsprocedure voor cursus valideren
- [ ] gedrag bij loslaten Assist mode testen
- [ ] Mission Control noodstop en linkverlies testen
- [ ] geschikte vloer voor Flow Deck valideren
- [ ] minimale vrije vliegruimte bepalen
- [ ] veilige maximumsnelheid bepalen
- [ ] veilige maximale hoogte bepalen
- [ ] eenvoudig cursusparcours ontwerpen
- [ ] ground effect in onze setup observeren
- [ ] lesson flow timen (20 minuten streefbudget inclusief kern; extra's niet inbegrepen)
- [ ] troubleshooting aanvullen vanuit echte tests
- [ ] les door tweede persoon laten uitvoeren
- [ ] pilotfeedback verwerken
- [ ] ontbrekende afbeeldingen toevoegen

## Validatie

| Onderdeel | Status | Getest op / met | Opmerking |
|---|---|---|---|
| Gamecontroller herkenning | ⬜ |  |  |
| Controller mapping | ⬜ |  |  |
| Crazyradio verbinding | ⬜ |  |  |
| Flow Deck detectie | ⬜ |  |  |
| Hover mode selectie | ⬜ |  |  |
| Take-off | ⬜ |  |  |
| Hover | ⬜ |  |  |
| Vooruit/achteruit | ⬜ |  |  |
| Links/rechts | ⬜ |  |  |
| Yaw | ⬜ |  |  |
| Hoogtebediening | ⬜ |  |  |
| Landing | ⬜ |  |  |
| Emergency stop | ⬜ |  |  |
| Testomgeving / vloer | ⬜ |  |  |
| Challenge/parcours | ⬜ |  |  |
| Test door tweede persoon | ⬜ |  |  |
| Pilot met doelgroep | ⬜ |  |  |

## Testlog

| Datum | Wat is getest? | Hardware/software | Resultaat | Actie / vervolg |
|---|---|---|---|---|
| YYYY-MM-DD | ... | ... | ⬜ / 🟡 / ✅ / ❌ | ... |

## Open punten / bekende problemen

- Vier speelmatten van 1,4 × 2 m zijn voorzien; minimale vrije ruimte en veilige gelijktijdige inzet nog te valideren.
- De 8BitDo Ultimate 2C Wired Controller is gekozen als standaard cursuscontroller; USB-herkenning en Mission Control-mapping moeten nog praktisch worden gevalideerd.
- Definitieve controller mapping moet nog worden vastgelegd.
- Normale landingsprocedure in onze gekozen Hover mode workflow moet praktisch worden gevalideerd.
- Maximale cursushoogte en snelheid moeten nog worden bepaald.
- De Flow Deck werkt minder goed boven een egale vloer zonder zichtbaar patroon.
- De afstandssensor van de Flow Deck kan dicht bij een wand de wand in plaats van de vloer meten.

## Besluiten tijdens ontwikkeling

- **2026-10-28 - Flow Deck Hover mode is de standaard beginnersmodus**
  - De deelnemer hoeft niet eerst raw attitude/thrust control te beheersen.
  - De focus ligt op bewegingsrichting, orientatie en veilig vliegen.
- **2026-10-28 - Gamecontroller in plaats van toetsenbord**
  - Analoge input geeft een natuurlijkere en beter doseerbare eerste vliegervaring.
- **2026-11-12 - 8BitDo Ultimate 2C Wired Controller gekozen**
  - De controller wordt bedraad via USB gebruikt.
  - Geen Bluetooth-pairing of accu is nodig tijdens de cursus.
  - Ubuntu 24.04 herkenning en de definitieve Mission Control-mapping worden tijdens de hardwaretest gevalideerd.
- **2026-11-27 - Mission Control vervangt cfclient voor cursisten**
  - Ondersteunde hovermodus en controllerbediening worden opnieuw gevalideerd op de eigen interface; de oude cfclient-knoppen zijn niet normatief.
- **2026-10-28 - Eerste vlucht is fysiek, nog zonder Python**
  - De deelnemer ervaart eerst hoe de drone beweegt voordat bewegingen in Les 2 worden geprogrammeerd.

## Klaar voor cursusgebruik wanneer

- [ ] controller en mapping zijn vastgelegd
- [ ] Hover mode betrouwbaar werkt met onze Flow Deck setup
- [ ] geschikte vloer en minimale vliegruimte zijn bepaald
- [ ] take-off, hover, bewegingen en landing zijn gevalideerd
- [ ] emergency stop procedure is getest
- [ ] maximumhoogte en snelheid voor beginners zijn bepaald
- [ ] challenge/parcours past in de definitieve testomgeving
- [ ] benodigde bestanden lokaal/offline beschikbaar zijn
- [ ] minimaal één andere persoon de instructies succesvol heeft gevolgd
- [ ] ontwikkelstatus op **COURSE READY** staat

---

## Metadata

```yaml
---
title: "Les 1 - Fly!"
lesson: 1
status: prototype
duration: "20 min kern (streefbudget; pilot nodig)"
---
```

# Studentles

> **Gebruik:** DCC Studio toont de onderstaande inhoud per interactief scherm. De Markdown is de bron en het naslagwerk, niet de bedoelde lesinterface. De kern heeft een voorlopig streefbudget van 20 minuten; oefen veilig en neem extra tijd wanneer nodig. Alle beschreven Studio-functies worden pas gebruikt na validatie van de cursusrelease. Zonder echte drone kan de theorie en simulatortraining worden gevolgd; fysieke resultaten blijven niet uitgevoerd.

## 1. Doel van deze les

Welkom! Vandaag bestuur je voor het eerst zelf de Crazyflie. Na deze les kun je:

- de drone veilig laten opstijgen, hoveren en landen;
- vooruit, achteruit, links, rechts, omhoog en omlaag bewegen en draaien;
- uitleggen wat Hover mode doet en hoe je de vlucht stopt.

---

## 2. Wat ga je maken?

Je gaat eerst oefenen met je controller in een virtuele omgeving. Daarna vlieg je met je eigen Crazyflie. Je begint met opstijgen en stilhangen, oefent de bewegingen één voor één en landt zelf. Tot slot probeer je een korte vlucht met alle bewegingen samen.

Dit doen we in vier stappen: aansluiten, oefenen, vliegen en landen.

---

## 3. Benodigdheden

- Jouw genummerde Bitcraze Crazyflie 2.1 Brushless met prop guards, accu en Flow deck v2.
- Crazyradio 2.0 en 8BitDo Ultimate 2C Wired Controller met USB-kabel.
- Cursuslaptop met DCC Studio en vooraf geteste firmware.
- Speelmat met zichtbaar vloerpatroon of een andere geschikte, goed verlichte ondergrond met herkenbare details (features), in een door de docent vrijgegeven vlieggebied. Een egale vloer zonder features is niet geschikt voor deze oefening.

De set is vooraf opgebouwd. Is dat niet zo, of heb je hulp nodig bij montage, verbinding of reparatie? Vraag je docent naar de handleiding [Build & Connect](../00%20Build%20and%20Connect/README.md).

---

## 4. Safety check

Controleer de drone op de werkplek, met de motoren uit. Raak nooit draaiende propellers aan en probeer een vliegende drone niet te vangen. Bevestig elke controle pas nadat je die echt hebt gedaan.

- [ ] Frame en propellers zijn onbeschadigd; propellers zijn correct geplaatst.
- [ ] Prop guards en Flow deck v2 zitten goed vast.
- [ ] Accu zit vast; kabel kan geen propeller raken.
- [ ] Motoren zijn uit; de drone staat stabiel en er is niets bij de propellers.

---

## 5. Sluit je controller en Crazyradio aan

Steek de Crazyradio 2.0 in een USB-poort van de laptop. Sluit de USB-kabel van de controller aan op de controller en de laptop. Je hoeft geen Bluetooth te koppelen.

Wacht tot Studio beide apparaten herkent en beweeg kort een stick om de controller te testen. Lukt het niet? Controleer de kabel, probeer een andere USB-poort en vraag zo nodig Buzz of de docent om hulp.

---

## 6. Oefen de noodstop

Als de vlucht niet meer veilig verloopt, moet je meteen kunnen ingrijpen. Gebruik de normale landing wanneer dat nog veilig kan. Bij direct gevaar gebruik je de afgesproken noodstop.

Oefen nu beide manieren: druk één keer op de spatiebalk en daarna één keer op de noodstopknop van de controller. Dit is een oefening met motoren uit. Studio toont welke controllerknop als noodstop is ingesteld. Volg dat label; de werkelijke indeling moet overeenkomen met de geteste controllerconfiguratie.

---

## 7. Nieuwe drone- en roboticaconcepten

- Roll: kantelen naar links of rechts.
- Pitch: kantelen naar voren of achteren.
- Yaw: draaien om de verticale as.
- Thrust: totale stuwkracht; beïnvloedt hoogte.
- Hover mode: ondersteunde beweging en stilhangen.
- Optical flow: beweging schatten uit vloerbeelden.
- Body-frame: richtingen ten opzichte van de neus van de drone.
- Ground effect: veranderde luchtstroming dicht bij de grond.

---

## 8. Oefen roll, pitch, yaw en thrust

Probeer de sticks van de controller. Kijk naar de virtuele Crazyflie: kantelen bij roll en pitch, draaien bij yaw en een beetje omhoog of omlaag bij de hoogte-input. De drone vliegt hier niet weg.

In echte vlucht ontstaat horizontale beweging door kantelen. Thrust is stuwkracht; in de ondersteunde vliegmodus betekent de hoogtestick een gewenste verticale beweging, niet rechtstreeks motorvermogen.

---

## 9. Wat is Hover mode?

Zonder positieondersteuning moet je zelf steeds corrigeren. In Hover mode probeert de Crazyflie zijn hoogte en horizontale positie te behouden. Als je een bewegingsstick loslaat, probeert hij af te remmen en ongeveer op zijn plek te blijven.

Zet Hover mode in deze virtuele oefening uit. Beweeg de drone en laat de stick los. Zet Hover mode aan en herhaal. Zie je het verschil? Een echte drone kan nog een beetje doorbewegen of driften; stilhangen is nooit perfect.

---

## 10. De Flow deck kijkt naar de vloer

De Flow deck v2 kijkt met een optical-flow-sensor naar de vloer. Als patronen onder de drone verschuiven, kan hij zijn beweging schatten. Een afstandssensor helpt de hoogte boven de vloer te meten.

Herkenbare details noemen we features: bijvoorbeeld lijnen, hoeken en vlekken. Een egale, glanzende, donkere of sterk herhalende ondergrond kan moeilijk zijn. Kies een vlakke, goed verlichte speelmat met voldoende verschillende details. Bij weinig betrouwbare informatie kan de drone driften.

---

## 11. Ground effect

Dicht bij de vloer verandert de luchtstroming onder de propellers. Dat noemen we ground effect. Daardoor kan de drone vlak boven de vloer anders reageren dan iets hoger.

Blijf bij normaal oefenen niet onnodig laag hangen. We mikken voorlopig op ongeveer 30–40 cm boven de vloer, met een start-hover rond 40 cm als de docent dit voor onze set heeft gevalideerd. Opstijgen en landen gaan natuurlijk door de lage zone heen. De exacte veilige hoogte hangt af van de set en omstandigheden.

---

## 12. Eerst voorspellen

Stel je voor dat de drone met zijn neus van je af staat. Kijk in de afbeelding waar de voorkant van de drone is. Denk eerst na over wat de drone doet voordat je echt gaat vliegen. Beantwoord de korte vragen; bij een fout krijg je uitleg en mag je het opnieuw proberen.

**Vraag 1: Wat gebeurt er als je in Hover mode vooruit stuurt?**

- De drone beweegt in de richting van zijn neus.
- De drone draait op zijn plaats.
- De drone landt.

**Vraag 2: Wat doet de drone wanneer je yaw naar links geeft?**

- Hij beweegt alleen zijwaarts.
- Hij draait linksom om zijn verticale as.
- Hij stijgt automatisch op.

**Vraag 3: Wat verwacht je wanneer je de bewegingssticks loslaat in Hover mode?**

- Hij versnelt verder.
- Hij schakelt zijn motoren uit.
- Hij probeert af te remmen en ongeveer op zijn plek te blijven.

**Vraag 4: Welke vloer helpt optical flow het meest?**

- Een vlakke, goed verlichte mat met herkenbare details.
- Een gladde effen vloer zonder patroon.
- Een donkere spiegelende vloer.

---

## 13. Bereid het vlieggebied voor

Rol indien nodig een speelmat van 1,4 × 2 m vlak uit. Als de vloer al geschikt is voor optical flow en de docent hem heeft goedgekeurd, heb je geen mat nodig. De klas heeft naar verwachting vier Playcity-speelmatten; leg ze zo nodig tegen elkaar zonder overlap, opstaande randen of open naden. Vier matten in een 2 × 2-opstelling vormen ongeveer 2,8 × 4 m. Een mat is een geschikte meetondergrond, geen fysieke begrenzing.

Gebruik alleen het door de docent toegewezen deel. Houd voldoende vrije ruimte naast en boven de mat. Voorlopig oefenen we met één drone per vrijgegeven zone en korte bewegingen rond de middenpositie. De docent bepaalt de minimale vrije ruimte en onderlinge afstand na praktijktests.

- [ ] Ondergrond ligt vlak, heeft herkenbare details en voldoende licht; een eventuele mat ligt zonder opstaande randen.
- [ ] Toegewezen zone, vrije ruimte rondom en boven de drone zijn door de docent gecontroleerd.
- [ ] Geen personen, tassen, kabels of losse voorwerpen in de vliegzone.
- [ ] Startplek en veilige observatieplek zijn afgesproken; geen gelijktijdige vlucht in een gedeelde zone zonder docentakkoord.

---

## 14. Leer de controller kennen

Bekijk de interactieve controller. Beweeg een stick of druk op een knop en kijk welke functie oplicht.

Volg de actuele, gevalideerde indeling die Studio toont. Bij de beoogde indeling bedient A het opstijgen en B de gecontroleerde landing. De rechterstick stuurt vooruit/achteruit en links/rechts; de linkerstick hoogte en yaw. Controleer ook welke knop de noodstop bedient. In deze oefening reageert alleen de virtuele trainer.

---

## 15. Verbind je eigen Crazyflie

Zet je drone aan en wacht tot de opstart klaar is. In Mission Control zie je welke drones online of beschikbaar zijn. Zoek jouw setnummer en verbind alleen die drone. Studio kan uiteindelijk meerdere drones beheren, maar voor deze les gebruik je er precies één.

Controleer het nummer en de verbinding. De les begeleidt je daarna naar de motortest om te bevestigen dat je met de juiste drone verbonden bent. Zet de drone plat op de afgesproken startplek en blijf uit de buurt van de propellers. Start de test alleen na de afzonderlijke veiligheidsbevestiging. Kijk of alleen jouw drone reageert.

---

## 16. Controleer de Flow deck

Controleer in Studio of de Flow deck v2 herkend wordt en of de benodigde sensor- en positiegegevens beschikbaar zijn. Hover mode helpt alleen wanneer de drone bruikbare informatie heeft. Bij een waarschuwing ga je niet vliegen; vraag hulp.

---

## 17. Laatste controle vóór opstijgen

Leg de drone op de startplek, neus van je af. Controleer de onderstaande punten en kijk naar de actuele status in Studio. Bijvoorbeeld: accuspanning 4,20 V. Dat is een voorbeeld, niet jouw gemeten waarde. Studio bepaalt met de geteste cursusconfiguratie of de accu voldoende geladen is om op te stijgen.

- [ ] Ik sta op de afgesproken observatieplek en kan mijn eigen drone goed zien.
- [ ] Vlieggebied is nog steeds vrij en de docent geeft toestemming.
- [ ] Controllersticks staan neutraal; ik weet waar normale landing en noodstop zitten.
- [ ] Drone staat vlak op de startplek; er is niets bij de propellers.

---

## 18. Je eerste take-off

Kijk naar de drone. Druk op de in Studio aangegeven take-offknop. De Crazyflie stijgt gecontroleerd op naar de ingestelde oefenhoogte, voorlopig ongeveer 40 cm. Houd de sticks neutraal. Blijf op je observatieplek.

Stijgt de drone niet normaal op? Gebruik de veilige stopprocedure en laat de docent controleren wat er mis is.

---

## 19. Hoveren

Laat de sticks los en kijk of de drone ongeveer op zijn plek blijft. Een kleine afwijking is normaal. Vliegt hij uit zichzelf weg of wordt hij instabiel? Land of stop volgens de noodprocedure. Start pas opnieuw als de motoren uit zijn: schakel de drone uit en aan of koppel de accu los en weer aan. Controleer vloer, licht en verbinding opnieuw. Na twee mislukte pogingen: stop en vraag de docent of Buzz om hulp. Bij direct gevaar of een onverklaarde afwijking stop je meteen; probeer niet opnieuw zonder controle.

---

## 20. Vooruit en achteruit

Duw de vooruitstick rustig naar voren. De Crazyflie beweegt met de neus vooruit. Laat los en wacht tot hij ongeveer stilhangt. Trek dezelfde stick voorzichtig naar achteren om terug te bewegen. Houd de drone in de afgesproken zone.

---

## 21. Links en rechts

Beweeg de zijwaartse stick rustig naar links. De drone schuift naar links zonder zijn neus te draaien. Laat los, laat hem stabiliseren en beweeg daarna voorzichtig naar rechts.

---

## 22. Draaien met yaw

Beweeg de yaw-stick rustig naar links en daarna naar rechts. De drone draait om zijn verticale as. Laat los na een kleine draai. Kijk waar de neus nu heen wijst.

---

## 23. Hoogte aanpassen

Beweeg de hoogtestick voorzichtig omhoog en daarna omlaag. De drone stijgt of daalt binnen de afgesproken hoogtezone. Laat de stick los om de hoogte ongeveer vast te houden. Blijf niet vlak boven de vloer hangen. Bekijk de gemeten hoogte in Studio.

---

## 24. Land je drone

Je hebt je eerste vlucht gemaakt! Druk op de in Studio aangegeven landingsknop. De Crazyflie landt gecontroleerd. Wacht tot de motoren uit zijn en Studio bevestigt dat de vlucht is beëindigd. Loop pas daarna naar de drone.

---

## 25. Je eerste vlucht in het kort

- Je controleert de drone, vloer, verbinding en accu vóór iedere vlucht.
- Je stijgt gecontroleerd op en laat de drone hoveren.
- Je geeft korte rustige inputs en laat daarna de stick los.
- Je let op de neusrichting en blijft binnen de vliegzone.
- Je gebruikt normale landing als het kan en de noodstop wanneer nodig.

---

## 26. Opdracht - First Flight Practice

Vlieg nu met alle geoefende bewegingen beschikbaar. Voer de stappen rustig uit en laat de drone tussen de bewegingen stabiliseren. Begin vanuit een opnieuw gecontroleerde startplek. De opdracht toont welke bewegingen je al hebt gedaan. Je kunt opnieuw beginnen wanneer de drone veilig geland is.

De docent helpt als je buiten de afgesproken zone dreigt te komen. Het gaat om gecontroleerde beweging, niet snelheid.

- Gecontroleerd opstijgen
- Hoveren met neutrale sticks
- Vooruit en achteruit
- Links en rechts
- Yaw links en rechts
- Omhoog en omlaag
- Gecontroleerd landen en motoren uit

---

## 27. Experimenteer (optioneel)

Probeer één of meer extra experimenten als je tijd hebt. Vergelijk een kleine en iets grotere stickinput binnen de grenzen. Draai ongeveer een kwartslag en voorspel waar vooruit nu is. Beweeg een klein stukje, laat de stick los en observeer hoe de drone afremt.

- Kleine en grotere input vergelijken
- Yaw veranderen en opnieuw vooruit sturen
- Stick loslaten en afremmen observeren

---

## 28. Verdieping (optioneel)

Extra Challenge: hover zo rustig mogelijk boven een gemarkeerd doel. Advanced Challenge: vlieg vier korte zijden zonder yaw, of draai eerst een kwartslag en voorspel het effect op je route. Houd de bewegingen binnen de toegewezen zone.

- Hover boven doel
- Vier richtingen met gelijkblijvende oriëntatie
- Oriëntatievariant verklaren

---

## 29. Challenge - First Flight Challenge (optioneel)

Vlieg zelfstandig een klein parcours van start tot landing. Combineer take-off, hover, korte rechte bewegingen, een draai, terugkeer naar het startgebied en landing. De docent wijst het parcours aan. Geen obstakels of snelheidswedstrijd.

- Take-off en hover
- Voorwaartse en zijwaartse beweging
- Gecontroleerde yaw
- Terug naar startgebied
- Veilige landing

---

## 30. Resultaat en volgende les

Je weet nu hoe een drone reageert op de controller. Je begrijpt wat roll, pitch, yaw, thrust, Hover mode, optical flow en ground effect betekenen.

In Les 2 vervang je de controller voor het eerst door Python. Je geeft de Crazyflie opdrachten om op te stijgen, te wachten, te bewegen en te landen.

[Les 2 - Your First Python Flight](../02%20Python%20Flight/README.md)
