# Build & Connect - hardwarehandleiding voor docenten

> **Doel:** bereid de cursussets voor en gebruik deze handleiding bij montage, verbinding, diagnose en reparatie.
>
> **Plaats in de cursus:** document 00, geen studentles en voorlopig geen interactieve tutorial in Studio. Studenten ontvangen een vooraf opgebouwde, gecontroleerde set en beginnen bij [Les 1 - Fly!](../01%20Fly/README.md). De bestaande stapsgewijze inhoud en illustraties blijven behouden als naslag en basis voor de toekomstige Hardware & Troubleshooting Guide. De docent beheert hardware, firmware, settoewijzing en reparaties.

---

# Ontwikkeling - alleen voor docent/ontwikkelaar

## Ontwikkelstatus

**Status:** PROTOTYPE  
**Laatste update:** 2026-11-27  
**Laatste hardwaretest:** nog niet uitgevoerd  
**Getest door:** -

## Bronnen voor validatie

- [Bitcraze - Getting started with the Crazyflie 2.1 Brushless](https://www.bitcraze.io/documentation/tutorials/getting-started-with-crazyflie-brushless/)
- [Bitcraze - Getting started with the Flow deck](https://www.bitcraze.io/documentation/tutorials/getting-started-with-flow-deck/)
- [Bitcraze - Expansion decks](https://www.bitcraze.io/documentation/system/platform/cf2-expansiondecks/)
- [Bitcraze - cfclient user guide](https://www.bitcraze.io/documentation/repository/crazyflie-clients-python/master/userguides/userguide_client/)

## Nog te doen / toevoegen

- [ ] volledige hardwarehandleiding zelf doorlopen vanaf een losse Crazyflie 2.1 Brushless-set
- [ ] montagevolgorde exact valideren op onze cursusset
- [ ] motorbevestiging met 3 zwarte schroeven per motor controleren
- [ ] motorconnector en 180 graden kabeltwist controleren
- [ ] CW/CCW-markeringen op onze propellers controleren
- [ ] prop guard montage controleren
- [ ] foam battery pad en pinmontage controleren
- [ ] exacte Flow Deck V2 stack met batterijhouder fysiek valideren
- [ ] Flow Deck orientatie en automatische deck-detectie controleren
- [ ] Crazyradio 2.0 op cursuscomputer testen
- [ ] Mission Control in DCC Studio starten en verbinding testen
- [ ] firmwareversie van cursusset vastleggen
- [ ] controleren dat Flow Deck werkt met gekozen firmware en Studio-release
- [ ] bepalen welke telemetry we standaard laten zien
- [ ] vast setregister, unieke radio-adressen en fysieke labeling provisionen en testen
- [ ] Voorbereidings- en diagnosechecks voor docenten uitwerken; geen studenttutorial importeren
- [ ] laadprocedure voor cursusaccu's vastleggen
- [ ] software setup/recovery-link toevoegen
- [ ] voorbereiding en diagnose door docent testen
- [ ] troubleshooting aanvullen vanuit echte tests
- [ ] les door tweede persoon laten uitvoeren
- [ ] pilotfeedback verwerken
- [ ] ontbrekende afbeeldingen toevoegen

## Validatie

| Onderdeel | Status | Getest op / met | Opmerking |
|---|---|---|---|
| Inhoud verpakking | ⬜ |  |  |
| Motoren monteren | ⬜ |  |  |
| Propellers monteren | ⬜ |  |  |
| Prop guards monteren | ⬜ |  |  |
| Foam pad / pins / batterijhouder | ⬜ |  |  |
| Flow Deck V2 montage | ⬜ |  |  |
| Startup en calibratie | ⬜ |  |  |
| LED-statussen | ⬜ |  |  |
| Crazyradio 2.0 | ⬜ |  |  |
| DCC Studio / Mission Control | ⬜ |  |  |
| Setdetectie en verbinding | ⬜ |  |  |
| Telemetry | ⬜ |  |  |
| Firmwarecontrole | ⬜ |  |  |
| Offline gebruik | ⬜ |  |  |
| Schone cursuscomputer / golden setup | ⬜ |  |  |
| Test door tweede persoon | ⬜ |  |  |
| Pilot met doelgroep | ⬜ |  |  |

## Testlog

| Datum | Wat is getest? | Hardware/software | Resultaat | Actie / vervolg |
|---|---|---|---|---|
| YYYY-MM-DD | ... | ... | ⬜ / 🟡 / ✅ / ❌ | ... |

## Open punten / bekende problemen

- Cursuscomputer en Ubuntu 24.04 LTS zijn gekozen; golden image en Studio-integratie nog niet gevalideerd.
- Exacte pin-stack voor Brushless + battery holder + Flow Deck V2 moet op onze set worden gevalideerd.
- Definitieve laadprocedure moet nog worden gekozen.
- Radio-adressen en fysieke labeling voor meerdere cursussets moeten nog worden vastgelegd.
- Exacte firmwareversie voor de cursus moet nog worden vastgezet.

## Besluiten tijdens ontwikkeling

- **2026-10-28 - Geen vlucht tijdens hardwarevoorbereiding**
  - De hardwarevoorbereiding eindigt bij een werkende hardware-opbouw, radioverbinding en live telemetry.
- **2026-10-28 - Prop guards zijn standaard**
  - Bitcraze adviseert guards waar mogelijk. Voor beginners gebruiken we ze standaard.
- **2026-10-28 - Firmware wordt vooraf beheerd**
  - Studenten hoeven in de basisles niet zelf firmware te flashen. De cursussets worden vooraf op een bekende en geteste firmwareversie gezet.
- **2026-10-28 - Flow Deck vanaf de eerste vlucht**
  - De Flow Deck V2 wordt bij de hardwarevoorbereiding gemonteerd en vanaf Les 1 gebruikt voor Hover mode.
- **2026-11-19 - Technische uitleg mag meer context geven**
  - Korte uitleg blijft het uitgangspunt, maar niet ten koste van begrip. Belangrijke concepten krijgen waar nuttig ook het waarom, herkenningspunten en het gevolg van een fout of verkeerde keuze.

## Klaar voor cursusgebruik wanneer

- [ ] alle verplichte assemblagestappen op echte hardware zijn gevalideerd
- [ ] Flow Deck V2 correct wordt gedetecteerd
- [ ] Crazyradio en Mission Control vanaf een schone cursuscomputer werken
- [ ] firmwareprocedure en cursusversie zijn vastgelegd
- [ ] telemetry-stappen reproduceerbaar zijn
- [ ] safety-instructies zijn gecontroleerd
- [ ] benodigde bestanden lokaal/offline beschikbaar zijn
- [ ] bekende veelvoorkomende problemen zijn vastgelegd
- [ ] minimaal één andere persoon de instructies succesvol heeft gevolgd
- [ ] ontwikkelstatus op **COURSE READY** staat

---

## Metadata

```yaml
---
title: "Build & Connect - hardwarehandleiding voor docenten"
document_type: instructor_reference
studio_lesson: false
status: prototype
duration: "TBD"
---
```

# Technische handleiding en naslag

## 1. Doel van deze handleiding

Na het doorlopen van deze handleiding kun je:

- de belangrijkste onderdelen van de Crazyflie 2.1 Brushless herkennen
- de drone correct opbouwen en veilig inschakelen
- via Crazyradio verbinding maken en live informatie van de drone bekijken

---

## 2. Wat ga je maken?

Aan het einde van de voorbereiding heb je een complete en verbonden Crazyflie-set.

![Doelen van de hardwarehandleiding](assets/images/learning-goals-01.png)

Tijdens deze hardwarevoorbereiding vlieg je niet. Eerst zorgen we dat de hardware, radioverbinding en software correct werken. De standaard cursus set bestaat uit een cursuscomputer, een Crazyflie 2.1 Brushless, een Flow Deck, een Crazyradio 2.0 en een accu.

![Complete cursusset met Crazyflie, Flow Deck, Crazyradio, accu en cursuscomputer](assets/images/drone-coding-challenge-course-kit.png)

---

## 3. Benodigdheden

### Hardware

De docent bereidt de sets vooraf voor. Een losse Crazyflie 2.1 Brushless-set bestaat uit:

- Crazyflie 2.1 Brushless control board
- 350 mAh LiPo-accu
- 4 brushless motoren
- CW- en CCW-propellers
- prop guards
- korte zwarte motorschroeven
- foam battery pad
- expansion pins
- battery holder deck
- Micro-USB-kabel
- schroevendraaier
- propeller tool

Voor de cursus voegen we hier extra aan toe:

- Flow Deck V2
- Crazyradio 2.0
- Cursuscomputer
- Controller
- koffer waar alles netjes in zit
  
Naast bovenstaande onderdelen zitten er ook onderdelen in de koffer voor de volgende lessen. Alles in de koffer heeft zijn eigen plekje, haal je ergens iets uit probeer het dan ook terug te doen op dezelfde plek en op de zelfde manier als dat je het eruit hebt gehaald. Ben je dit vergeten? Dan kun je even naar de onderstaande afbeelding kijken.


[FOTO TOEVOEGEN: alle onderdelen overzichtelijk in de koffer]

### Software

Vooraf aanwezig op de cursuscomputer:

- Linux
- DCC Studio met Mission Control
- Crazyradio USB-toegang
- gekozen cursusfirmware en Studio-release

> [Setup en recovery (docent/ontwikkelaar)](../../setup/README.md)

### Uit eerdere lessen

Dit is naslag voor de docent vóór de eerste studentles; het is geen vereiste dat studenten de montage zelf doorlopen.

---

## 4. Safety check

Drones en onderdelen van drones, zoals propellers en LiPo-accu's, kunnen gevaarlijk zijn voor mensen en de omgeving wanneer er niet veilig mee wordt gewerkt. Een draaiende propeller kan verwondingen veroorzaken en een beschadigde accu kan brandgevaar opleveren.

Daarom is het belangrijk om vóór iedere test of vlucht bewust de volgende veiligheidschecks door te nemen. Deze controles helpen om fouten vroeg te herkennen en incidenten te voorkomen:

- [ ] de accu is losgekoppeld tijdens montage
- [ ] de drone is uit tijdens het monteren of verwijderen van expansion decks
- [ ] beschadigde of opgezwollen accu's worden niet gebruikt en geef je aan een docent
- [ ] je raakt nooit een draaiende propeller aan
- [ ] je bouwt, test en configureert waar mogelijk zonder draaiende propellers
- [ ] prop guards worden gebruikt
- [ ] de accu wordt losgekoppeld wanneer de drone niet wordt gebruikt
- [ ] de drone ligt volledig stil op een vlakke ondergrond tijdens startup en calibratie

---

## 5. Nieuwe Python


In deze handleiding bouwen we eerst de hardware en leren we Mission Control in DCC Studio kennen.

Python begint in **Les 2 - Your First Python Flight**.

---

## 6. Nieuwe drone- en roboticaconcepten

In deze handleiding maak je kennis met:

- quadcopter-opbouw
- flight controller
- brushless motoren
- CW en CCW
- propellers
- expansion decks
- Flow Deck V2
- radioverbinding
- telemetry
- startup en sensorkalibratie

### Flight controller

Om te kunnen vliegen heeft een drone een brein nodig dit wordt de "flight controller" genoemd. Bij de Crazyflie is dit een centrale printplaat waar naast de flight controller nog veel meer onderdelen op zitten. Dit is dus echt het technische hart van de Crazyflie. Hierop zitten onder andere:

- flight controller
  - de hoofdprocessor 
  - sensoren
- radio-elektronica
- motorregelaars
- aansluitingen voor motoren
- expansion connectors
  
![Uitleg over control board Crazyflie](assets/images/control-board-uitgelegd.png)



> **De flight controller meet wat de drone doet en berekent hoe de motoren aangestuurd moeten worden om hem stabiel in de lucht te houden of om te bewegen in een bepaalde richting.**

### Vier motoren, twee draairichtingen

Een quadcopter heeft vier motoren, gelabeld als **M1, M2, M3 en M4**. Van deze vier motoren draaien er twee met de klok mee en twee tegen de klok in. De draairichting bekijken we van bovenaf.

- **CW** = Clockwise, met de klok mee
- **CCW** = Counterclockwise, tegen de klok in

Dat de motoren niet allemaal dezelfde kant op draaien is belangrijk. Iedere draaiende propeller veroorzaakt namelijk ook een reactiekoppel op de drone. Door twee motoren CW en twee motoren CCW te laten draaien, heffen die koppels elkaar bij normaal hoveren grotendeels op.

Daarom zijn er ook twee typen propellers: een CW-propeller en een CCW-propeller.

#### Hoe herken je een propeller?

De propellers die wij gebruiken hebben twee bladen. Dit wordt ook wel een **bi-blade propeller** genoemd.

Ieder blad heeft:

- een **leading edge**: de voorste rand die als eerste door de lucht beweegt
- een **trailing edge**: de achterste rand van het blad

De leading edge is meestal wat ronder en dikker uitgevoerd. De trailing edge is meestal dunner en scherper. Ook de vorm van het blad helpt je daardoor om te herkennen in welke richting de propeller bedoeld is om te draaien.

De boven- en onderkant kun je daarnaast herkennen aan de opgedrukte markering. Bij de standaard Crazyflie Brushless-propellers geldt:

- **CW:** gemarkeerd met `55-35R`
- **CCW:** gemarkeerd met `55-35`

![vier motoren twee draairichtingen](assets/images/vier-motoren-twee-draairichtingen.png)

#### Waarom moet de juiste propeller op de juiste motor?

Een propeller werkt alleen goed wanneer de vorm van het blad past bij de draairichting van de motor. De propeller moet lucht naar beneden verplaatsen om de drone omhoog te duwen.

Wanneer een propeller verkeerd gemonteerd is, klopt die combinatie niet meer.

Dat kan bijvoorbeeld betekenen:

- **alle vier verkeerd:** de propellers leveren geen bruikbare opwaartse kracht en de drone blijft staan of drukt zichzelf juist naar beneden
- **één of meerdere verkeerd:** de krachten rond de drone zijn niet meer in balans en de Crazyflie kan bij het opstijgen direct kantelen of omslaan

> **Onthoud:** motorpositie, draairichting en propellertype horen altijd bij elkaar.

Kijk daarom vóór iedere eerste vlucht na montage altijd naar de motorpositie en controleer of daar de juiste CW- of CCW-propeller op zit.

### Voor en achter

De orientatie van de Crazyflie is belangrijk anders weet je straks niet welke kant de drone opgaat als je hem naar voren stuurd. Je herkend de orientatie aan:

- **Voorkant:** de zijde met de kleine antennebult
- **Achterkant:** de zijde met de blauwe LEDs en de batterij connector

### Flow Deck V2

De Flow Deck V2 wordt aan de onderzijde gemonteerd. De Flow Deck V2 kun je eigenlijk ziek als een computer muis. De Flow Deck V2 helpt de Crazyflie om beweging ten opzichte van de vloer en afstand tot de ondergrond te meten. Hierdoor kan de Crazyflie later veel stabieler hoveren. Expansion decks moeten altijd in de juiste orientatie worden gemonteerd maar hierover later meer.

### Telemetry

Telemetry is informatie die de drone tijdens gebruik terugstuurt naar de computer. Deze informatie wordt verzameld door de flight controller en is afkomstig uit de verschillende sensoren op de drone. Voorbeelden van telemetry data zijn:

- batterijstatus
- link quality
- attitude en andere flight data
- sensorwaarden

---

## 7. Eerst voorspellen

Bekijk de losse Crazyflie en de onderdelen.

> **Welke onderdelen denk je dat nodig zijn om de drone te laten weten:**
>
> - hoe hij beweegt?
> - hoe hoog hij is?
> - hoe hij met de computer communiceert?

We komen later in de cursus terug op deze onderdelen.

---

## 8. Lesmateriaal

Er is een grote kans dat jou Crazyflie al in elkaar zit en dat je een aantal stappen kan overslaan. Wel is het belangrijk om als ong de stappen door te nemen om te begrijpen hoe de drone in elkaar zit en wat bepaalde onderdelen doen. Hiernaast kun je deze info ook gebruiken wanneer je een reparatie moet uitvoeren aan de drone. Hierbij kun je de stap van achter naar voor en vervolgens van voor naar achter volgen voor het vervangen van bijvoorbeeld een motor of prop guard.

### Stap 1 - Controleer de onderdelen

Leg de onderdelen overzichtelijk neer. Controleer of alles aanwezig en onbeschadigd is. Bij een nieuwe Brushless-set horen onder andere:

- control board
- 4 brushless motoren
- accu
- propellers
- prop guards of landing legs
- schroeven
- foam battery pad
- battery holder deck
- expansion pins
- Micro-USB-kabel
- schroevendraaier
- propeller tool

Voor onze cursus heb je daarnaast de Flow Deck V2 en Crazyradio 2.0.

[FOTO TOEVOEGEN: inhoud van de Brushless-set]

---

### Stap 2 - Monteer de motoren

Plaats iedere motor boven de montagegaten. De motorkabel loopt langs de arm van de Crazyflie. Bevestig iedere motor met **3 korte zwarte schroeven** in de hoekgaten van de motor zoals te zien is op de onderstaande video. draai ze vast maar niet te strak aan. 

![Stap voor motor montage](assets/images/motor-montage.png)

Voor je de motor kabel aansluit op de connector mag deze ongeveer 360 graden gedraaid worden zodat de draden netjes zitten. Vervolgens kun je de connector in de printplaat steken. Let op dat de connector er maar op 1 manier in past, past hij niet druk dan niet door maar draai hem een extra slag, ook is het verstandig de connector op de printplaat vast te houden, dit zorgt ervoor dat de connector niet van de printplaat gedrukt kan worden.

![Stap voor motor connector montage](assets/images/motor-connector.png)

Controleer:

- [ ] alle vier motoren zitten vlak
- [ ] iedere motor heeft drie schroeven
- [ ] kabels lopen netjes langs de armen
- [ ] connectoren zitten volledig aangesloten

---

### Stap 3 - Monteer de propellers

Nu de motoren gemonteerd zijn, kunnen we de propellers plaatsen. De motor zorgt voor de draaiende beweging, maar het is de propeller die lucht naar beneden verplaatst en daarmee de stuwkracht (thrust) creëert die nodig is om te vliegen.

Zorg dat de accu nog niet is aangesloten. Zoek twee propellers van ieder type en controleer de markeringen:

- `55-35R` = CW (Clockwise)
- `55-35` = CCW (Counterclockwise)

Leg de Crazyflie met de voorkant van je af op tafel. Kijk naar de draairichtingspijlen die op de printplaat bij de motoren staan. Deze geven aan welk type propeller op welke arm hoort. Gebruik bij twijfel de onderstaande afbeelding en de markeringen op de echte printplaat. Let ook op de boven- en onderkant van de propeller. De bovenzijde van het blad is bol (convex). De opgedrukte markering helpt je om de propeller te herkennen.


![vier motoren twee draairichtingen](assets/images/cw-ccw-propellers.png)


Plaats de propeller recht boven de motoras. Ondersteun de motor tijdens het plaatsen en druk voorzichtig op het middelste gedeelte van de propeller (de hub), niet op de uiteinden van de bladen. Forceer niets wanneer de propeller niet goed past. Druk de propellor naar beneden tot de onderkant van de propellor de motor raakt.

![propeller recht op de motoras plaatsen](assets/images/propeller-installatie.png)

#### Een propeller verwijderen

In de Crazyflie-set zit een klein hulpmiddel, de propeller tool. Hiermee kun je een propeller verwijderen zonder hard aan de bladen te trekken. Gebruik dit bijvoorbeeld wanneer je een beschadigde propeller wilt vervangen of wanneer je en verkeerde propellor hebt geïnstalleerd. Zorg dat de accu losgekoppeld voor je begint. Plaats de propeller tool tussen de motor en de propeller, houd de motor vast en kantel de propeller tool (als een hefboom). De propellor schuif je nu van de as of.

![Propeller tool voor verwijderen propeller](assets/images/propeller-verwijderen.png)

Controleer:

- [ ] twee CW- en twee CCW-propellers op de juiste motorposities
- [ ] alle propellers zitten met de juiste zijde omhoog
- [ ] de propellers zitten stevig en recht op de motorassen
- [ ] geen propeller is gebogen, gescheurd of beschadigd

> Een verkeerd gemonteerde propeller kan ervoor zorgen dat de Crazyflie bij het opstijgen meteen omslaat. Controleer dit dus nu, niet pas tijdens de eerste vlucht.

---

### Stap 4 - Monteer de prop guards

Een prop guard is een kunststof beschermbeugel rondom een propeller. Bij een lichte botsing kan de guard voorkomen dat de propeller rechtstreeks een obstakel raakt. Ook helpt hij de propellers en de omgeving te beschermen. Een prop guard maakt de drone echter niet ongevaarlijk: een draaiende propeller blijft gevaarlijk.

De Crazyflie wordt geleverd met landing legs (landingspootjes) en prop guards. Voor deze cursus gebruiken we standaard de prop guards, omdat bescherming belangrijker is dan de kleine gewichtsbesparing van de landing legs.

Monteer iedere guard vanaf de onderzijde van de drone:

1. Haak het kleine kunststof gedeelte om de ronde bevestiging onder de motor.
2. Zorg dat het rechte gedeelte van de guard in lijn ligt met de arm.
3. Klik dit gedeelte voorzichtig vast op de arm.

![Instructie installeren prop guard](assets/images/prop-guard-installatie.png)


**De langere zilveren schroeven** uit de verpakking kunnen worden gebruikt om de guards extra vast te zetten. Bitcraze raadt dit niet standaard aan: bij een botsing kan een losklikkende guard helpen voorkomen dat de printplaat beschadigd raakt. Voor onze cursus monteren we de guards daarom voorlopig zonder deze extra schroeven.

Controleer met de accu losgekoppeld:

- [ ] alle vier de guards zitten goed vast
- [ ] de propellers kunnen vrij bewegen zonder de guards te raken
- [ ] er zitten geen motorkabels tussen de clips
- [ ] de guards zijn niet gebarsten of vervormd

---

### Stap 5 - Plaats de foam battery pad

De accu komt boven op de centrale printplaat te liggen. Omdat de Crazyflie tijdens het vliegen kantelt en versnelt, is het belangrijk dat de accu niet kan verschuiven.

Daarvoor gebruiken we de foam battery pad. Dit is een klein zelfklevend stukje schuim of rubber dat drie functies heeft:

- het geeft grip aan de accu
- het houdt de accu op zijn plaats samen met de battery holder
- het vormt een beschermende laag tussen de accu en de elektronica

Plaats de pad boven op de Crazyflie, tussen de twee expansion connectors. Verwijder bij een nieuwe pad de beschermfolie van de plakzijde en positioneer de pad voordat je hem aandrukt. Houd de connectoren vrij.

[FOTO TOEVOEGEN: foam battery pad vóór en na montage op de printplaat]

Zit er al een pad op jouw Crazyflie? Dan hoef je deze niet te vervangen zolang hij nog goed vastzit en onbeschadigd is.

---

### Stap 6 - Plaats de expansion pins

Een van de handige eigenschappen van de Crazyflie is dat je extra hardware kunt toevoegen zonder de drone opnieuw te hoeven ontwerpen. Deze uitbreidingen noemen we **expansion decks**. Je kunt bijvoorbeeld extra afstandssensoren, een buzzer of een camera toevoegen.

De expansion connectors aan beide kanten van de centrale elektronica vormen de verbinding tussen de Crazyflie en deze uitbreidingen. Via de metalen pins kunnen de decks voeding en signalen ontvangen of gegevens uitwisselen met de drone. De pins hebben dus niet alleen een mechanische, maar ook een elektrische functie.

[AFBEELDING TOEVOEGEN: uitleg van expansion connectors, pins en uitbreidingsdecks in een exploded view]

Bij de Brushless-set worden korte en lange pinstrips meegeleverd. Welke pins je gebruikt en vanaf welke kant je ze monteert, hangt af van de decks die je wilt plaatsen. In de standaardmontage van Bitcraze worden de langere pins vanaf de onderkant ingestoken.

Voor de cursus moet de opstelling plaats bieden aan:

- de Flow Deck V2 onder de Crazyflie
- de accu en battery holder deck boven de Crazyflie

Zorg dat de accu en USB-kabel losgekoppeld zijn. Controleer de lengte en positie van de pins aan de hand van de gemarkeerde cursusconfiguratie. Houd de pins recht tegenover de aansluitingen en druk ze gelijkmatig op hun plaats. Als ze niet makkelijk passen, stop dan en controleer de uitlijning.

[FOTO TOEVOEGEN: definitieve korte en lange pins naast elkaar]

[FOTO TOEVOEGEN: juiste pin-stack voor de complete cursusconfiguratie, gezien vanaf de zijkant]

> De exacte combinatie van pins wordt tijdens de hardwarevalidatie vastgelegd. Laat een docent de configuratie controleren wanneer deze nog niet is gemarkeerd.

---

### Stap 7 - Monteer de Flow Deck V2

Om straks op een vaste plek te kunnen blijven zweven, moet de Crazyflie weten of hij ten opzichte van de vloer beweegt. De Flow Deck V2 helpt hem daarbij. Op dit deck zitten twee verschillende sensoren:

- **Optical flow sensor:** kijkt naar het patroon van de vloer en meet hoe dit patroon verschuift. Dit werkt ongeveer zoals een optische computermuis.
- **Time-of-Flight (ToF) afstandssensor:** gebruikt licht om de afstand tot de ondergrond te meten.

De flight controller combineert deze informatie met de metingen van de andere sensoren. Hierdoor kan de drone zijn beweging en hoogte beter inschatten en tijdens het hoveren kleine afwijkingen corrigeren.

[AFBEELDING TOEVOEGEN: werking van optical flow en ToF, met een Crazyflie boven een vloer met herkenbaar patroon]

Een effen vloer zonder herkenbare structuur kan lastig zijn voor optical flow. Ook kunnen ongunstige lichtomstandigheden en bepaalde oppervlakken de metingen beïnvloeden. We gaan de werking van deze sensoren in latere lessen verder onderzoeken.

#### De juiste oriëntatie

Op een expansion deck staan kleine oriëntatiesymbolen. De pijl geeft de voorkant aan. Een stip staat voor de bovenzijde, een kruis voor de onderzijde.

Controleer vóór montage of de accu en USB-kabel losgekoppeld zijn. Leg de Flow Deck V2 zo dat de sensoren naar de vloer gericht zijn en de pijl naar de voorkant van de Crazyflie wijst. Lijn de connectoren zorgvuldig uit met de pins. Controleer of er geen pin naast de connector terechtkomt en druk het deck gelijkmatig vast.

[FOTO TOEVOEGEN: oriëntatiesymbolen op de echte Flow Deck V2]

[FOTO TOEVOEGEN: Flow Deck V2 correct gemonteerd aan de onderzijde van de Crazyflie]

> Let op: een verkeerd om gemonteerd expansion deck kan de elektronica beschadigen. Monteer of verwijder nooit een deck terwijl de Crazyflie voeding krijgt via de accu of USB.

Controleer:

- [ ] de pijl op het deck wijst naar de voorkant
- [ ] beide sensoren zijn naar beneden gericht en niet afgedekt
- [ ] alle pins zitten recht in de connectoren
- [ ] het deck zit stevig en niet scheef

---

### Stap 8 - Plaats de accu en battery holder

De Crazyflie gebruikt een kleine lithium-polymeeraccu (LiPo). Deze kan relatief veel energie leveren voor zijn gewicht. De capaciteit van de standaardaccu is 350 mAh. De afkorting mAh staat voor milliampère-uur en geeft aan hoeveel elektrische lading een accu kan opslaan. Het is niet hetzelfde als de accuspanning en ook geen directe aanduiding van de vliegtijd.

Controleer voor het plaatsen altijd of de accu onbeschadigd is. Gebruik geen accu die opgezwollen, lek of zichtbaar beschadigd is. Geef deze aan de docent.

Leg de accu boven op de foam battery pad, tussen de expansion pins. Plaats de battery holder deck voorzichtig op de pins zodat de accu niet meer kan verschuiven. De holder moet de accu op zijn plek houden, maar mag deze niet pletten.

[FOTO TOEVOEGEN: accu op de foam battery pad en montage van de battery holder]

Leid de accukabel zo dat deze niet tussen de pins klem komt en niet in het bereik van de propellers kan komen. Trek niet aan de draden om de connector te verwijderen; pak de kunststof connector zelf vast.

[FOTO TOEVOEGEN: veilige kabelrouting en nog losgekoppelde batterijconnector]

Sluit de accu nog niet aan. Eerst voeren we een volledige hardwarecontrole uit.

---

## 9. Checkpoint - Hardware

De Crazyflie is nu mechanisch opgebouwd. Voordat je de elektronica inschakelt, controleer je of alle onderdelen correct geplaatst zijn. Een kleine montagefout die je nu ontdekt, kan later een beschadigde drone of een mislukte eerste vlucht voorkomen.

Ook als jouw Crazyflie al gemonteerd in de koffer zat, voer je deze controle uit.

- [ ] alle vier motoren zitten correct vast en de motorkabels zijn aangesloten
- [ ] CW/CCW-propellers zitten op de juiste posities en zijn onbeschadigd
- [ ] de prop guards zitten goed vast en de propellers lopen vrij
- [ ] de foam battery pad en expansion pins zitten op hun plek
- [ ] de Flow Deck V2 zit correct en recht gemonteerd
- [ ] de accu en battery holder zitten veilig
- [ ] de accukabel kan geen propeller raken
- [ ] er zijn geen zichtbare beschadigingen
- [ ] de accu is nog losgekoppeld

Laat bij twijfel een instructeur controleren. Voor de volgende stappen hoeven de motoren niet te draaien. Verwijder de propellers met de accu en USB losgekoppeld, zo nodig met hulp van de docent. Zonder propellers is testen en configureren veiliger.

---

### Stap 9 - Eerste keer inschakelen

Als je een computer aanzet, wordt eerst de hardware gecontroleerd en start het besturingssysteem op. De Crazyflie doet ook iets vergelijkbaars. Hij start zijn software (firmware), controleert de elektronica en kalibreert zijn sensoren.

Plaats de Crazyflie zonder propellers op een vlakke, stabiele ondergrond met voldoende vrije ruimte eromheen. Zorg dat de USB-kabel niet is aangesloten en houd je handen uit de buurt van de motoren. Sluit de accu aan zonder de connector te forceren. Druk kort op de powerknop aan de voorkant bij M1 om de Crazyflie in te schakelen.

[FOTO TOEVOEGEN: batterijconnector en positie van de powerknop]

Tijdens het opstarten doorloopt de Crazyflie verschillende stappen:

```text
POWER ON
   ↓
SELF TEST
   ↓
SENSOR CALIBRATION
   ↓
READY
```

- **Self test:** de Crazyflie controleert of belangrijke onderdelen naar verwachting reageren.
- **Sensor calibration:** de flight controller bepaalt referentiewaarden voor de sensoren. Laat de drone hierbij volledig stil en vlak liggen.
- **Ready:** de normale opstartprocedure is voltooid. Dit betekent nog niet dat je in deze handleiding mag vliegen.

Als je de drone beweegt terwijl hij kalibreert, kan de kalibratie langer duren of niet slagen.

#### LED-statussen

Op de Crazyflie zitten status-LEDs. Deze geven ook zonder verbinding met de computer informatie over de toestand van de drone.

[AFBEELDING TOEVOEGEN: bovenaanzicht met M1, M2, M3 en M4, LED-posities en kleuren]

Volgens de Brushless-handleiding van Bitcraze kun je onder andere de volgende toestanden herkennen:

| LED | Gedrag | Betekenis |
|---|---|---|
| M2 en M3, blauw | Continu aan | Normale ingeschakelde toestand |
| M1, rood | Circa twee keer per seconde knipperen | Normale werking na kalibratie |
| M1, rood | Ongeveer elke twee seconden knipperen | Sensoren zijn nog niet gekalibreerd |
| M4, rood/groen | Flikkeren | Radioverkeer |
| M1, rood | Continu aan | Accu bijna leeg |
| M1, rood | Groepen van vijf korte pulsen | Self-test mislukt |

Groen bij M4 duidt op ontvangen gegevens, rood op verzonden gegevens. De LED-statussen kunnen tegelijk optreden: de blauwe LEDs kunnen bijvoorbeeld aan blijven terwijl M4 flikkert.

Controleer de signalen op je eigen Crazyflie. Is de accu bijna leeg of geeft de drone een fout aan? Schakel hem uit en vraag de docent om hulp. Probeer niet verder te gaan door instellingen te veranderen.

[FOTO TOEVOEGEN: normale LED-status op de echte Crazyflie]

---

### Stap 10 - Sluit de Crazyradio aan

De Crazyflie en de cursuscomputer moeten informatie met elkaar kunnen uitwisselen. Omdat we straks willen vliegen zonder kabel aan de drone, gebruiken we een draadloze verbinding via de Crazyradio 2.0.

De Crazyradio is een USB-radio die op de 2,4 GHz-band communiceert. De computer kan via deze verbinding opdrachten versturen en tegelijkertijd gegevens van de drone ontvangen.

```text
Cursuscomputer ↔ Crazyradio 2.0 ↔ Crazyflie
```

Controleer of de antenne van de Crazyradio goed is bevestigd en steek de Crazyradio in een vrije USB-poort van de cursuscomputer.

[FOTO TOEVOEGEN: Crazyradio 2.0 met antenne aangesloten op de cursuscomputer]

Open **Mission Control** in DCC Studio. Hier zie je de bekende cursusdrones, verbindingsstatus en informatie over je eigen drone. De interface wordt voor de cursus vooraf ingesteld.

Voor de cursus hebben we geen gamecontroller nodig. Sluit deze nog niet aan en gebruik geen functies die motoren kunnen activeren.

[SCHERMAFBEELDING TOEVOEGEN: Mission Control en herkenning Crazyradio op de definitieve cursuscomputer]

---

### Stap 11 - Verbind jouw Crazyflie

Iedere cursusset heeft een zichtbaar setnummer. Iedere Crazyflie heeft ook een eigen, vooraf ingesteld radio-adres. Mission Control gebruikt het setregister om de juiste drone te herkennen. Je hoeft geen adressen, kanalen of firmware-instellingen te wijzigen.

1. Controleer of jouw Crazyflie normaal is opgestart.
2. Vergelijk het setnummer op de drone met het setnummer in Mission Control.
3. Controleer of jouw drone beschikbaar is en maak verbinding met jouw eigen set.
4. Controleer de verbindingsstatus en radio-LED bij M4.

Andere drones kunnen zichtbaar zijn, maar je werkt alleen met jouw eigen toegewezen drone. Is die niet beschikbaar of klopt het nummer niet? Vraag de docent om hulp en selecteer niet zomaar een andere drone.

[SCHERMAFBEELDING TOEVOEGEN: eigen setkaart, beschikbaarheid en verbinding in Mission Control]

> [TE VALIDEREN DOOR DOCENT: definitieve interface, automatische detectie en checkpoint; deze les is nog geen gevalideerde Studio-release.]

---

### Stap 12 - Controleer de verbinding en telemetry

Nu de verbinding werkt, kunnen we voor het eerst zien wat de Crazyflie zelf meet. Deze gegevens worden als telemetry naar de cursuscomputer verstuurd. Sommige waarden komen rechtstreeks uit sensoren, andere waarden worden door de flight controller berekend.

Open de telemetryweergave van jouw drone in Mission Control. Zoek de volgende informatie:

- **Battery status:** laat zien hoe het met de accuvoeding van de Crazyflie gaat. Bij gebruik zie je dat de spanning kan veranderen.
- **Link quality:** een indicatie van de kwaliteit van de radioverbinding, meestal weergegeven als percentage. Dit is geen afstandsmeting.
- **Connection status:** geeft aan of de client verbonden is met de Crazyflie.
- **Attitude:** de oriëntatie van de drone, oftewel hoe hij gekanteld of gedraaid is.

[SCHERMAFBEELDING TOEVOEGEN: echte Mission Control-weergave met battery status, link quality en attitude]

#### De stand van de Crazyflie bekijken

De stand van een drone wordt vaak beschreven met drie begrippen: roll, pitch en yaw. Deze geven aan om welke as de drone draait.

- **Roll:** zijwaarts kantelen, naar links of rechts.
- **Pitch:** naar voren of achteren kantelen.
- **Yaw:** draaien om de verticale as, waardoor de voorkant een andere richting op wijst.

[AFBEELDING TOEVOEGEN: Crazyflie met drie afzonderlijke visualisaties van roll, pitch en yaw]

Voor deze test mogen de motoren niet geactiveerd worden. Voer de bewegingstest alleen uit met verwijderde propellers.

Kantel de Crazyflie rustig een klein stukje naar voren en daarna opzij. Kijk op het scherm welke gegevens veranderen. Zet de drone terug op de tafel en kijk opnieuw naar de weergave.

Je kunt de beweging dus op het scherm volgen zonder dat de drone vliegt. In volgende lessen gaan we deze informatie ook vanuit Python gebruiken.

---

## 10. Checkpoint - Verbinding

Je hebt nu de hele keten getest: de Crazyflie, de radio en de software op de cursuscomputer. Het is belangrijk dat niet alleen de verbinding tot stand komt, maar ook dat de informatie daadwerkelijk wordt bijgewerkt.

Controleer:

- [ ] de Crazyflie is normaal opgestart en de sensoren zijn gekalibreerd
- [ ] de Crazyradio wordt herkend door de cursuscomputer
- [ ] Mission Control is geopend
- [ ] jouw eigen genummerde Crazyflie is beschikbaar
- [ ] je bent verbonden met de juiste Crazyflie
- [ ] de radio-LED bij M4 reageert
- [ ] batterijstatus en link quality zijn zichtbaar
- [ ] de attitudeweergave verandert wanneer de drone veilig wordt bewogen

Werkt iets niet? Probeer eerst vast te stellen of het probleem bij de drone, de Crazyradio of de software zit. Gebruik daarvoor onderdeel 17 of vraag de docent om hulp. Ga nog niet vliegen.

---

## 11. Opdracht

Tot nu toe heb je alle stappen met uitleg doorlopen. Nu ga je zelfstandig de verbinding met de Crazyflie opnieuw opzetten. Het doel is niet om de drone opnieuw uit elkaar te halen, maar om te controleren of je weet wat je nodig hebt om hem veilig te gebruiken.

Verbreek de verbinding in Mission Control, schakel de Crazyflie uit en koppel de accu los. Laat de hardware in de veilige testconfiguratie waarin deze zich nu bevindt.

Doorloop daarna de volgende stappen:

```text
Hardware controleren
↓
Accu aansluiten
↓
Crazyflie inschakelen
↓
Startup en kalibratie controleren
↓
Crazyradio aansluiten
↓
Mission Control openen
↓
Eigen setnummer controleren
↓
Verbinding maken
↓
Telemetry controleren
```

### Succescriteria

De opdracht is geslaagd wanneer:

- je kunt uitleggen of de hardware veilig is opgebouwd
- de drone normaal opstart en kalibreert
- je zelfstandig verbinding kunt maken met jouw Crazyflie
- je batterijstatus, link quality en attitude kunt aanwijzen
- je kunt uitleggen hoe je de voor- en achterkant herkent

---

## 12. Experimenteer

Nu alles werkt, gaan we onderzoeken wat er verandert wanneer we iets aanpassen. Probeer bij elk experiment eerst te voorspellen wat er gebeurt en kijk daarna of je voorspelling klopt. De Crazyflie blijft in deze handleiding op de grond, de motoren blijven uit en de propellers zijn verwijderd.

### Experiment 1 - Link quality

Laat de Crazyflie op tafel staan. Vergroot binnen de lesruimte voorzichtig de afstand tussen de Crazyflie en de cursuscomputer met Crazyradio. Houd de drone in het zicht en blijf binnen de afgesproken testomgeving.

- Wat verwacht je dat er met de link quality gebeurt?
- Verandert het percentage meteen of blijft het ongeveer gelijk?
- Is dezelfde afstand altijd dezelfde link quality?

Een draadloze verbinding kan beïnvloed worden door afstand, obstakels en andere radiosignalen. Op korte afstand hoeft het percentage niet merkbaar te veranderen. Het doel is om te begrijpen dat de kwaliteit van een draadloze verbinding kan variëren, niet om te testen hoe ver je maximaal kunt vliegen.

### Experiment 2 - Flight data

Bekijk de attitudeweergave en kantel de Crazyflie voorzichtig, zonder propellers en zonder de motoren te activeren. Probeer roll en pitch eerst afzonderlijk. Draai daarna de drone op tafel een stukje om zijn verticale as om yaw te bekijken.

- Welke beweging hoort bij welke verandering?
- Wat verandert er wanneer je de drone weer vlak neerzet?
- Moet de drone vliegen om deze gegevens te kunnen meten?

De flight controller verzamelt ook informatie wanneer de drone niet vliegt.

### Experiment 3 - Oriëntatie

Leg de Crazyflie met de blauwe LEDs naar je toe. Wijs de voorkant, achterkant, linkerkant en rechterkant aan. Draai de Crazyflie vervolgens 180 graden op tafel.

Welke kant is nu de voorkant vanuit jouw positie? Is de rechterkant van de drone nog steeds dezelfde kant als jouw rechterkant?

De richtingen horen bij de drone zelf. In de volgende les ga je merken waarom dit belangrijk is tijdens het besturen.

---

## 13. Verdieping

De verdieping is optioneel. Als de basisopdracht is gelukt, kun je de Crazyflie en de software nog iets beter leren kennen.

### ⭐ Verdieping 1 - LED detective

Probeer zonder alleen op de computer te kijken te herkennen of de Crazyflie klaar is met opstarten en of er radioverkeer is. Vergelijk bijvoorbeeld M4 voor en na het verbinden met Mission Control.

Kun je ook met behulp van de LED-tabel uitleggen hoe je een bijna lege accu of een mislukte self-test zou herkennen? Je hoeft deze situaties niet bewust te veroorzaken.

### ⭐⭐ Verdieping 2 - Telemetry explorer

Bekijk in Mission Control welke extra informatie over de drone beschikbaar is. Zoek drie waarden die je interessant vindt en probeer te achterhalen wat ze betekenen.

Noteer per waarde:

- de naam
- wat de waarde volgens jou beschrijft
- of en wanneer de waarde verandert

Je hoeft nog niet alle technische begrippen te begrijpen. Bekijk alleen de gegevens en wijzig geen parameters of firmware-instellingen. Later gaan we zelf bepalen welke sensordata we vanuit Python nodig hebben.

---

## 14. Challenge

> # Build & Connect Challenge
>
> **Krijg zonder stap-voor-stap hulp een uitgeschakelde Crazyflie-set volledig klaar en toon live telemetry van de juiste drone op jouw cursuscomputer.**

Stel je voor dat je morgen opnieuw met de cursus begint. Je krijgt een gesloten koffer met daarin jouw complete cursusset. Kun je nu zelf controleren of de set in orde is, de juiste onderdelen pakken en de verbinding herstellen?

### Regels

- je hoeft de Crazyflie niet opnieuw te demonteren
- nog niet vliegen en de motoren niet bewust laten draaien
- houd de veilige testconfiguratie aan
- ga veilig om met de accu en de propellers
- maak alleen verbinding met jouw eigen Crazyflie
- vraag hulp als je twijfelt over de veiligheid

### Geslaagd wanneer

- [ ] je de hardwarecontrole correct hebt uitgevoerd
- [ ] de Crazyflie normaal opstart en kalibreert
- [ ] je de Crazyradio en Mission Control zelfstandig gebruikt
- [ ] je verbonden bent met de juiste Crazyflie
- [ ] je de batterijstatus en link quality kunt aanwijzen
- [ ] je kunt uitleggen hoe je de voor- en achterkant herkent
- [ ] je kunt uitleggen wat telemetry is

Schakel na afloop de Crazyflie uit, koppel de accu los en leg alle onderdelen terug op hun eigen plek in de koffer. Laat eventuele verwijderde propellers voor de volgende les volgens de montage-instructies terugplaatsen en controleren met de accu losgekoppeld.

---

## 15. Resultaat

Je bent begonnen met een verzameling hardware en een cursuscomputer. Je weet nu hoe de Crazyflie is opgebouwd, waarom verschillende onderdelen nodig zijn en hoe de drone met de computer communiceert.

### Python

In deze handleiding heb je nog geen Python gebruikt. Je hebt wel kennisgemaakt met de informatie die we later vanuit onze eigen Python-programma's gaan ontvangen.

### Drone & robotica

Je weet nu:

- wat de flight controller ongeveer doet
- waarom motorposities, draairichtingen en propellertypes bij elkaar horen
- hoe je de voor- en achterkant herkent
- waarvoor expansion decks en de Flow Deck V2 worden gebruikt
- waarom de drone tijdens kalibratie stil moet liggen
- hoe de Crazyradio de drone met de computer verbindt
- wat telemetry is en hoe je de toestand van de drone kunt bekijken

> **Van:** losse of onbekende hardware.
>
> **Naar:** een gecontroleerde en verbonden Crazyflie waarvan je live informatie kunt bekijken.

---

## 16. Check jezelf

Kun je in je eigen woorden uitleggen:

1. Waarom draaien niet alle vier motoren in dezelfde richting?
2. Hoe herken je CW- en CCW-propellers en hoe controleer je hun montage?
3. Waarom gebruiken we prop guards en een foam battery pad?
4. Welke twee soorten metingen helpt de Flow Deck V2 uitvoeren?
5. Waarom is de oriëntatie van een expansion deck belangrijk?
6. Waarom moet de Crazyflie stil liggen tijdens het opstarten?
7. Waarvoor gebruiken we de Crazyradio en wat betekent telemetry?
8. Wat is het verschil tussen roll, pitch en yaw?

Dit is geen toets. Het helpt je om te ontdekken welke onderdelen je al begrijpt en welke uitleg je nog eens wilt bekijken.

---

## 17. Problemen oplossen

Wanneer iets niet werkt, probeer dan eerst te achterhalen waar in de keten het probleem ontstaat. Verander niet meerdere dingen tegelijk: dan weet je achteraf niet welke verandering geholpen heeft.

De onderstaande controles zijn voorlopige basishulp, gebaseerd op de bestaande les en de handleidingen van Bitcraze. Tijdens de praktijktests wordt dit onderdeel aangevuld en gevalideerd.

### Mijn Crazyflie verschijnt niet in Mission Control

Controleer of de Crazyflie aanstaat en de normale startup heeft voltooid. Kijk of de Crazyradio goed in de USB-poort zit en of het fysieke setnummer overeenkomt met jouw setkaart. Vernieuw de detectie als die optie beschikbaar is. Vraag de docent om hulp en wijzig geen radio-adressen.

### Crazyflie blijft in kalibratie

Leg de Crazyflie vlak op tafel en laat hem volledig stil liggen. Kijk of de rode LED bij M1 overgaat van langzaam naar sneller knipperen. Als dit niet lukt, laat de docent de oorzaak onderzoeken.

### Self-test fail

Geeft M1 herhaaldelijk vijf korte rode pulsen? Gebruik de drone dan niet verder. Schakel hem uit, koppel de accu los en laat de docent de hardware en software controleren.

### Flow Deck wordt niet herkend

Schakel de Crazyflie uit en koppel de accu en USB los voordat je de montage controleert. Kijk naar de oriëntatie, de pins en de connectoren. Laat de docent vervolgens de deck-detectie en compatibiliteit met de gekozen firmware en Studio-release controleren. Wijzig deze versies niet zelf tijdens de voorbereiding.

---

## 18. Overdracht naar de studentles

Je hebt nu geleerd hoe de Crazyflie in elkaar zit en hoe je de drone veilig inschakelt, verbindt en controleert. In de volgende les gaan we voor het eerst daadwerkelijk vliegen.

Je gaat de gamecontroller gebruiken om te ervaren hoe de drone opstijgt, beweegt en met behulp van de Flow Deck V2 op zijn plek blijft zweven. Daarmee leggen we de basis voor de bewegingen die je later vanuit Python gaat programmeren.

**Studenten starten in Studio bij [Les 1 - Fly!](../01%20Fly/README.md).**
