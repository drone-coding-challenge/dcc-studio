# Les 2 - Your First Python Flight

> **Missie:** laat jouw eigen Python-programma de Crazyflie opstijgen, bewegen en veilig landen.
>
> **Kern:** circa 40 minuten. De verdiepingsopdrachten zijn optioneel.

# Lesontwikkeling - alleen voor docent/ontwikkelaar

## Ontwikkelstatus

**Status:** DRAFT / TODO  
**Laatste update:** 2026-12-08  
**Laatste hardwaretest:** nog niet uitgevoerd  
**Getest door:** -

Vanaf Les 2 volgt de student een interactieve Python-tutorial in DCC Studio. De onderstaande tekst is de inhoudelijke bron en naslag, niet de uiteindelijke schermindeling. [steps.json](steps.json) bevat per scherm UI-notities, beoogde voltooiingscriteria, hints en quizdata. De [technische tutorialuitwerking](../../instructor/Lesson%202%20Tutorial%20Design.md) specificeert de beoogde werking van de editor, runner, simulator, visualisaties en beoordelingslogica.

## Bronnen en technische basis

- [Les 1 - Fly!](../01%20Fly/README.md) en [Lesson 1 Tutorial Design](../../instructor/Lesson%201%20Tutorial%20Design.md)
- [Interactive Lesson Integration](../../instructor/Interactive%20Lesson%20Integration.md)
- [Bitcraze - Motion Commander](https://www.bitcraze.io/documentation/repository/crazyflie-lib-python/master/api/cflib/positioning/motion_commander/)
- DCC Studio main `d188dbaac9be06355a9a16608bc076667687e439`: huidige voorbeeldscripts gebruiken cflib; `scripts/02_hover_5_seconden.py` stopt in simulatiemodus via `cf_script.stop_if_sim()`. Geen bewijs van beschikbare Easy Mode-pariteit in deze baseline.

## Nog te doen / toevoegen

- [ ] Easy Mode SDK, eenheden, referentiekaders, blokkering en veilig beëindigen valideren.
- [ ] Dezelfde studentcode op simulator en hardware testen; expliciete targetselectie en afzonderlijke preflight.
- [ ] Editor, echte diagnostics, actieve instructie, console en codeversie-bewijs integreren.
- [ ] Bestaande flow-, vector- en yawvisualisaties koppelen; traject, afstand/snelheid/tijd en optionele cirkelvisualisatie uitwerken.
- [ ] Automatische code- en gedragscriteria per scherm testen, inclusief gelijkwaardige oplossingen, ontbrekende data en foutgevallen.
- [ ] Fysieke vluchtlimieten, geschikte mat, hoogte, snelheid, afstand, yaw en veilige stop/landing onder toezicht valideren.
- [ ] Offline werking, vaste hints, skip/hervatten/reset en Buzz-context testen.
- [ ] Timing met echte beginners, tweede docent, printproef en pilotfeedback verwerken.

## Validatie

| Onderdeel | Status | Getest op / met | Opmerking |
| --- | --- | --- | --- |
| Eerste drie instructies | Open | | Ontwerpcode |
| Editor en foutdiagnostiek | Open | | Motorloze oefening |
| Variabelen en console | Open | | Gewone Python |
| Simulator/hardware-pariteit | Open | | SDK nog te valideren |
| Richtingen en eenheden | Open | | Body-frame |
| Vectoren en yaw | Open | | Visualisatie en echte gedragstest |
| Core Mission - Fly a Square | Open | | Sim/hardware apart |
| Auto-completion en herkansing | Open | | Gedrag, niet tekstmatch |
| Safety en fysieke vlucht | Open | | Onafhankelijke host |
| Tweede persoon en doelgroep | Open | | 40 minuten streefbudget |

Testlog: nog geen testresultaten. De inhoud is geschreven, maar geen bewijs van werkende software of veilige vlucht. Pas na succesvolle hardware-, software- en doelgroepvalidatie naar COURSE READY.

## Metadata

```yaml
title: "Les 2 - Your First Python Flight"
lesson: 2
status: draft
duration: "40 min kern (streefbudget; pilot nodig)"
```

# Studentles

> **Gebruik:** DCC Studio toont de onderstaande inhoud per interactief scherm. De Markdown is de bron en het naslagwerk. De vluchtvoorbeelden gebruiken de geplande Easy Mode-functies uit de integratiebrief; ze zijn pas uitvoerbaar wanneer de docent een gevalideerde SDK en runner beschikbaar heeft gesteld. Gewone Python-oefeningen met print en variabelen hebben geen drone nodig. De voorbeelden met afstand, snelheid en tijd zijn didactische waarden, geen goedgekeurde fysieke vluchtlimieten. Veiligheidscontroles gelden bij iedere echte vlucht.

## 1. Doel van deze les

Welkom! In Les 1 bestuurde je zelf de Crazyflie. Nu gaat jouw code dat doen.

Na deze les kun je:
- eenvoudige Python-instructies lezen, schrijven en aanpassen;
- de drone met code laten opstijgen, wachten, bewegen, draaien en landen;
- voorspellen wat je programma doet en een kleine vliegroute testen.

---

## 2. Wat ga je maken?

Je maakt eerst een programma van drie regels. Daarna leer je de bewegingen die je al met de controller hebt geoefend, één voor één in Python te programmeren. Uiteindelijk vliegt je Crazyflie een vierkant dat je zelf hebt geprogrammeerd.

Je probeert nieuwe code eerst in de simulator. Wanneer de docent de fysieke vlucht vrijgeeft, kun je dezelfde code op je eigen drone uitvoeren.

---

## 3. Benodigdheden

- Jouw genummerde Bitcraze Crazyflie 2.1 Brushless met prop guards, accu en Flow deck v2.
- Crazyradio 2.0, cursuslaptop met DCC Studio en gevalideerde cursusrelease.
- Een gecontroleerde speelmat en vrijgegeven vlieggebied, als je fysiek vliegt.

Je hoeft geen Python te kennen. Je hoeft geen libraries te installeren. De controller uit Les 1 blijft beschikbaar volgens de geteste noodprocedure, maar je schrijft de vluchtinstructies zelf.

---

## 4. Safety check

Een programma kan de drone laten bewegen terwijl je niet aan de sticks zit. Daarom controleer je de drone en de ruimte opnieuw vóór echte vlucht. Kijk tijdens een vlucht naar de drone, niet alleen naar het scherm.

Voor elke echte uitvoering gelden de afzonderlijke veiligheidscontroles van Studio. Een geslaagde simulatie is geen vluchttoestemming.

- [ ] Propellers, prop guards, Flow deck v2 en accu zijn gecontroleerd.
- [ ] Ik gebruik uitsluitend mijn eigen toegewezen drone en het vrijgegeven vlieggebied.
- [ ] De mat ligt vlak, er is voldoende licht en de zone is vrij.
- [ ] Ik ken de normale landing en de onafhankelijke noodstop uit Les 1.

---

## 5. Simulator of echte drone?

In Studio kies je waar je jouw programma wilt uitvoeren.

- **Simulator:** je oefent met een virtuele Crazyflie. Je kunt het pad bekijken en opnieuw proberen.
- **Echte drone:** jouw programma bestuurt je eigen Crazyflie. Hiervoor moet de drone verbonden en vliegklaar zijn en moet de docent toestemming geven.

Je programma blijft hetzelfde. Een simulatie kan afwijken van de werkelijkheid, bijvoorbeeld door drift, vertraging of de vloer. Kies nu Simulator.

---

## 6. Maak kennis met Python Studio

Python Studio is de plek waar je code schrijft en uitvoert.

- In de editor staat jouw programma.
- Met Run start je het programma bewust.
- In de console zie je berichten en foutmeldingen.
- In de simulator zie je de virtuele drone en het afgelegde pad.

We beginnen in Easy Mode. Studio regelt de verbinding en voorbereiding achter de schermen; jij schrijft echte Python. Normal Mode laat later ook de extra initialisatie en imports zien. Je hoeft die nu niet te begrijpen.

---

## 7. Nieuwe Python- en roboticaconcepten

Vandaag maak je kennis met:

- program flow: de volgorde van instructies;
- functies en argumenten: een opdracht en de waarde die je meegeeft;
- variabelen: een waarde met een naam;
- afstand, snelheid en tijd;
- snelheidscomponenten vx en vy: beweging combineren;
- yaw en referentiekaders: draaien en daarna de juiste richting kiezen.

We leggen ieder begrip uit wanneer je het nodig hebt.

---

## 8. Drie regels, één vlucht

Bekijk je eerste programma:

```python
take_off()
wait(3)
land()
```

Python voert deze instructies in volgorde uit. Eerst stijgt de drone op naar de ingestelde oefenhoogte. Daarna wacht hij drie seconden terwijl hij probeert te hoveren. Als laatste landt hij.

```text
START → OPSTIJGEN → WACHTEN → LANDEN → KLAAR
```

Dit noemen we program flow. Gebruik de [flowvisualisatie](../../interactives/lesson-lab.html#flow) en klik de instructies één voor één door. De horizontale as in het diagram is tijd, geen afstand.

---

## 9. Voer je eerste programma uit

Open het voorbeeld met de drie regels in de editor. Controleer of Simulator als uitvoerdoel is geselecteerd en klik op Run.

Kijk naar de virtuele drone. Je ziet hem opstijgen, wachten en landen. In de console zie je wanneer het programma klaar is. Vergelijk wat je zag met de volgorde die je voorspelde.

- Programma bewust gestart
- Virtuele drone opgestegen
- Ongeveer drie seconden gewacht
- Gecontroleerd geland en programma beëindigd

---

## 10. Functies en argumenten

Een functie is een stukje gedrag met een naam. Met `take_off()` vraag je de drone om op te stijgen. De haakjes horen bij de functieaanroep.

Sommige functies hebben informatie nodig. Bij `wait(3)` geef je het getal 3 mee. Die meegegeven waarde heet een argument. De functie bepaalt welke informatie (parameters) zij verwacht, bijvoorbeeld een duur in seconden.

`wait(3)` en `wait(5)` roepen dezelfde functie aan, maar met een andere duur.

---

## 11. Verander de wachttijd

Je drone wacht nu drie seconden. Pas het programma aan zodat hij vijf seconden blijft hoveren.

1. Verander de waarde bij de wachtinstructie.
2. Voorspel wat er verandert.
3. Klik op Run in de simulator en controleer het resultaat.

De drone hoeft niet hoger te vliegen. Alleen de tijd tussen opstijgen en landen verandert.

- Wachttijd aangepast
- Aangepaste code uitgevoerd
- Vijf seconden hoveren
- Gecontroleerd einde

---

## 12. Geef een waarde een naam

Soms wil je een waarde op één plek kunnen aanpassen. Daarvoor gebruiken we een variabele.

```python
flight_time = 3

take_off()
wait(flight_time)
land()
```

Met `=` geef je de naam flight_time een waarde. Wanneer Python bij wait komt, gebruikt het de waarde van die variabele. De naam bevat geen spaties; een underscore mag wel.

Verander alleen de eerste regel zodat de drone vier seconden wacht. Test het in de simulator. Een commentaarregel begint met `#`; Python voert de tekst daarachter niet uit.

- Variabele met nieuwe waarde gebruikt
- Wachtinstructie gebruikt die waarde
- Aangepaste vlucht getest

---

## 13. Bekijk een waarde in de console

Je kunt Python ook gebruiken zonder dat er iets vliegt. Met print laat je een waarde in de console zien.

```python
flight_time = 4
print(flight_time)
```

Dit is gewone Python, zonder dronecommando's. Voer de code uit en verander daarna de waarde naar 6. Bekijk wat er in de console verschijnt. In Les 3 gebruiken we print om sensorwaarden zichtbaar te maken.

---

## 14. Een fout maken hoort erbij

Python moet kunnen begrijpen wat je schrijft. Bekijk deze kleine fout in een oefening zonder drone:

```python
print(4
```

Er ontbreekt een sluithaakje. Studio wijst je naar de regel waar Python een probleem vindt. Voeg het haakje toe en voer de code opnieuw uit.

Een foutmelding helpt je zoeken. Lees de melding, controleer de regel en probeer opnieuw. Bij echte vlucht handel je een fout altijd af volgens de veilige stopprocedure.

---

## 15. Je eerste echte Python-vlucht

Je hebt nu gezien hoe een kort programma in de simulator werkt. Als je docent de echte vlucht vrijgeeft, probeer je het eenvoudige opstijgen, wachten en landen met je eigen Crazyflie. Gebruik een eerder getest kort programma, niet de oefening met de syntaxfout.

Controleer je drone, vloer, accu en noodstop. Kies bewust Echte drone, bevestig de preflight en start zelf. Kijk tijdens de vlucht naar de drone. Wanneer hij geland is en de motoren uit zijn, vergelijk je het resultaat met de simulator.

Heb je geen drone of is de vlucht niet vrijgegeven? Volg de afzonderlijke sim-only route en noteer dat je nog niet fysiek hebt gevlogen.

---

## 16. Vooruit vliegen

In Les 1 duwde je een stick naar voren om te bewegen. Nu geef je een afstand mee aan een functie.

```python
take_off()
forward(0.5)
land()
```

In deze interface betekent forward(0.5): beweeg een halve meter vooruit in de richting van de neus. De functie gebruikt een vooraf ingestelde veilige snelheid. Afstanden zijn in meter; een decimaal schrijf je met een punt.

Bekijk het bovenaanzicht, voorspel het eindpunt en test in de simulator. Pas de afstand daarna aan naar 0,3 meter.

---

## 17. Achteruit vliegen

Met `backward(afstand)` beweeg je achteruit zonder te draaien. De neus wijst nog dezelfde kant op.

Voeg na de voorwaartse beweging een even grote achterwaartse beweging toe. Laat de drone daarna landen. Voorspel waar hij eindigt en test het programma.

---

## 18. Links en rechts vliegen

Met `left(afstand)` en `right(afstand)` schuif je zijwaarts. De drone draait daarbij niet om zijn verticale as. Links en rechts zijn altijd gezien vanuit de neus van de drone.

Maak een korte route met links en rechts. Gebruik twee gelijke afstanden en laat de drone weer landen. Bekijk het bovenaanzicht: de neus blijft dezelfde kant op wijzen.

---

## 19. Combineer de vier richtingen

Je kent nu vier functies om de drone te verplaatsen. Maak een korte route waarin je minimaal één voorwaartse en één zijwaartse beweging gebruikt. Kies de volgorde zelf. Begin met opstijgen en eindig met landen.

Kijk of jouw voorspelde eindpunt overeenkomt met de simulator.

- Opstijgen
- Voorwaartse beweging
- Zijwaartse beweging
- Landen

---

## 20. Afstand, snelheid en tijd

Afstand vertelt hoe ver je gaat, snelheid hoe snel je beweegt en tijd hoelang.

Bij constante snelheid is de afgelegde afstand ongeveer snelheid × tijd. Bijvoorbeeld: 0,2 m/s gedurende twee seconden is ongeveer 0,4 meter. In de echte wereld moet de drone versnellen en afremmen, waardoor de afstand kan afwijken.

Bij forward geef je een afstand op. Straks geef je bij move juist snelheden en een tijd op.

**Vraag 1: Een virtuele drone beweegt constant 0,2 m/s gedurende 2 seconden. Hoe ver komt hij ongeveer?**

- 0,1 m
- 0,4 m
- 2,2 m

---

## 21. Twee snelheden: vx en vy

Net als bij een joystick kun je tegelijk vooruit en opzij sturen. We gebruiken daarvoor twee snelheidscomponenten.

| Component | Positief | Negatief |
| --- | --- | --- |
| vx | Vooruit | Achteruit |
| vy | Links | Rechts |

Een waarde van nul betekent geen gevraagde snelheid langs die as. De snelheden zijn in m/s. De pijl die de twee componenten samen vormen heet een vector: hij heeft een richting en een grootte.

Open de [vectorvisualisatie](../../interactives/lesson-lab.html#vectors). Zet eerst één slider op nul. Maak daarna beide waarden niet nul en keer het teken van één component om. Kijk naar de resulterende pijl.

---

## 22. Schuin vliegen met Python

Met move geef je twee snelheden en een duur mee.

```python
vx = 0.2
vy = 0.2

take_off()
move(vx, vy, 1)
land()
```

De drie argumenten zijn de voorwaartse snelheid, de zijwaartse snelheid en de tijd in seconden. Beide snelheden werken tegelijk. De drone vliegt dus schuin, zonder dat je eerst vooruit en daarna opzij hoeft te vliegen.

Test het voorbeeld in de simulator. Verander daarna vy zodat de drone schuin vooruit naar rechts beweegt. Vergelijk de twee paden.

- Beide snelheidscomponenten actief
- Schuine beweging waargenomen
- Teken gewijzigd, schuine richting omgekeerd
- Gecontroleerd einde

---

## 23. Draaien met yaw

Yaw verandert de richting van de neus. Een draai van 90 graden is een kwartslag. Een draai van 360 graden is een volledige omwenteling.

```python
take_off()
turn_left(90)
land()
```

Met turn_left draai je linksom; turn_right draait rechtsom. De functie krijgt een relatieve hoek in graden mee. Tijdens draaien probeert de drone ongeveer op dezelfde plek te blijven.

Gebruik de [yaw-visualisatie](../../interactives/lesson-lab.html#yaw) en test een kwartslag in de simulator.

---

## 24. Vooruit na een draai

De richtingen van de drone draaien met zijn neus mee. De richting van de ruimte blijft hetzelfde. Dat noemen we het verschil tussen het droneframe (body-frame) en het wereldframe.

```python
take_off()
turn_left(90)
forward(0.3)
land()
```

Voorspel eerst waar de drone na deze vlucht eindigt. Test in de simulator en kijk naar het pad. Verander de draai naar rechts en vergelijk het eindpunt. De drone vliegt in beide gevallen vooruit, maar niet naar hetzelfde punt in de ruimte.

---

## 25. Miniquiz - Begrijp je de bewegingen?

Voorspel wat de code doet voordat je aan de eindopdracht begint. Kies per vraag één antwoord. Bij een fout krijg je uitleg en mag je opnieuw proberen.

**Vraag 1: Welke regel wordt als eerste uitgevoerd bij take_off(), wait(3), land()?**

- land()
- take_off()
- wait(3)

**Vraag 2: flight_time = 5. Wat betekent wait(flight_time)?**

- Vijf seconden wachten.
- Vijf meter vliegen.
- Vijf graden draaien.

**Vraag 3: Wat betekent vx = 0.2 en vy = -0.2 in onze droneconventie?**

- Schuin vooruit naar links.
- Recht naar achteren.
- Schuin vooruit naar rechts.

**Vraag 4: Na een draai van 90 graden naar links geef je forward. Welke kant gaat de drone op?**

- De richting waarin zijn neus nu wijst.
- Altijd de oorspronkelijke wereldrichting.
- Hij blijft stil en draait nogmaals.

---

## 26. Core Mission - Fly a Square

Tijd om alles samen te brengen! Programmeer een klein vierkant waarbij je drone opstijgt, vier rechte zijden vliegt en weer ongeveer bij zijn startpunt landt. Houd voor de basis de neus in dezelfde richting.

```text
       ┌─────────┐
       │         │
       │         │
START  └─────────┘
```

Gebruik vier even lange zijden. In de simulator kun je bijvoorbeeld 0,3 meter per zijde kiezen. Je mag een variabele voor de zijdelengte gebruiken. Kies zelf een geldige volgorde van de bewegingen. Studio laat zien welke onderdelen al zijn gelukt.

Begin met een leeg oefenprogramma of het aangeboden raamwerk met alleen opstijgen en landen. Vul de route zelf in. Test in de simulator, bekijk het pad en verbeter zo nodig. Wanneer de docent de fysieke uitvoering vrijgeeft, mag je dezelfde geteste route met je eigen Crazyflie proberen. Een exact eindpunt is op echte hardware niet vereist.

Vertel waarom de vier bewegingen samen een vierkant vormen en waarom de echte drone misschien iets afwijkt.

- Gecontroleerd opstijgen
- Vier opeenvolgende rechte zijden
- Aangrenzende zijden ongeveer haaks en even lang
- Ongeveer terug bij startpunt
- Oriëntatie blijft ongeveer gelijk
- Gecontroleerd landen en programma klaar

---

## 27. Experimenteer (optioneel)

Wil je nog iets proberen? Verander de duur van een diagonale beweging, of pas de zijdelengte van je vierkant aan. Voorspel het verschil en vergelijk beide simulatorruns. Probeer eventueel twee verschillende routes die hetzelfde eindpunt hebben.

- Eén parameter doelbewust veranderd
- Voorspelling en uitkomst vergeleken

---

## 28. Extra Challenge - Fly a Circle (optioneel)

Kun je een cirkel vliegen terwijl de neus steeds in de vliegrichting wijst? Combineer een voorwaartse snelheid met een draaisnelheid. De drone schuift niet zijwaarts: hij beweegt vooruit en draait tegelijkertijd.

Gebruik de voorbereide cirkelvisualisatie of de vrijgegeven combinatiebeweging in de simulator. Speel met de verhouding tussen voorwaartse snelheid en draaisnelheid. Wat verandert er aan de straal? Je hoeft geen formule te onthouden.

- Voorwaartse en draaiende beweging gecombineerd
- Cirkelvormige route onderzocht
- Invloed van snelheid of draaiing verklaard

---

## 29. Advanced Challenge - Fly a Figure Eight (optioneel)

Kun je een achtje maken met twee aaneengesloten cirkels? De drone vliegt steeds vooruit en draait tegelijkertijd. Bij de overgang naar de tweede cirkel verander je de draairichting, niet de voorwaartse bewegingsrichting.

Teken de kruising en voorspel de eindrichting. Gebruik de vrijgegeven simulatorfunctie of de conceptvisualisatie. Probeer het pad te verbeteren zonder de zijwaartse snelheid te gebruiken.

- Twee lussen met tegengestelde draaiing
- Herkenbare kruising
- Neus volgt vliegrichting
- Gecontroleerd einde in simulator indien beschikbaar

---

## 30. Resultaat en volgende les

Je hebt nu voor het eerst met Python een drone bestuurd. Je weet hoe instructies na elkaar worden uitgevoerd, hoe je een waarde verandert en hoe je bewegingen combineert.

Je programma weet alleen nog niet of er een obstakel in de weg staat. In [Les 3 - See Without a Camera](../03%20Sensors/README.md) leert jouw drone zijn omgeving waarnemen met sensoren.
