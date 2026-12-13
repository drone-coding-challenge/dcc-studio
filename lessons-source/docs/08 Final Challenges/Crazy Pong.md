# Final Challenge A - Crazy Pong

> **Missie:** maak een virtuele en later eventueel fysieke vliegende Pong-bal die reageert op de grenzen van zijn speelveld.

**Status:** DRAFT / TODO. De eerste versie gebruikt een begrensde simulatoromgeving. Fysieke spelopstelling, sensoren, stopafstand, spelregels en runner moeten vóór echt gebruik worden gevalideerd. Geen spelers, handen of paddles van personen in een actieve vliegzone.

## 1. Doel

Je gebruikt snelheid, richting, voorwaarden, herhaling en sensoren om een robot een eenvoudig spel te laten spelen. Een geslaagde kern laat zien dat je begrijpt hoe een robot op gebeurtenissen reageert.

## 2. Het spel

De drone beweegt in een rechthoekig speelveld. In een gewone Pong-game kaatst een bal terug bij een wand. Onze drone moet al vóór een fysieke wand van richting veranderen. Hij botst nooit bewust.

```text
┌──────────────────────┐
│        ↗             │
A    DRONE       ↘     B
│                      │
└──────────────────────┘
```

A en B zijn virtuele doelzones. De simulator toont de wand en de afgesproken detectiezone. Een punt telt op basis van een virtuele doelgebeurtenis, niet doordat een drone tegen iets aan vliegt.

## 3. Bouw je kern stap voor stap

### Fase 1 - Begrijp de beweging

Gebruik de vectorvisualisatie uit Level 2. Voorspel wat er gebeurt met de vliegrichting wanneer je het teken van één snelheidscomponent omkeert. Kies een klein speelveld en teken twee verwachte routes. Leg uit waarom een vector in de kaart niet zomaar gelijk is aan een vector in het droneframe.

### Fase 2 - Maak één spelregel

Start met een robot die in de simulator tussen twee virtuele grenszones beweegt. Gebruik de bekende voorwaarden en begrensde loop uit Level 4. Bedenk wanneer de robot moet stoppen of van richting moet veranderen. De starter biedt sensoraflezing, tijdlimiet en toegestane beweging; jij maakt de keuze. Bij ongeldige data stopt de robot.

### Fase 3 - Voeg speltoestanden toe

Teken een state machine met minimaal START, PLAYING, POINT en FINISHED. Maak eerst een regel voor een virtuele doelzone, laat de score in de console zien en beëindig de ronde gecontroleerd. De docent levert het gevalideerde simulator-startvoorbeeld; schrijf de spelregel zelf. Een nieuwe ronde begint alleen bewust via de normale bediening.

### Fase 4 - Test

Test een normale grensreactie, een doelgebeurtenis en een ontbrekende meting. Gebruik een korte begrensde speelduur. Noteer wat je voorspelde en wat de robot deed. Verbeter één regel. De docent kan alleen bij een gevalideerde set een beperkte demonstratie met statische obstakels of virtuele zones toestaan.

## 4. Core Mission

Laat de drone gesimuleerd herhaald op twee grenszones reageren, toon één scoregebeurtenis en beëindig de ronde zonder contact of grensoverschrijding. Toon welke regel verantwoordelijk is voor de richting en welke regel de ronde beëindigt.

**Succescriteria:** minimaal twee reacties zonder botsing in de simulator, herkenbare scoregebeurtenis, eindige missie, veilige afhandeling van ontbrekende data en een eigen uitleg. Fysieke prestatie wordt afzonderlijk vastgesteld.

## 5. Verdieping (optioneel)

### Extra Challenge - Two Dimensions

Voeg de andere bewegingscomponent en twee extra grenszones toe. Keer alleen de component om die bij de betreffende grens hoort; gebruik een vast, correct geïnterpreteerd referentiekader. Test hoekgevallen in simulatie.

### Advanced Challenge - Match

Voeg meerdere rondes, scorelimiet, gecontroleerde reset of virtuele paddles toe. Gebruik een begrensde state machine en test dat een reset geen fysieke vlucht automatisch start.

## 6. Hulp van Buzz

- Welke snelheidscomponent moet veranderen bij deze grens?
- Welke informatie ontbreekt als de sensor geen bruikbare waarde geeft?
- In welke state hoort de robot te zijn wanneer een punt is gescoord?

Buzz geeft geen volledige oplossing of vluchtgoedkeuring.

## 7. Reflectie

Leg uit wat jouw drone zelf beslist, wat de speler bepaalt en wat de veiligheidslaag onafhankelijk van jouw code moet doen. Wat veranderde tussen de eerste en laatste versie?
