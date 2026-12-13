# Drone Coding Challenge - Visual Style Guide

> **Doel:** zorgen dat alle cursusafbeeldingen, diagrammen, animaties, screenshots en andere visuele middelen herkenbaar onderdeel zijn van dezelfde cursus.

Deze guide gebruikt de Saxion-huisstijl als basis, maar laat bewust extra vrijheid toe voor technische en didactische illustraties. Een CW/CCW-diagram, sensorvisualisatie of state machine moet in de eerste plaats duidelijk zijn.

---

## 1. Visuele identiteit

De Drone Coding Challenge moet visueel aanvoelen als:

- technisch
- modern
- praktisch
- toegankelijk
- helder
- educatief
- consistent

De cursus sluit aan bij Saxion, maar is geen marketingcampagne. Didactische duidelijkheid gaat bij technische illustraties vóór het strikt beperken van alle kleuren tot het Saxion-palet.

De vijf Saxion brand elements vormen wel de basis voor algemene cursusuitingen:

1. logo
2. kleur
3. typografie
4. beeld
5. stramien

---

## 2. Saxion-logo

Gebruik alleen officiële Saxion-logobestanden.

### Niet doen

- het logo opnieuw tekenen
- kleuren van het logo aanpassen
- tekst onder of in het logo toevoegen
- verhoudingen veranderen
- het X-element uit het logo los gebruiken als decoratief element
- andere elementen binnen de vrije ruimte rondom het logo plaatsen

### Vrije ruimte

Het Saxion-logo heeft rondom een vrije ruimte, de bounding box. Binnen deze ruimte komen geen tekst, illustraties, kaders of andere grafische elementen.

### Varianten

Gebruik afhankelijk van de toepassing:

- Nederlands Saxion Hogeschool-logo voor Nederlandse cursusmaterialen
- internationaal logo voor internationale uitingen
- diapositief/wit logo op een donkere of gekleurde achtergrond
- alleen de officieel beschikbare onlinevariant wanneer die toepassing daarvoor bedoeld is

### Locatie in deze repository

Officiële logo-assets worden opgeslagen in:

```text
assets/shared/logos/saxion/
```

Zie de README in die map.

> Voeg alleen officiële bestanden toe die vanuit Saxion beschikbaar zijn. Maak geen eigen logo-variant.

---

## 3. Basiskleuren

### Primaire Saxion-kleur

**Saxion-groen**

```text
HEX   #009C82
RGB   0, 156, 130
```

Gebruik dit DCC-groen als herkenbaar accent in cursusillustraties. Het officiële Saxion-logo behoudt de kleuren in het aangeleverde bestand. Zie de [DCC-standaarden](DCC-STANDARDS.md) voor toepassing in interfaces.

Gebruik deze kleur bijvoorbeeld voor:

- hoofdkoppen
- navigatie
- algemene infoblokken
- belangrijke lijnen of accenten
- cursuscover of header
- algemene status "actief"

### Neutrale kleuren

Voor leestekst gebruiken we bij voorkeur zwart of zeer donkergrijs.

Saxion secundair lichtgrijs:

```text
HEX   #C6C5BF
RGB   198, 197, 191
```

Dit kan worden gebruikt voor:

- rustige achtergronden
- secundaire vlakken
- hulplijnen
- minder belangrijke informatie

### Secundair lichtblauw

```text
HEX   #85CEE4
RGB   133, 206, 228
```

Gebruik lichtblauw ondergeschikt aan Saxion-groen.

Geschikt voor bijvoorbeeld:

- aanvullende informatie
- achtergrondvlakken
- niet-kritieke datastromen
- visualisatie van lucht, positie of beweging

### CTA-kleuren

Saxion gebruikt roze en geel beperkt als opvallende actiekleuren:

**Roze**

```text
HEX   #DB0651
RGB   219, 6, 81
```

**Geel**

```text
HEX   #FFDD00
RGB   255, 221, 0
```

Deze kleuren zijn ondergeschikt aan Saxion-groen en worden spaarzaam gebruikt.

---

## 4. Functionele kleuren voor technische illustraties

Technische illustraties mogen bewust andere kleuren gebruiken wanneer dit het begrip verbetert.

Voorbeelden:

- CW en CCW duidelijk verschillende kleuren
- X-, Y- en Z-richting ieder een eigen kleur
- sensorvelden in verschillende kleuren
- obstakel of gevaar rood
- veilige toestand groen
- waarschuwing geel/oranje
- actieve state duidelijk anders dan inactieve states

### Belangrijkste regel

> **Kleur heeft een betekenis en wordt binnen de hele cursus steeds op dezelfde manier gebruikt.**

Dus niet in de ene afbeelding rood gebruiken voor CW en in een volgende afbeelding rood voor CCW.

### Voorgestelde functionele rollen

Deze rollen zijn een startpunt en mogen tijdens ontwikkeling worden verfijnd:

| Functie | Voorkeurskleur |
|---|---|
| algemene cursusaccenten | Saxion-groen |
| veilig / correct / actief | groen |
| waarschuwing | geel of oranje |
| fout / stop / gevaar | rood |
| informatie / referentie | lichtblauw |
| neutraal / inactief | grijs |
| technische categorie A | blauw |
| technische categorie B | oranje |
| AI / speciale datalaag | paars |

Voor specifieke onderwerpen zoals CW/CCW mag een eigen kleurpaar worden gekozen. Leg de keuze daarna vast en hergebruik hetzelfde paar in alle volgende afbeeldingen.

---

## 5. Typografie

De Saxion-richtlijnen gebruiken verschillende lettertypen per medium.

Voor onze cursus is reproduceerbaarheid belangrijk. Daarom maken we onderscheid tussen officiële communicatie en technische cursusassets.

### Online cursusmateriaal

Wanneer de officiële Saxion webfont beschikbaar en toegestaan is:

- Neue Frutiger

### Presentaties en systeemgebruik

- Arial

Arial is ook de veilige standaard voor gegenereerde technische diagrammen en afbeeldingen.

### Waarom Arial als technische standaard?

- op vrijwel ieder systeem beschikbaar
- goed leesbaar
- reproduceerbaar
- geen afhankelijkheid van lokale fontinstallaties
- eenvoudig te gebruiken in gegenereerde afbeeldingen

> Voeg geen fontbestanden toe aan de repository zonder expliciete toestemming en passende licentie.

### Tekst in illustraties

- houd labels kort
- gebruik bij voorkeur één lettertype per afbeelding
- gebruik maximaal 2 tot 3 tekstgroottes
- zorg dat tekst ook op kleinere schermen leesbaar blijft
- vermijd decoratieve lettertypen

---

## 6. Stramien en compositie

Voor algemene cursusuitingen gebruiken we waar mogelijk het Saxion-principe van een driedeling.

Denk in:

- 1/3
- 2/3
- 3/3

Voorbeelden:

```text
[ afbeelding 2/3 ][ uitleg 1/3 ]
```

of:

```text
[ titel / uitleg 1/3 ]
[ visualisatie     2/3 ]
```

### Lijnen en kaders

Voor formele Saxion-achtige layouts:

- rechte lijnen
- rechte vlakken
- geen diagonale kaders
- geen ronde hoeken

Technische pijlen in diagrammen mogen uiteraard wel een richting aangeven. De regel gaat vooral over de layout en het stramien, niet over het verbieden van functionele vectorpijlen of vliegroutes.

---

## 7. Illustratiestijl

De standaardstijl voor educatieve illustraties is:

> **clean technical educational illustration**

Kenmerken:

- lichte of witte achtergrond
- duidelijke focus op één concept
- weinig decoratie
- vaste lijngewichten
- scherpe, eenvoudige vormen
- goede contrasten
- beperkte hoeveelheid tekst
- duidelijke pijlen
- consequent perspectief
- functioneel kleurgebruik
- technisch geloofwaardig

### Vermijd

- drukke achtergronden
- overmatige 3D-effecten
- glans en decoratieve gradients zonder functie
- comic-stijl tenzij daar bewust voor gekozen wordt
- fotorealistische elementen in een verder schematisch diagram
- willekeurige perspectieven
- te veel informatie in één afbeelding
- tekst die ook gewoon in de les zelf kan staan

---

## 8. Crazyflie als terugkerend object

Wanneer de Crazyflie schematisch wordt getekend, proberen we dezelfde basisrepresentatie te behouden.

### Standaard

- Crazyflie 2.1 Brushless als referentie
- prop guards zichtbaar wanneer de cursusconfiguratie deze gebruikt
- voorkant altijd consequent
- motorposities consequent
- Flow Deck alleen tonen wanneer relevant
- andere decks alleen tonen wanneer relevant

### Orientatie

Wanneer orientatie belangrijk is:

- label **FRONT**
- eventueel label **BACK**
- gebruik duidelijke pijlen
- gebruik dezelfde camerahoek als in vergelijkbare afbeeldingen

Voor top-view technische afbeeldingen gebruiken we bij voorkeur steeds dezelfde orientatie.

---

## 9. Pijlen en beweging

Gebruik verschillende soorten pijlen bewust.

### Bewegingspijl

- duidelijk
- relatief dik
- goed zichtbaar
- toont fysieke beweging

### Sensorpijl of sensorveld

- dunner
- duidelijk te onderscheiden van beweging
- eventueel transparant veld wanneer bereik belangrijk is

### Informatie- of datastroom

- eenvoudiger en abstracter
- vaak in Saxion-groen, blauw of grijs

### Rotatie

Gebruik een gebogen pijl alleen wanneer daadwerkelijk rotatie wordt uitgelegd, bijvoorbeeld:

- CW
- CCW
- yaw

---

## 10. Diagrammen en state machines

Voor programmeerlogica en robotica gebruiken we eenvoudige diagrammen.

Voorbeeld:

```text
FLY
 ↓
MEASURE
 ↓
OBSTACLE?
 ↓
DECIDE
 ↓
ACT
```

Regels:

- maximaal één hoofdidee per diagram
- states kort benoemen
- actieve state mag een opvallende functionele kleur krijgen
- pijlen moeten altijd ondubbelzinnig zijn
- geen decoratieve lijnen
- gebruik dezelfde namen als in de code en les

---

## 11. Screenshots

Screenshots zijn bedoeld om de student te helpen een specifieke handeling te vinden.

### Goede screenshot

- alleen relevante interface zichtbaar
- voldoende resolutie
- geen persoonlijke informatie
- cursor of highlight alleen wanneer nuttig
- relevante knop duidelijk zichtbaar
- zo min mogelijk visuele ruis

### Annotaties

Gebruik bij annotaties:

- rechte callout-lijnen
- korte labels
- Saxion-groen als standaard highlight
- rood alleen voor fouten, risico of STOP
- geel voor aandacht

---

## 12. Fotografie

Wanneer echte fotografie wordt gebruikt, sluiten we waar praktisch mogelijk aan op de Saxion-beeldstijl.

Voor cursusfotografie betekent dit vooral:

- beeld voelt echt en niet overdreven geënsceneerd
- duidelijk hoofdonderwerp
- voldoende scherptediepte
- herkenbare doelgroep of handeling
- samenwerking mag zichtbaar zijn
- kleur mag duidelijk aanwezig zijn
- beeld vertelt iets over wat de deelnemer doet

Voor technische detailfoto's van hardware geldt functionaliteit eerst. Een foto van een Flow Deck-montage hoeft dus geen persoon te bevatten als de montage daardoor minder duidelijk wordt.

---

## 13. Afbeeldingstypen in de cursus

Gebruik het juiste type beeld voor het juiste probleem.

### Hardwarefoto

Gebruik voor:

- echte onderdelen herkennen
- montage
- connectoren
- LED-locaties
- fysieke controles

### Technische illustratie

Gebruik voor:

- CW/CCW
- orientatie
- roll/pitch/yaw
- coördinaten
- sensorvelden
- datastromen

### Diagram

Gebruik voor:

- workflows
- state machines
- beslislogica
- programma-opbouw

### Screenshot

Gebruik voor:

- cfclient
- controller setup
- softwarehandelingen
- configuratie

### Animatie of korte video

Gebruik wanneer tijd of beweging onderdeel van het concept is:

- take-off
- hovergedrag
- controllerinput
- obstacle avoidance
- state transitions
- mapping in de tijd

---

## 14. Afbeeldingsformaten

### Standaard

- PNG voor screenshots en rasterillustraties
- SVG voor eenvoudige vectorillustraties en diagrammen wanneer praktisch
- MP4 voor korte lokale video's

### Achtergrond

Voorkeur:

- wit
- transparant wanneer het beeld in verschillende layouts gebruikt wordt

### Verhouding

Gebruik waar mogelijk een kleine set vaste verhoudingen:

- 16:9 voor brede uitlegvisuals en video
- 4:3 voor technische schema's
- 1:1 voor compacte componentillustraties
- vrije verhouding alleen wanneer de inhoud dat vraagt

---

## 15. Bestandsnamen

Gebruik:

- lowercase
- Engelse beschrijvende namen
- woorden gescheiden met `-`
- geen spaties
- geen datum in de naam tenzij deze functioneel nodig is

Goed:

```text
cw-ccw-propellers.png
flow-deck-orientation.png
crazyflie-roll-pitch-yaw.png
hover-mode-controller.png
obstacle-avoidance-state-machine.svg
```

Niet:

```text
Image_01.png
FinalFinal2.png
CW_CCW NEW.png
Screenshot 2026-10-29.png
```

---

## 16. Opslagstructuur

Les-specifieke media staan bij de les:

```text
docs/
└── 01 Build and Connect/
    ├── README.md
    └── assets/
        ├── images/
        └── video/
```

Gedeelde visuele assets staan centraal:

```text
assets/
└── shared/
    ├── logos/
    │   └── saxion/
    ├── icons/
    └── diagrams/
```

Gebruik gedeelde assets alleen wanneer hetzelfde bestand echt in meerdere lessen wordt gebruikt.

---

## 17. Placeholders tijdens ontwikkeling

Tijdens het schrijven gebruiken we duidelijke placeholders.

```text
[AFBEELDING TOEVOEGEN: bovenaanzicht Crazyflie met FRONT en BACK]
[AFBEELDING TOEVOEGEN: juiste montage Flow Deck V2]
[VIDEO TOEVOEGEN: eerste take-off in Hover mode]
```

Een placeholder beschrijft:

- wat zichtbaar moet zijn
- welk perspectief nodig is
- welke informatie de afbeelding moet overbrengen

Dat maakt het later veel eenvoudiger om consistente afbeeldingen te genereren.

---

## 18. Promptbasis voor gegenereerde illustraties

Voor AI-gegenereerde cursusillustraties gebruiken we één vaste workflow en promptstructuur.

De volledige instructie staat in:

```text
instructor/Image Generation Guide.md
```

Daarin staan:

- de vaste basic prompt
- regels voor het gebruik van echte reference images uit de repository
- Type A - Object illustration
- Type B - Assembly or setup illustration
- Type C - Lesson scene illustration
- technische reviewchecks
- output- en bestandsnaamregels

Belangrijk uitgangspunt:

> **Reference images bepalen de hardware. De prompt bepaalt de uitleg en compositie.**

De technische visuele bron staat in:

```text
assets/reference-library/
```

Een repositorypad in een prompt is alleen documentatie. Het echte image-bestand moet ook als reference input aan het image model worden meegegeven.

## 19. Consistentie over meerdere afbeeldingen

Wanneer een visuele keuze eenmaal is gemaakt, leggen we deze vast.

Voorbeelden:

- kleur CW
- kleur CCW
- X/Y/Z-kleuren
- kleur sensorvelden
- standaard top-view van Crazyflie
- vorm van bewegingspijlen
- vorm van sensorpijlen
- state machine stijl
- waarschuwing- en stopkleur

Deze keuzes worden hieronder toegevoegd zodra ze definitief zijn.

### Vastgelegde illustratiekeuzes

| Element | Keuze | Status |
|---|---|---|
| DCC-groen voor cursusillustraties | #009C82 | vast |
| standaard achtergrond | wit / transparant | vast |
| standaard technisch lettertype | Arial | voorlopig vast |
| CW-kleur | nog bepalen | open |
| CCW-kleur | nog bepalen | open |
| X-as | nog bepalen | open |
| Y-as | nog bepalen | open |
| Z-as | nog bepalen | open |
| sensorveld | nog bepalen | open |
| movement arrow | nog bepalen | open |
| state machine stijl | nog bepalen | open |

---

## 20. Reference Image Library

Terugkerende hardware en cursusobjecten krijgen een kleine set canonieke referentiebeelden in:

```text
assets/reference-library/
```

Gebruik per object bij voorkeur alleen:

1. top view
2. bottom view
3. side or angle view
4. mounted or use context
5. eventueel één detail view

Niet ieder object hoeft alle vijf beelden te hebben.

De referentiebibliotheek is bedoeld als bron voor consistente AI-illustraties. Nieuwe perspectieven en didactische varianten mogen met AI worden gemaakt, maar technisch belangrijke details worden altijd gecontroleerd tegen echte referentiebeelden en officiële documentatie.

Zie:

```text
assets/reference-library/README.md
```

---

## 21. Review checklist

Controleer vóór een afbeelding als definitief wordt beschouwd:

### Didactiek

- [ ] is binnen enkele seconden duidelijk wat de afbeelding uitlegt?
- [ ] staat er maar één hoofdconcept centraal?
- [ ] ondersteunt het beeld de les daadwerkelijk?
- [ ] klopt het technisch?

### Consistentie

- [ ] sluit de stijl aan op eerdere cursusafbeeldingen?
- [ ] zijn vaste kleuren en pijlen hetzelfde gebruikt?
- [ ] is de Crazyflie-orientatie consistent?
- [ ] gebruikt de afbeelding de afgesproken typografie?

### Saxion

- [ ] komt Saxion-groen terug waar dit logisch is?
- [ ] is een eventueel Saxion-logo een officieel bestand?
- [ ] is het logo niet aangepast?
- [ ] blijft de bounding box vrij?
- [ ] volgt een formele layout waar mogelijk het 1/3-stramien?

### Bestand

- [ ] bestandsnaam volgens conventie?
- [ ] goede resolutie?
- [ ] juiste verhouding?
- [ ] opgeslagen bij de juiste les of in shared assets?

---

## 22. Belangrijk uitgangspunt

> **We maken geen afbeeldingen om de cursus mooier te maken. We maken afbeeldingen om iets sneller, duidelijker en beter begrijpelijk te maken.**

Saxion zorgt voor de herkenbare basis. De technische visual language zorgt ervoor dat studenten door de hele cursus dezelfde visuele logica leren herkennen.
