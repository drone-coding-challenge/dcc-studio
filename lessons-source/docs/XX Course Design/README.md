# XX - Course Design

Dit document beschrijft de vaste ontwerpprincipes van de Drone Coding Challenge.

Het is bewust compacter dan het volledige ontwikkelplan. Open ontwerpvragen, hardwarekeuzes, ontwikkelstatus, technische experimenten en de roadmap blijven in het [Drone Coding Challenge Plan](../../instructor/Drone%20Coding%20Challenge%20Plan.md).

---

## 1. Doel van de cursus

De Drone Coding Challenge is een praktische cursus rondom de **Bitcraze Crazyflie 2.1 Brushless**. De cursus is bedoeld voor deelnemers met weinig of geen programmeerervaring. Deelnemers maken stap voor stap kennis met:

- drones
- Python
- sensoren
- robotica
- eenvoudige regeltechniek
- autonome systemen
- mapping
- later eventueel Edge AI

De drone is hierbij het fysieke middel waarmee abstracte programmeer- en roboticaconcepten direct zichtbaar worden.

> **Je programmeert iets en ziet direct in de echte wereld wat jouw code doet.**

De hoofdlijn is:

```text
bouwen
↓
programmeren
↓
meten
↓
begrijpen
↓
beslissen
↓
autonoom uitvoeren
```

---

## 2. Didactisch uitgangspunt

> **Eerst doen → dan begrijpen → dan verdiepen**

We beginnen niet met lange blokken theorie. Een nieuw programmeer-, wiskunde- of roboticaconcept wordt bij voorkeur eerst:

1. zichtbaar gemaakt
2. fysiek ervaren
3. gebruikt in een opdracht
4. daarna pas formeel benoemd

De theorie wordt dus zoveel mogelijk **just-in-time** aangeboden.

### Voorbeeld

Een deelnemer hoeft niet eerst vectorrekening te leren voordat `vx` en `vy` worden gebruikt. Eerst ziet de deelnemer wat er gebeurt:

```python
vx = 0.4
vy = 0.2
```

De drone beweegt schuin. Later kan bijvoorbeeld bij Crazy Pong worden getest:

```python
vy = -vy
```

De drone beweegt vervolgens in de tegengestelde zijwaartse richting. Pas daarna wordt formeel benoemd dat `vx` en `vy` samen een bewegingsvector vormen.

---

## 3. Leerervaring

Waar mogelijk gebruiken we deze volgorde:

> **zien → aanpassen → begrijpen → programmeren → testen op de echte drone**

Daarmee voorkomen we dat een abstract concept alleen uit tekst, formules of code bestaat. De echte Crazyflie blijft altijd het uiteindelijke experiment.

---

## 4. Interactieve visualisaties

Wanneer tekst en statische afbeeldingen niet voldoende zijn, kunnen kleine offline visualisaties of simulaties worden gebruikt. Bijvoorbeeld voor:

- snelheid
- `vx` en `vy`
- vectoren
- sensorvelden
- thresholds
- obstacle detection
- obstacle avoidance
- state machines
- mapping
- drift
- eenvoudige path planning

Interactieve onderdelen moeten:

- klein en overzichtelijk zijn
- direct bij een les horen
- offline werken
- geen externe accounts of cloudservices nodig hebben
- zo goed mogelijk aansluiten op het gedrag van de echte Crazyflie

Visualisaties zijn alleen nuttig wanneer ze begrip toevoegen.

---

## 5. Cursusleerlijn

**Doel na vier uur:** de student kan in eigen woorden uitleggen hoe een drone beweegt, hoe Python instructies uitvoert en hoe een robot met sensoren herhaaldelijk beslissingen neemt. De student kan kleine wijzigingen in code maken en het effect voorspellen. Mapping is kennismaking; zelfstandige algoritmeontwikkeling is geen basisvereiste.

Course Design is een overkoepelend ontwerpdocument, geen les. Build & Connect is een docenthandleiding voor voorbereiding, montage, diagnose en reparatie; het is geen onderdeel van de interactieve studentroute. De cursus start in Studio bij Les 1 - Fly!. Voor een reguliere vieruurssessie zijn de sets vooraf opgebouwd, voorzien van de juiste decks, gekoppeld en gecontroleerd. De cursist herkent onderdelen en voert zelf de noodzakelijke controles uit. Een volledige bouw- of reparatieworkshop is extra en niet inbegrepen in de vier uur.

Vanaf Les 2 volgt de student een begeleide programmeerles in Studio. Easy Mode gebruikt echte Python zonder zichtbare verbindingsboilerplate. Normal Mode is optionele verdieping; geen imports, classes of systeeminstallatie als verplichte voorkennis. Elke programmeerles heeft één Core Mission en één of twee optionele opdrachten. Deze zijn nooit een voorwaarde voor de volgende les. Een snelle cursist kan verder; een cursist die meer tijd nodig heeft krijgt hints en oefent de kern.

De leercyclus is: ontdek → voorspel → pas code aan → test → verklaar → verbeter. Een conceptvisualisatie is een klein zelfstandig hulpmiddel; de simulator voert uiteindelijk dezelfde studentcode uit als de hardware via een gecontroleerde SDK. Het wisselen van doel verandert de code niet. Simulatie is een veilige oefenoptie, geen bewijs van fysieke vluchtgereedheid. Echte vlucht vereist expliciete doelkeuze, toegewezen set en gecontroleerde veiligheidsbevestiging. Buzz kan helpen voorspellen, debuggen en reflecteren, maar voert nooit code uit of geeft een vlucht vrij. Vaste hints en de volledige Markdown werken zonder LLM of internet.

| Les | Core Mission | Nieuwe Python | Verdieping (optioneel) |
| --- | --- | --- | --- |
| 1 - Fly! | Studio leren kennen en gecontroleerd vliegen | Geen | Nauwkeurige beweging en oriëntatie |
| 2 - Your First Python Flight | Vierkant vliegen en veilig landen | Volgorde, functies, argumenten, variabelen, getallen, tekens | Cirkel; achtje met neus in vliegrichting |
| 3 - See Without a Camera | Objectrichting aflezen met stilstaande drone | `print()`, veranderende waarden, `None` herkennen | Afstanden vergelijken; meeste vrije ruimte |
| 4 - Don't Crash | Voor een obstakel stoppen | `if/else`, vergelijkingen, booleans, begrensde herhaling | Afstand houden; centreren in gang |
| 5 - Obstacle Avoidance: A → B | Eén obstakel ontwijken met begeleide logica | `elif`, voorwaarden combineren, functies hergebruiken | Links/rechts kiezen; twee obstakels in simulator |
| 6 - Explore the Unknown | Meetpunten verzamelen en eenvoudige kaart bekijken | Lijsten, append, x/y, logging lezen | Zoekpatronen vergelijken; terugkeer onderzoeken |
| Final | Crazy Pong of Autonomous Room Explorer | Combineren, zelfstandig aanpassen en testen | Uitbreidingen na een werkende kern |

## 6. Python-leerlijn en tijd

Python wordt just-in-time geïntroduceerd. Bij Les 2 gaat het om volgorde, functies aanroepen, parameters/argumenten en variabelen; bij Les 3 om waarden en uitvoer. Herhaling komt uiterlijk bij Les 4, omdat één meting geen doorlopend autonoom gedrag oplevert. Les 5 combineert bestaande bouwstenen; state machines worden visueel gelezen, niet zelfstandig geprogrammeerd als voorwaarde. Les 6 laat zien hoe een lijst van metingen een kaart kan opleveren. De kaart hoeft niet perfect te zijn. Een Python Survival Guide is optioneel naslagwerk.

| Onderdeel | Minuten | Resultaat |
| --- | ---: | --- |
| Introductie en uitgifte van vooraf gecontroleerde sets (geen les) | 10 | Eigen set herkennen en werkplek gereed |
| Les 1 - Fly! | 20 | Studio kennen, korte gecontroleerde vlucht |
| Les 2 - Your First Python Flight | 40 | Een eigen programma met bewegingen |
| Les 3 - See Without a Camera | 30 | Meetwaarden uitlezen en interpreteren |
| Les 4 - Don't Crash | 50 | Herhaald meten, beslissen en reageren |
| Pauze | 15 | Accu's en werkplekken controleren |
| Les 5 - Obstacle Avoidance: A → B | 35 | Begeleide doelgerichte ontwijking |
| Les 6 - Explore the Unknown | 25 | Data verzamelen en kaart begrijpen |
| Buffer en afsluiting | 15 | Reflectie en praktische afronding |
| **Totaal** | **240** | Begrip, geen expertvaardigheid |

Dit is een eerste tijdbudget, nog te toetsen met echte beginners. De 180 minuten voor Les 2–6 zijn inclusief lezen, voorspellen, simuleren, veilig fysiek testen en reflecteren. De eerste 10 minuten zijn voor introductie en uitgifte, niet voor montage of een extra Studio-les. Als de introductie en Les 1 vooraf plaatsvinden, komen hun 30 minuten beschikbaar als extra oefen- en herstelruimte. Verdieping is niet in dit kernbudget vereist. De aanvullende sessie van 240 minuten is afzonderlijk en bestaat uit één gekozen Final Challenge.

---

## 7. Hardwareopbouw

De standaard cursusconfiguratie bestaat uit:

- Crazyflie 2.1 Brushless
- prop guards
- Flow Deck V2
- Crazyradio 2.0
- 8BitDo Ultimate 2C Wired Controller via USB
- accu
- cursuscomputer: HP EliteBook 840 G8 - B-grade - Core i5-1145G7 / 8 GB RAM / 256 GB NVMe / webcam / 14.0" FHD Touch

Later kunnen extra modules worden toegevoegd wanneer deze nodig zijn voor een leerdoel, bijvoorbeeld:

- Multi-ranger Deck
- Buzzer Deck
- Color LED Deck
- Prototyping Deck
- Active Marker Deck
- AI Deck

Hardware wordt niet toegevoegd omdat het beschikbaar is, maar omdat het iets toevoegt aan de opdracht of het leerdoel.

---

## 8. Flow Deck vanaf de eerste vlucht

De eerste vlucht is niet bedoeld als training in moeilijke handmatige attitude- en/ of rate besturing. Daarom gebruiken we vanaf Les 1 de Flow Deck V2 en een ondersteunde hover modus. De deelnemer kan zich daardoor eerst richten op:

- richting
- positie
- hoogte
- orientatie
- veilig bewegen

In plaats van voortdurend de drone handmatig te moeten stabiliseren.

---

## 9. Opbouw van iedere les

Iedere les volgt zoveel mogelijk dezelfde structuur.

```text
MISSIE
↓
DOEL
↓
BENODIGDHEDEN
↓
SAFETY
↓
NIEUW CONCEPT
↓
VOORSPEL
↓
BOUW / PROGRAMMEER
↓
TEST
↓
CHECKPOINT
↓
OPDRACHT
↓
EXPERIMENTEER
↓
CHALLENGE
↓
RESULTAAT
```

De volledige auteursstructuur staat in de [Lesson Template](../../instructor/Lesson%20Template.md).

---

## 10. Opdracht en challenge

De basisopdracht bestaat uit begeleide stappen met kleine successen. De Core Mission heeft een concreet doel en observeerbare succescriteria. Laat een cursist eerst voorspellen en na een test verklaren wat er gebeurde. Een fout is aanleiding om te onderzoeken, niet om code automatisch te vervangen.

- **Core Mission:** noodzakelijke vaardigheid; geschikt voor beginners en het kernbudget.
- **Extra Challenge:** combineer bestaande concepten op een andere manier.
- **Advanced Challenge:** optionele uitbreiding met minder begeleiding. Geen toegangseis voor een volgende les.

Een opdracht mag volledig in de simulator worden geoefend. Leg het verschil tussen conceptvisualisatie, simulatie en echte hardware expliciet uit. Een docent bevestigt fysieke resultaten afzonderlijk.

## 11. Final Challenges

De verdiepingssessie van vier uur volgt na de basiscursus. Deelnemers kiezen één opdracht: [Crazy Pong](../07%20Final%20Challenges/Crazy%20Pong.md) of [Autonomous Room Explorer](../07%20Final%20Challenges/Autonomous%20Room%20Explorer.md). Ze gebruiken startcode en bekende bouwstenen om zelf een kleine toepassing te maken, testen eerst gesimuleerd en vergelijken daarna met een begeleide fysieke test.

Crazy Pong combineert beweging, vectoren, sensoren, spelregels en state machines. Room Explorer combineert exploratie, obstacle avoidance, data en mapping. De kern is een werkende, verklaarbare toepassing; extra functies zijn optioneel. De exacte fysieke opstelling en prestaties worden tijdens pilots gevalideerd.

---

## 12. Offline en stand-alone

De cursus werkt zonder internet, cloudservices, externe accounts of Saxion-wifi. De cursist opent de koffer, zet de laptop en drone aan, sluit de Crazyradio aan en werkt in DCC Studio. Het eigen cursusnetwerk is optioneel voor lokale docentfuncties en updates, niet voor de radioverbinding.

## 13. Reproduceerbare geïntegreerde cursusomgeving

Ubuntu 24.04 LTS, Python, cflib, DCC Studio, de educatieve Python SDK, cursusmateriaal en interactives worden als geteste release op de golden image geleverd. Crazyflie Client en VS Code zijn alleen ontwikkel- en onderhoudsgereedschap, niet nodig voor de normale cursus. Iedere set krijgt een uniek, vooraf geconfigureerd radio-adres en setnummer. De student hoeft geen adressen, firmware of systeeminstellingen te wijzigen.

DCC Studio biedt Mission Control, Python Studio (Easy / Normal), tutorials, sensoren en later mapping. De lokale coach gebruikt lescontext en vooraf geschreven hints; de Learning Engine bewaakt voortgang, tijd en herhaalde fouten. De coach helpt leren en begrijpen, schrijft geen code voor de cursist en bestuurt geen drone. De lescontext, vaste hints en reflectie staan naast de les in ontwerpmetadata. Zie de [integratiebrief](../../instructor/Interactive%20Lesson%20Integration.md). Alle opdrachten blijven uitvoerbaar wanneer de LLM niet beschikbaar is.

Zie [Product Vision](../../instructor/DCC%20Studio%20-%20Product%20Vision.md), [Architecture](../../instructor/DCC%20Studio%20-%20Architecture.md) en [Setup](../../setup/README.md).

## 14. Documentatieprincipes

Alle cursusdocumentatie wordt geschreven in standaard Markdown. De bestanden moeten bruikbaar zijn vanuit:

- VS Code
- GitHub
- een normale Markdown viewer
- DCC Studio (lokale Markdown-weergave en interactieve stappen)
- een toekomstige print/PDF-uitgave die zonder interactieve functies begrijpelijk blijft

### Media

Les-specifieke afbeeldingen en video's worden bij de betreffende les opgeslagen. Tijdens ontwikkeling gebruiken we placeholders zoals:

```text
[AFBEELDING TOEVOEGEN: beschrijving]
[VIDEO TOEVOEGEN: beschrijving]
```

Pas tijdens het schrijven en testen van de les worden de definitieve media toegevoegd.

Build & Connect en Course Design worden niet opgenomen in de studentenleslijst. Vanaf Les 1 is de interactieve tutorial in Studio het primaire lesformat. Een machineleesbaar stappenbestand verwijst naar stabiele Markdown-secties en beschrijft schermnotities, checkpoints, verwachte tijd, hints en activiteiten. GitHub is de inhoudelijke bron en naslag, niet de uiteindelijke schermindeling. De volledige uitleg en opdrachten blijven in Markdown; print toont statische illustraties, handmatige controles en reflectievragen. Interactieve stappen mogen geen verplichte kennis uitsluitend achter een AI-chat verbergen.

### Schrijfstijl

- studentgericht
- praktisch
- korte stukken theorie
- duidelijke stappen
- technisch correct
- begrippen introduceren wanneer ze nodig zijn
- geen em dash gebruiken

---

## 15. Ontwerpregels

Bij iedere nieuwe les controleren we deze uitgangspunten:

1. Snel resultaat
2. Fysieke feedback
3. Eerst gebruiken, daarna uitleggen
4. Kleine stappen
5. Werkende voorbeelden
6. Experimenteren
7. Visualiseren wanneer dit begrip toevoegt
8. Veiligheid standaard meenemen
9. Iedere les bouwt voort op eerdere lessen
10. Offline bruikbaar
11. Reproduceerbaar
12. De drone is het middel, niet het einddoel
13. Begeleiding stimuleert zelfstandig denken, zonder automatische oplossingen
14. Veiligheidsbeslissingen zijn deterministisch en onafhankelijk van AI
15. Meetbare leeractiviteiten worden waar mogelijk automatisch voltooid op basis van betrouwbare software-, code-, simulatie- of sensordata; fysieke veiligheid vraagt menselijke bevestiging
16. Een verplichte oefening ontgrendelt de volgende stap pas na aantoonbare uitvoering; uitlegpagina's blijven vrij doorloopbaar. Herkansing, expliciet overslaan zonder onterechte completion en handmatige fallback zijn mogelijk volgens het [integratieontwerp](../../instructor/Interactive%20Lesson%20Integration.md#7-auto-completion-als-standaard-leerervaring-4-december-2026)
17. Beoordeel uitkomst en betekenis van code, niet uitsluitend aanwezigheid van een codefragment. Accepteer gelijkwaardige oplossingen; Buzz helpt maar beslist niet over voortgang

> **Het doel is programmeren, sensing en autonomie tastbaar maken.**

---

## 16. Ontwikkelstrategie

Nieuwe lessen worden niet alleen achter een bureau geschreven. De ontwikkelcyclus is:

```text
technisch experiment
↓
werkende proof-of-concept
↓
les schrijven
↓
testen op echte hardware
↓
vereenvoudigen en verbeteren
↓
testen door tweede persoon
↓
pilot met doelgroep
↓
COURSE READY
```

Daarom bevat iedere les bovenaan een apart ontwikkelblok met:

- ontwikkelstatus
- open punten
- validatie
- testlog
- belangrijke besluiten
- criteria voor COURSE READY

---

## 17. Edge AI als tweede leerlijn

Edge AI is geen vereiste voor de eerste versie van de cursus. De basis blijft:

```text
sensor
↓
informatie
↓
beslissing
↓
actie
```

Een latere AI-leerlijn kan hierop voortbouwen:

```text
camera
↓
beeld
↓
neural network
↓
inference
↓
beslissing
↓
actie
```

Daardoor kan de basiscursus eerst volledig zelfstandig en robuust worden ontwikkeld voordat AI wordt toegevoegd.

---

## 18. Definitie van een geslaagde eerste cursusversie

De eerste cursusversie is geslaagd wanneer:

- [ ] deelnemers zonder programmeerervaring kunnen starten
- [ ] de cursus volledig offline gegeven kan worden
- [ ] iedere cursuswerkplek reproduceerbaar is
- [ ] een andere docent de cursus zelfstandig kan geven
- [ ] deelnemers eenvoudige Python-code kunnen aanpassen
- [ ] deelnemers sensordata kunnen uitlezen en gebruiken
- [ ] de drone zelfstandig op zijn omgeving kan reageren
- [ ] minimaal één grotere autonome eindchallenge betrouwbaar uitvoerbaar is
- [ ] cursusmateriaal en code via Git versieerbaar zijn
- [ ] DCC Studio, offline handleiding, reset en settoewijzing zijn gevalideerd
- [ ] Meetbare kernactiviteiten herkennen uitvoering automatisch met duidelijke feedback; onjuiste, ontbrekende en oude data leiden niet tot onterechte completion
- [ ] Easy en Normal Mode behouden geschreven code; de cursist kan zelf programmeren
- [ ] begeleiding werkt ook zonder LLM; AI-coach is afzonderlijk gevalideerd voordat deze wordt ingeschakeld
- [ ] Edge AI later kan worden toegevoegd zonder de basis opnieuw te ontwerpen

---

## Meer detail

Voor technische keuzes, roadmap, open ontwerpvragen en ontwikkelwerk:

- [Drone Coding Challenge Plan](../../instructor/Drone%20Coding%20Challenge%20Plan.md)
- [Lesson Template](../../instructor/Lesson%20Template.md)
