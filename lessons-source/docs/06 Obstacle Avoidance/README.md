# Level 5 - Obstacle Avoidance: A → B

> **Missie:** laat jouw drone een eenvoudige missie vervolgen nadat er een obstakel in de weg staat.
>
> **Kern:** circa 35 minuten; één vooraf bekende, afgebakende testopstelling.

## Lesontwikkeling - alleen voor docent/ontwikkelaar

**Status:** DRAFT / TODO, 1 december 2026. Hardwaretest: niet uitgevoerd.
- [ ] Ontwerp een reproduceerbare opstelling met voldoende zijruimte, zichtbare start/doelzone en gecontroleerde route.
- [ ] Valideer korte bewegingen, obstakelgeometrie, zijmeting, stopmarge, drift en veilige afbreekroute.
- [ ] Lever een vrijgegeven begeleid startvoorbeeld; test timeout, ongeldige data, geblokkeerde zijden en foutafhandeling.
- [ ] Koppel de visuele states en lesmetadata, test offline, met tweede docent en doelgroep.

Testlog: geen tests. Geen fysieke uitvoering totdat de docent een gevalideerde opstelling en software heeft.

## Metadata

```yaml
title: "Level 5 - Obstacle Avoidance: A → B"
level: 5
status: draft
duration: "35 min kern"
```

# Studentles

## 1. Doel van deze les

Na deze les kun je:
- meerdere voorwaarden gebruiken om tussen verschillende gedragingen te kiezen;
- uitleggen hoe een robot een missie kan opdelen in kleine toestanden (states);
- met een voorbereid programma een eenvoudig obstakel ontwijken en de route vervolgen.

## 2. Wat ga je maken?

In Level 4 stopte je drone vóór een wand. Nu wil je hem ook leren dat stoppen niet altijd het einddoel is. Soms is er een andere route mogelijk. Je drone krijgt een doel: van A naar B, met één obstakel onderweg.

## 3. Benodigdheden

De set uit Level 4, DCC Studio, een simulatoromgeving met één obstakel en een door de docent gecontroleerd vliegveld. Een voorbereide route en startcode zijn onderdeel van deze les; je schrijft geen algemene routeplanner.

> **Ontwerpstatus:** de fysieke route en SDK zijn nog niet gevalideerd. De gewone Python hieronder kun je onafhankelijk oefenen. De opdracht op hardware gebruikt uitsluitend vrijgegeven startcode.

## 4. Safety check

- [ ] Eigen set, prop guards, sensoren en noodstop gecontroleerd.
- [ ] Vliegveld en route gecontroleerd door docent; er zijn geen mensen in de vliegzone.
- [ ] Het obstakel is niet te smal voor betrouwbare detectie; de zijroute is vooraf gecontroleerd.
- [ ] Simulatie afgerond, apart akkoord voor hardware. Bij onzekerheid, ontbrekende data of een geblokkeerde route stopt het programma.

Een enkele afstandsmeting naast de drone vertelt niet of de volledige zijroute vrij is. Gebruik de meting alleen als onderdeel van een vooraf gevalideerde missie. De basisopdracht is geen algemene garantie tegen botsingen.

## 5. Nieuwe Python

`elif` betekent: anders, als deze volgende voorwaarde klopt. Met `and` moeten beide voorwaarden waar zijn; met `or` is minstens één voldoende. Python controleert voorwaarden van boven naar beneden.

```python
# Gewone Python
front_clear = False
left_clear = True

if front_clear:
    print("Vooruit")
elif left_clear:
    print("Onderzoek zijroute")
else:
    print("Stop")
```

Deze booleans zijn didactische voorbeelden, geen werkelijk veiligheidsbewijs. Voorspel de uitvoer en verander één waarde.

## 6. Nieuwe drone- en roboticaconcepten

Een **state** is een toestand van de missie. De robot kan bijvoorbeeld vliegen, stoppen, wachten op een geldige keuze of landen. De combinatie van toestanden en voorwaarden heet een state machine.

```text
VLIEG NAAR DOEL
       ↓ obstakel
STOP EN MEET
       ↓ gevalideerde route beschikbaar
KIES OMWEG
       ↓
VOLG BEPERKTE OMWEG
       ↓
VERVOLG MISSIE
       ↓
LAND
```

Wanneer de route niet beschikbaar is of gegevens onbetrouwbaar worden, moet de missie kunnen stoppen. Je hoeft geen volledige state machine te schrijven; het doel is de structuur herkennen.

## 7. Eerst voorspellen

Bekijk de [state-visualisatie](../../interactives/lesson-lab.html#states). Wat moet er gebeuren wanneer het obstakel wordt gedetecteerd? Wat gebeurt er als zowel links als rechts geen bevestigde route beschikbaar is?

## 8. Lesmateriaal

### Stap 1 - Begrijp de opstelling (5 min)

```text
      ┌──────── omweg ────────┐
      │                       │
A ─── STOP    [ OBSTAKEL ]    └── B
```

De docent toont de voorbereide route. We gebruiken één obstakel en een bekende omweg in de basis. De robot moet reageren op het obstakel, niet blind op een vast moment draaien. Markeer de toestanden op papier.

### Stap 2 - Kies met meerdere voorwaarden (7 min)

```python
# Gewone Python, voorbeeldwaarden
front = 0.4
left = 0.9
limit = 0.5

if front is None or left is None:
    print("Onbekend - stop")
elif front <= limit and left > limit:
    print("Stop en onderzoek omweg")
elif front <= limit:
    print("Stop")
else:
    print("Vervolg")
```

Je kunt dit ook openen als [offline Python-oefening](../../code/examples/level-05-route-choice.py), zonder drone.

De waarden zijn oefendata, geen vlieggrenzen. Probeer met `None` en met twee kleine afstanden. Welke regel wordt gekozen en waarom? Een vrije zijmeting is nog geen toestemming voor een daadwerkelijke omweg.

### Stap 3 - Deel de missie op (7 min)

Open het door de docent vrijgegeven routevoorbeeld. Herken de functieaanroepen voor stoppen, korte bewegingen en landen. Wijs aan waar het programma controleert of het veilig kan doorgaan. De omweg en terugkeer naar de route zijn voorbereid; jij past een keuze of parameter in simulatie aan.

Gebruik de [routevisualisatie](../../interactives/lesson-lab.html#states) om de voortgang te voorspellen. De docent configureert de fysieke grenzen. De simulator laat ook zien wat er gebeurt bij onbekende metingen of een geblokkeerde omweg.

### Stap 4 - Test en vergelijk (6 min)

Start de missie in simulatie. Controleer of de robot vóór het obstakel stopt, een geldige omweg volgt, daarna B bereikt en landt. Test ook een geblokkeerde route: het verwachte resultaat is veilig stoppen, niet koste wat kost B bereiken. Bespreek waarom een fysieke drone kan afwijken.

## 9. Checkpoint

- [ ] Ik kan uitleggen wat `elif`, `and` en `or` doen.
- [ ] Ik herken de toestanden van de missie.
- [ ] Ik begrijp dat stoppen ook een geldige uitkomst is.

## 10. Opdracht

Wijzig in de simulatie één routekeuze of parameter van het voorbereide voorbeeld. Voorspel wat dit doet met de missie. Toon vervolgens het normale geval en het geblokkeerde geval.

## 11. Experimenteer

Welke state zou je toevoegen als de robot niet zeker weet waar hij is? Bespreek het verschil tussen een route volgen en een algemene route plannen.

## 12. Verdieping (optioneel)

### Extra Challenge - Kies links of rechts

Vergelijk in de simulator twee geldige zijmetingen én de beschikbare, vooraf gecontroleerde routes. Laat het programma een passende keuze maken. Als geen route beschikbaar is, stop. Verander de testopstelling en controleer beide keuzes.

### Advanced Challenge - Two Obstacles

Gebruik twee obstakels in de simulator. Bedenk wanneer de robot weer in de toestand 'vlieg naar doel' mag komen. Voeg een begrensde herhaling of extra state toe. Geen verplichte fysieke uitvoering of algemene routeplanner.

## 13. Core Mission - A to B (10 min)

Voer de voorbereide missie uit en pas zelf een beslisregel aan. Toon in simulatie dat een enkel obstakel wordt gedetecteerd, de omweg wordt gevolgd en de missie wordt hervat. Toon ook dat de missie afbreekt bij een geblokkeerde route. Voer maximaal één gecontroleerde fysieke proef uit als de docent deze vrijgeeft.

**Geslaagd wanneer:** je kunt de keuze en volgorde verklaren, de simulator bereikt B in het normale geval en stopt in het geblokkeerde geval. De eventuele fysieke proef bereikt de afgesproken doelzone zonder contact en landt gecontroleerd; leg dit afzonderlijk vast.

## 14. Resultaat

Je drone kan zijn oorspronkelijke missie aanpassen aan informatie onderweg. Je begrijpt het verschil tussen een losse reactie en een reeks reacties die samen een doel bereiken.

## 15. Check jezelf

1. Wat is een state?
2. Waarom kan een robot beter stoppen dan blind doorvliegen?
3. Wanneer wordt een `elif`-regel uitgevoerd?

## 16. Problemen oplossen

Controleer eerst de voorwaarden in een gewone Python-oefening. Bekijk de state waarin de missie stopt; vraag waarom de overgang niet wordt gemaakt. Bij fysieke afwijking: stop en raadpleeg de docent. Voeg specifieke praktijkproblemen pas na tests toe.

## 17. Volgende level

In [Level 6 - Explore the Unknown](../07%20Explore%20the%20Unknown/README.md) combineer je sensorinformatie met positie om een kaart te maken.
