# Level 6 - Explore the Unknown

> **Missie:** ontdek hoe een robot met losse meetgegevens een eenvoudige kaart van zijn omgeving maakt.
>
> **Kern:** circa 25 minuten. Gebruik een voorbereid mappingvoorbeeld, geen zelfstandig SLAM-algoritme.

## Lesontwikkeling - alleen voor docent/ontwikkelaar

**Status:** DRAFT / TODO, 1 december 2026. Hardwaretest: niet uitgevoerd.
- [ ] Valideer pose, sensoreenheden, referentiekader, tijdsynchronisatie en datageldigheid.
- [ ] Maak een kleine opgenomen dataset en een geteste mappingdemonstratie beschikbaar in de offline release.
- [ ] Valideer begrensde voorbeeldmissie en veilige afhandeling bij sensor- of positioneringsfouten.
- [ ] Test rendering, simulator, printalternatief, tweede docent en beginnerspilot. Geen volledige SLAM-claim.

Testlog: geen tests. Gebruik opgenomen oefendata als de fysieke mappingproef niet vrijgegeven is.

## Metadata

```yaml
title: "Level 6 - Explore the Unknown"
level: 6
status: draft
duration: "25 min kern"
```

# Studentles

## 1. Doel van deze les

Na deze les kun je:
- uitleggen waarom een robot zowel zijn positie als afstandsmetingen nodig heeft om een kaart te maken;
- een kleine lijst met meetgegevens lezen en uitbreiden;
- verklaren waarom een gemaakte kaart kan afwijken van de werkelijke ruimte.

## 2. Wat ga je maken?

Je maakt een eenvoudige puntenkaart uit verzamelde meetgegevens. Je hoeft het mappingalgoritme niet zelf te schrijven. Studio heeft uiteindelijk een voorbereid voorbeeld waarmee je een kleine ruimte kunt meten en een kaart kunt bekijken.

## 3. Benodigdheden

DCC Studio, de set uit Level 5 als een fysieke demonstratie wordt vrijgegeven, een kleine afgebakende ruimte of simulator en de [mappingvisualisatie](../../interactives/lesson-lab.html#mapping). De gewone Python-oefeningen werken zonder drone.

> **Ontwerpstatus:** de mapping en explorer in Studio bestaan als prototype, maar deze leskoppeling, leerling-SDK en fysieke voorbeeldmissie zijn niet gevalideerd. Gebruik de oefendata of simulator totdat de docent een passende release heeft bevestigd.

## 4. Safety check

- [ ] Bij hardware: controleer eigen set, decks, accu, prop guards, vloer, vliegzone en noodstop.
- [ ] Gebruik alleen de voorbereide begrensde missie. Geen onbekende ruimtes met mensen of onverwachte objecten.
- [ ] Bij onbetrouwbare positie, sensorinformatie of afwijkend gedrag: stop volgens de procedure.
- [ ] Een kaart is informatie, geen bewijs dat een route veilig is.

## 5. Nieuwe Python

Een lijst is een verzameling waarden. Met `append()` voeg je iets toe. `len()` geeft het aantal elementen.

```python
# Gewone Python
distances = [0.8, 0.6]
distances.append(0.5)
print(distances)
print(len(distances))
```

Verander de toegevoegde waarde en voorspel de uitvoer. Een log is een overzicht van gemeten informatie dat je later kunt onderzoeken.

## 6. Nieuwe drone- en roboticaconcepten

Een kaart bestaat uit punten op bekende plaatsen. Als de drone een afstand van 0,5 meter vóór zich meet, weet hij nog niet waar die wand op een kaart staat. Daarvoor moet hij ook weten waar hij zelf is en welke kant hij op kijkt.

Coördinaten geven een positie op een kaart aan. Voor deze oefening gebruiken we een vast wereldassenstelsel: x naar boven in het getekende bovenaanzicht, y naar links. De neus wijst in de positieve x-richting. In een echte vlucht verandert de neusoriëntatie; het mappingalgoritme moet daarom sensorrichtingen omrekenen naar het wereldassenstelsel.

```text
     +x
      ↑
      ● obstakelpunt
      │ afstand
      ▲ drone (x, y)
      └────────────
 +y ←
```

De Flow deck v2 helpt beweging schatten. Die schatting kan na verloop van tijd steeds verder afwijken (drift). De Multi-ranger meet maar in enkele richtingen. Een puntenkaart kan daardoor gaten of vervormingen bevatten.

Dit noemen we hier **exploratie en mapping**, niet volwaardige SLAM. SLAM probeert positie en kaart tegelijkertijd te schatten en te verbeteren. Dat is een volgende stap.

## 7. Eerst voorspellen

Stel de drone op x = 0,3 m en y = 0,0 m, met de neus naar +x. De afstand naar voren is 0,5 m. Waar komt het obstakelpunt? Verplaats de drone en pas opnieuw dezelfde meetregel toe.

## 8. Lesmateriaal

### Stap 1 - Van afstand naar kaartpunt (6 min)

```python
# Gewone Python: vereenvoudigd voorbeeld, neus langs +x
x = 0.3
y = 0.0
front = 0.5

wall_x = x + front
wall_y = y
print(wall_x, wall_y)
```

Je telt de afstand op bij de x-positie. Dit werkt in dit specifieke voorbeeld omdat de drone niet is gedraaid. Gebruik het niet als algemeen mappingalgoritme. Verander x en front en voorspel de uitkomst.

### Stap 2 - Bewaar meerdere punten (6 min)

```python
# Gewone Python: punten uit oefendata
points = []
points.append((0.8, 0.0))
points.append((0.8, 0.2))
points.append((0.8, 0.4))
print(points)
print(len(points))
```

Een aanvullende [offline Python-oefening](../../code/examples/level-06-map-points.py) combineert de berekening uit stap 1 met een lijst. Bekijk die als je wilt zien hoe meerdere geldige metingen worden omgezet in punten.

Een paar waarden tussen haakjes is een tuple: hier de x- en y-coördinaat van één punt. De lijst bevat meerdere punten. Zet ze op een ruitjespapier. Welke vorm herken je? Voeg zelf een punt toe. Een ontbrekende meting wordt niet als obstakelpunt op nul opgeslagen.

### Stap 3 - Bekijk een kaart ontstaan (5 min)

Open de [mappingvisualisatie](../../interactives/lesson-lab.html#mapping). Voeg geleidelijk meetpunten toe. Verander de gesimuleerde drift en vergelijk de kaart met de echte contour in de afbeelding. Hoe herken je de wand? Waar zie je afwijkingen?

De conceptvisualisatie rekent met fictieve meetpunten; de volledige simulator verwerkt studentgedrag. Als de docent de mappingdemonstratie heeft vrijgegeven, bekijk dan een live of opgenomen kaart en vergelijk deze met de opstelling.

## 9. Checkpoint

- [ ] Ik begrijp dat afstand, positie en richting samen een kaartpunt bepalen.
- [ ] Ik kan een punt toevoegen aan een lijst.
- [ ] Ik kan verklaren waarom een kaart niet perfect is.

## 10. Opdracht

Voeg met behulp van de oefendata minimaal drie punten toe. Vergelijk met de puntenkaart. Pas één meting aan en verklaar het verschil. Open het voorbereide Studio-voorbeeld wanneer beschikbaar en wijzig in simulatie één vrijgegeven instelling of zoekpatroon.

## 11. Experimenteer

Zet drift in de visualisatie op nul en daarna hoger. Welke kaart komt dichter bij de verwachte contour? Leg uit waarom een werkelijke robot niet altijd zijn precieze positie weet.

## 12. Verdieping (optioneel)

### Extra Challenge - Compare Search Patterns

Vergelijk in de simulator een eenvoudige rasterroute met een langs-de-wand-route uit de voorbereide voorbeelden. Welke delen worden gemeten? Welke gaten blijven over? Kies een patroon en onderbouw je keuze. Geen zelfstandig algoritme vereist.

### Advanced Challenge - Find Your Way Back

Markeer de startpositie en vergelijk die na een gesimuleerde verkenning met de geschatte eindpositie. Onderzoek of je terug kunt keren naar het startgebied met de voorbereide navigatie. Leg uit waarom drift en een onvolledige kaart terugkeer onzeker maken. Geen verplichte fysieke terugkeer.

## 13. Core Mission - Make a Map (8 min)

Verzamel of gebruik een voorbereide kleine set positie- en afstandsmetingen. Toon een herkenbare puntenkaart in Studio of met het offline oefenvoorbeeld. Leg uit welke informatie nodig was en waardoor een afwijking ontstaat. Een docent kan een vrijgegeven fysieke demonstratie tonen; de student hoeft geen nieuwe autonome missie te programmeren.

**Geslaagd wanneer:** je kunt minstens één kaartpunt uit positie plus afstand verklaren, meetpunten bewaren en een kaart lezen; je benoemt minstens één beperking. Noteer of de data gesimuleerd, opgenomen of live gemeten zijn.

## 14. Resultaat

Je hebt ervaren hoe een robot beweegt, meet, beslissingen neemt en informatie over zijn omgeving verzamelt. Dat is de basis van autonome robotica.

## 15. Check jezelf

1. Waarom is een afstand alleen niet genoeg om een kaart te maken?
2. Wat doet `append()`?
3. Wat is drift?
4. Is deze puntenkaart hetzelfde als volwaardige SLAM?

## 16. Problemen oplossen

Bij een onverwachte kaart controleer je de eenheden, referentierichtingen en herkomst van de data. Een ongeldige meting hoort niet als obstakelpunt te verschijnen. Test met oefendata en raadpleeg de docent bij fysieke problemen.

## 17. Volgende stap

De basiscursus is afgerond. Leg in eigen woorden uit hoe de drone van handbesturing naar autonoom gedrag is gegaan. In de aanvullende [Final Challenges](../08%20Final%20Challenges/README.md) combineer je deze kennis in één eigen toepassing.
