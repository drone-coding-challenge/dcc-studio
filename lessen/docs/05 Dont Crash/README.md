# Level 4 - Don't Crash

> **Missie:** laat de drone voor een obstakel stoppen op basis van zijn eigen meting.
>
> **Kern:** circa 50 minuten. Eerst zonder motoren en in de simulator; fysieke vlucht alleen na vrijgave.

## Lesontwikkeling - alleen voor docent/ontwikkelaar

**Status:** DRAFT / TODO, 1 december 2026. **Hardwaretest:** nog niet uitgevoerd.
- [ ] Valideer SDK en bounded runner, motoruitgang, stop/landing, tijdslimieten, linkverlies en noodstop onafhankelijk van studentcode.
- [ ] Meet sensorvertraging, geldigheid, afremweg en veilige marge met de gekozen wand, vloer, snelheid en firmware. De voorbeeldgrens is geen goedgekeurde vluchtlimiet.
- [ ] Test afwezigheid van data, sensorfout, overschrijding van tijd en afwijkend gedrag in simulator en onder gecontroleerde fysieke omstandigheden.
- [ ] Valideer lesmetadata, vaste hints, offline werking, tweede docent en beginnerpilot.

Testlog: nog geen testresultaten. De les is geen toestemming om ongeteste code op hardware uit te voeren.

## Metadata

```yaml
title: "Level 4 - Don't Crash"
level: 4
status: draft
duration: "50 min kern"
```

# Studentles

## 1. Doel van deze les

Na deze les kun je:
- met een vergelijking en een `if/else`-statement een beslissing programmeren;
- uitleggen waarom een autonome robot steeds opnieuw meet, beslist en reageert;
- een begrensd programma aanpassen zodat het vóór een obstakel stopt, met hulp van een gevalideerde vlieginterface.

## 2. Wat ga je maken?

Een drone die alleen maar vooruit vliegt weet niet wanneer hij moet stoppen. In deze les voeg je een regel toe: als de afstand te klein wordt, stop dan. Je maakt kennis met de basis van autonomie.

## 3. Benodigdheden

Je set uit Level 3, een lokaal simulatorvoorbeeld, een grote matte wand of testobstakel in een door de docent afgebakende omgeving. De docent bepaalt de veilige snelheid, afstand, duur en stopmarge.

> **Ontwerpstatus:** de voorbeelden met `distance()`, `move()` en andere vluchtfuncties beschrijven de geplande Easy Mode. De gewone Python-voorbeelden werken zonder drone. Gebruik fysieke oefeningen pas na vrijgave van een versie met geteste SDK, onafhankelijke veiligheid en betrouwbare sensordata.

## 4. Safety check

- [ ] Controleer je eigen set, accu, prop guards, deck en noodstop.
- [ ] Gebruik de simulator voor foutgevallen en veranderende grenswaarden.
- [ ] Een echte proef vindt plaats met voldoende vrije ruimte, een duidelijke wand en toezicht; niemand fungeert als obstakel.
- [ ] Bevestig het fysieke uitvoerdoel en de door de docent vastgestelde limieten.
- [ ] Stop bij ontbrekende meting, afwijkend gedrag of aanwijzing van de docent.

Studentcode is geen veiligheidsvoorziening. De onafhankelijke runner moet bij een fout of time-out veilig stoppen en afhandelen; de docent blijft verantwoordelijk voor de vlucht. Verklein nooit een fysieke veiligheidsmarge om een challenge te winnen.

## 5. Nieuwe Python

### Een vergelijking is een vraag

```python
# Gewone Python
front = 0.8
limit = 0.5
print(front < limit)
```

Is 0,8 kleiner dan 0,5? Python antwoordt `False`. Verander `front` naar `0.4`: nu krijg je `True`. Zo'n waarde heet een boolean. Met `<=` neem je ook gelijkheid mee.

### Als dit, anders dat

```python
# Gewone Python
front = 0.4
limit = 0.5

if front <= limit:
    print("STOP")
else:
    print("VOORUIT")
```

De dubbele punt kondigt een blok aan. De inspringing (vier spaties) laat zien welke regels bij een keuze horen. Python voert één van de twee takken uit.

### Herhaling

Een computer kan dezelfde opdracht meerdere keren uitvoeren. `for` en `range()` geven hier een vooraf begrensd aantal herhalingen:

```python
# Gewone Python
for step in range(3):
    print("Meet opnieuw")
```

Python drukt de tekst drie keer af. `break` beëindigt de herhaling eerder. Je hoeft nog geen andere soorten loops te kennen.

## 6. Nieuwe drone- en roboticaconcepten

```text
METEN → BESLISSEN → REAGEREN
  ↑                    │
  └──── HERHALEN ──────┘
```

Een grenswaarde (threshold) is een afgesproken waarde waarop het gedrag verandert. Een drone die beweegt heeft tijd nodig om af te remmen. Een afstandssensor geeft bovendien niet altijd geldige, actuele informatie. Daarom is een enkele vergelijking niet voldoende als veiligheidsregeling.

## 7. Eerst voorspellen

Gebruik de [grenswaardevisualisatie](../../interactives/lesson-lab.html#threshold). Kies een afstand boven, precies op en onder de grens. Voorspel de uitkomst voordat je naar de kleur en tekst kijkt. Wat zou de robot moeten doen wanneer er geen meetwaarde is?

## 8. Lesmateriaal

### Stap 1 - Een beslissing zonder drone (8 min)

Voer de vergelijking en `if/else` uit sectie 5 uit. Probeer drie waarden, waaronder gelijkheid. Laat de console de uitkomst zien. De grenswaarde in deze rekenoefening is alleen een voorbeeld.

### Stap 2 - Omgaan met ontbrekende informatie (7 min)

```python
# Gewone Python
front = None
limit = 0.5

if front is None:
    print("ONBEKEND - STOP")
elif front <= limit:
    print("STOP")
else:
    print("VOORUIT")
```

`is None` test of de waarde ontbreekt. `elif` betekent: als de eerste voorwaarde niet geldt, controleer deze volgende voorwaarde. De volgorde is belangrijk: pas wanneer er een geldige afstand is, kun je een getal vergelijken. In de volgende les gaan we uitgebreider met `elif` werken.

### Stap 3 - Herhaald meten en beslissen (10 min)

```python
# Gewone Python: nagebootste meetreeks
measurements = [0.9, 0.7, 0.5, 0.3]
limit = 0.5

for front in measurements:
    print("Afstand:", front)
    if front is None:
        print("ONBEKEND - STOP")
        break
    if front <= limit:
        print("STOP")
        break
    print("VOORUIT")
```

Je kunt dit ook openen als [offline Python-oefening](../../code/examples/level-04-decisions.py), zonder drone.

Een lijst tussen vierkante haken bevat hier vooraf gemaakte metingen. De loop gebruikt telkens de volgende waarde. Zodra de grens bereikt is, stopt de loop. Waarom zie je 0,3 niet meer? Vervang één waarde door `None` en voorspel de uitvoer. In Level 6 leer je zelf waarden aan een lijst toe te voegen.

### Stap 4 - Van een beslissing naar gedrag (12 min)

De echte sensor moet bij iedere herhaling opnieuw worden gelezen. De toegestane vlieginterface voert alleen korte, begrensde bewegingen uit; daarna wordt opnieuw gemeten. In het lesvoorbeeld zijn de grens, stapduur en snelheid docentconfiguratie, geen vrij te kiezen fysieke limieten.

```text
stijg op
herhaal maximaal het afgesproken aantal stappen:
    lees actuele afstand
    bij onbekende afstand of te kleine afstand: stop en beëindig de beweging
    anders: beweeg één korte goedgekeurde stap
stop en land volgens de gevalideerde procedure
```

Open het door de docent vrijgegeven startvoorbeeld in Studio. Lokaliseer de sensorwaarde, de voorwaarde en de loop. Verander eerst in simulatie de grens en voorspel het effect. De simulator moet foutgevallen kunnen aanbieden. Gebruik nooit een oneindige loop of een lang voorwaarts commando zonder opnieuw te meten. De veilige afhandeling bij een uitzondering wordt door de SDK/runner gegarandeerd voordat een hardwareversie wordt vrijgegeven.

### Stap 5 - Vergelijk verwachting en werkelijkheid (5 min)

Observeer de gemeten afstand op het moment van stoppen. Een echte drone kan nog een stukje doorbewegen. Bespreek waarom (vertraging, afremmen, meetruis). De docent bepaalt of een fysieke demonstratie verantwoord is; bij onvoldoende tijd of onbetrouwbare data blijft de proef gesimuleerd.

## 9. Checkpoint

- [ ] Ik begrijp `True`, `False`, `if/else` en inspringing.
- [ ] Ik kan uitleggen waarom de sensor steeds opnieuw wordt gelezen.
- [ ] Ik behandel onbekende data als onzeker, niet als vrije ruimte.

## 10. Opdracht

Pas de beslissing in het startvoorbeeld aan zodat de robot stopt bij de gekozen simulatiedrempel. Test minimaal drie gevallen: vrije ruimte, grens bereikt, ontbrekende meting. Leg uit waarom dezelfde code niet zonder fysieke validatie een botsing kan garanderen te voorkomen.

## 11. Experimenteer

Vergelijk in de simulator twee grenswaarden. Welke drone stopt eerder? Welke invloed heeft een grotere bewegingsstap? Houd de fysieke instellingen ongewijzigd.

## 12. Verdieping (optioneel)

### Extra Challenge - Keep Your Distance

Ontwerp gedrag dat een gewenste afstand tot een wand probeert te houden: te dichtbij betekent stoppen, te ver betekent een beperkte beweging in de juiste richting. Gebruik een kleine bandbreedte om voortdurend wisselen van gedrag te voorkomen. Test eerst uitsluitend in simulatie; fysieke uitvoering vereist afzonderlijke validatie.

### Advanced Challenge - Stay in the Middle

Vergelijk twee zijafstanden en bepaal welke zijde meer ruimte heeft. Ontwerp een regel die de robot in het midden van een eenvoudige virtuele gang probeert te houden. Wat doe je bij een ongeldige zijmeting? Gebruik de simulator, geen echte nauwe gang.

## 13. Core Mission - Don't Crash (8 min)

Laat het begeleide programma een obstakel detecteren en vóór de afgesproken grenszone stoppen. Toon in de simulator ook wat er gebeurt bij ontbrekende data. De docent kan daarna een vrijgegeven fysieke proef begeleiden.

**Geslaagd wanneer:** de beslissing klopt boven, op en onder de grens; ongeldige data en de begrensde loop worden correct afgehandeld; je kunt het gedrag verklaren. Bij de fysieke proef blijft de drone buiten de door de docent gevalideerde stopzone en landt veilig. Leg fysieke en gesimuleerde resultaten apart vast.

## 14. Resultaat

Je robot voert niet alleen een vaste reeks commando's uit, maar gebruikt meetgegevens om zijn gedrag te veranderen. Je hebt een eerste autonomiekring geprogrammeerd.

## 15. Check jezelf

1. Waarom is één sensoraflezing onvoldoende tijdens een beweging?
2. Wat betekent de inspringing na `if`?
3. Wat doet `break`?
4. Waarom is onbekende meetdata geen vrije ruimte?

## 16. Problemen oplossen

Lees de foutmelding en controleer de inspringing en dubbele punten. Test de logica eerst met vaste waarden, niet met een vliegende drone. Bij een sensor- of vluchtfout stop je en vraag je de docent. Praktijkproblemen worden na pilots aangevuld.

## 17. Volgende level

In [Level 5 - Obstacle Avoidance](../06%20Obstacle%20Avoidance/README.md) leert de robot na het stoppen een andere route te volgen.
