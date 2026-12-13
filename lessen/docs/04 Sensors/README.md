# Level 3 - See Without a Camera

> **Missie:** ontdek hoe een robot zijn omgeving kan waarnemen zonder camera.
>
> **Kern:** circa 30 minuten. Alle fysieke metingen in deze les gebeuren met motoren uit.

## Lesontwikkeling - alleen voor docent/ontwikkelaar

**Status:** DRAFT / TODO, 1 december 2026. Hardwaretest: niet uitgevoerd.
- [ ] Multi-ranger deck, sensorlabels, bereik, eenheden, geldigheid en tijdigheid op cursusset valideren.
- [ ] Sensorinterface in Easy Mode en simulator toetsen; geen oude of ontbrekende meting als vrije ruimte behandelen.
- [ ] Offline visualisatie en hints koppelen; test tweede persoon en beginnerpilot.
- [ ] Controleer montage met Level 0-handleiding; uitsluitend docent voegt deck vooraf toe als nodig.

Testlog: geen tests. Alle fysieke, offline en softwarevalidatie staat open; COURSE READY vereist een gevalideerde release.

## Metadata

```yaml
title: "Level 3 - See Without a Camera"
level: 3
status: draft
duration: "30 min kern"
```

# Studentles

## 1. Doel van deze les

Na deze les kun je:
- uitleggen hoe een robot afstandsinformatie uit de omgeving krijgt;
- meetwaarden uitlezen, interpreteren en herkennen wanneer een meting ontbreekt;
- aan de sensorwaarden aflezen in welke richting een obstakel staat.

## 2. Wat ga je maken?

In de vorige les gaf je de drone instructies zonder dat hij wist wat er om hem heen gebeurde. Nu maak je een klein meetinstrument: een dashboard of console die aangeeft wat de drone in verschillende richtingen meet.

## 3. Benodigdheden

Crazyflie met Flow deck v2 en Multi-ranger deck, Crazyradio 2.0, DCC Studio, een mat testobject en een tafel. De docent controleert de deckcombinatie. Geen vlucht nodig.

> **Ontwerpstatus:** `distance(direction)` is een beoogde Easy Mode-functie die een actuele afstand in meter of `None` teruggeeft. Gebruik de sensorvoorbeelden alleen met een gevalideerde release. Gewone Python-oefeningen hieronder zijn onafhankelijk van de drone.

## 4. Safety check

- [ ] De drone staat stabiel op tafel; motoren blijven uit. Gebruik geen motor- of vluchtcommando's.
- [ ] Het deck is vóór inschakelen gemonteerd en door de docent gecontroleerd.
- [ ] Je gebruikt uitsluitend de toegewezen set.
- [ ] Je houdt vingers weg van propellers en gebruikt het afgesproken testobject.

## 5. Nieuwe Python

`print()` laat een waarde zien in de console. In Level 2 gaf jij een variabele een vaste waarde; nu komt de waarde uit een sensor. `None` betekent dat er geen bruikbare waarde is. Het is niet hetzelfde als 0 of een grote afstand.

## 6. Nieuwe drone- en roboticaconcepten

Een sensor zet iets uit de fysieke wereld om in informatie. De Multi-ranger gebruikt afstandssensoren die via lichtmetingen een afstand proberen te bepalen. De vijf richtingen zijn voor, achter, links, rechts en boven. De neerwaartse sensor van de Flow deck v2 hoort niet bij deze vijf.

```text
                  FRONT
                    ↑
           LEFT ← DRONE → RIGHT
                    ↓
                   BACK

         UP: loodrecht omhoog
```

Een afstandssensor ziet een beperkt gebied, geen complete foto. Het meetbereik, materiaal, hoek, licht en geometrie beïnvloeden de meting. Een kleine paal of schuin oppervlak kan anders worden gezien dan een grote matte wand. Geen obstakel gemeten betekent niet dat de omgeving vrij is.

## 7. Eerst voorspellen

Houd het testobject voor de neus van de stilstaande drone. Welke waarde verandert? Wat denk je dat gebeurt wanneer je het object verder weg plaatst? Bekijk de [sensorvisualisatie](../../interactives/lesson-lab.html#sensors).

## 8. Lesmateriaal

### Stap 1 - Leer de vijf richtingen kennen (5 min)

Zoek de voorkant van de drone. Wijs de vijf sensorrichtingen aan. Vergelijk met de weergave in Studio. Beweeg het object langzaam in één richting en bekijk de live waarden. Draai de drone op tafel alleen als dit veilig is; de sensorlabels blijven aan de drone vastzitten.

### Stap 2 - Lees een waarde met Python (7 min)

```python
# Gewone Python: voorbeeldmeting in meter
front = 0.42
print(front)
```

Wat verschijnt in de console? 0,42 meter is 42 centimeter. Een getal is geen tekst; Python kan ermee rekenen. Gebruik een punt voor decimalen.

```python
# Easy Mode-ontwerpcode, motoren uit
front = distance("front")
print(front)
```

De tekst tussen aanhalingstekens geeft aan welke sensor wordt gelezen. De waarde is een momentopname. Beweeg het object en lees opnieuw; de variabele verandert niet vanzelf wanneer je een oude momentopname bewaart.

### Stap 3 - Meet in meerdere richtingen (7 min)

```python
# Easy Mode-ontwerpcode
front = distance("front")
left = distance("left")
right = distance("right")
print("Voor:", front)
print("Links:", left)
print("Rechts:", right)
```

Met meerdere argumenten kan `print()` een label en een getal tegelijk tonen. Voeg zelf een andere sensorrichting toe. Laat een medestudent het object aan een andere kant houden en wijs zonder naar de drone te kijken de gemeten richting aan.

### Stap 4 - Niet iedere meting is perfect (5 min)

Vergelijk dezelfde afstand een paar keer. Je kunt verschillende waarden zien terwijl het object stil blijft. Dat noemen we meetruis. Kijk ook naar wat Studio toont als er geen geldige meting beschikbaar is.

```python
# Gewone Python
front = None
print(front)
```

Probeer geen berekening met `None`. Bij Level 4 leren we eerst controleren of een afstand bruikbaar is voordat we een beslissing nemen. Vraag bij twijfel aan de docent.

## 9. Checkpoint

- [ ] Ik ken de vijf sensorrichtingen.
- [ ] Ik kan een waarde in de console afdrukken en de eenheid uitleggen.
- [ ] Ik begrijp het verschil tussen een getal en een ontbrekende meting.

## 10. Opdracht

Voorspel de verandering in de meetwaarden als een object eerst voor en daarna links van de drone staat. Gebruik het sensordashboard en je eigen consolelabels om dit te toetsen.

## 11. Experimenteer

Vergelijk twee afstanden van hetzelfde object. Zijn de waarden exact gelijk wanneer je opnieuw meet? Noteer de waarneming. Houd de drone stil en gebruik geen vliegende test.

## 12. Verdieping (optioneel)

### Extra Challenge - Vergelijk afstanden

Lees links en rechts. Bereken in gewone Python het verschil van twee geldige voorbeeldwaarden, bijvoorbeeld `left - right`. Wat betekent een positieve of negatieve uitkomst? Test geen berekening met `None`.

### Advanced Challenge - Waar is de meeste ruimte?

Maak een overzicht van drie geldige meetwaarden en bepaal welke richting de grootste afstand heeft. Leg uit waarom een ontbrekende meting geen veilige richting oplevert. Optioneel: probeer `max()` met een lijst van bekende, geldige voorbeeldwaarden. Geen vliegactie.

## 13. Core Mission - Sensor Detective (6 min)

Laat een medestudent drie keer een object op een door de docent gekozen positie plaatsen, zonder dat jij de positie ziet. Gebruik console of dashboard om de richting te benoemen. Leg bij twijfel uit welke meting ontbreekt of waarom de gegevens geen eenduidige richting geven.

**Geslaagd wanneer:** je kunt de richting afleiden uit bruikbare metingen, de waarden benoemen in meter en uitleggen waarom een sensor soms geen bruikbare informatie geeft. In simulatie kan dezelfde opdracht met een virtueel object worden geoefend.

## 14. Resultaat

Je drone hoeft geen camera te hebben om informatie over zijn omgeving te verzamelen. Je kunt die informatie als Python-variabele gebruiken.

## 15. Check jezelf

1. Wat is het verschil tussen `0.4` en `None`?
2. Waarom lees je een sensor opnieuw uit?
3. Waarom kun je uit één afstandsmeting geen complete kaart maken?

## 16. Problemen oplossen

Controleer of de juiste set en het deck herkend worden. Meld ontbrekende metingen; gebruik ze nooit als bewijs dat een richting veilig is. Specifieke storingen worden na pilots opgenomen.

## 17. Volgende level

In [Level 4 - Don't Crash](../05%20Dont%20Crash/README.md) gebruik je een meting om de drone te laten beslissen wat hij moet doen.
