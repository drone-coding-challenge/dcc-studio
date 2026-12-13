# Final Challenge B - Autonomous Room Explorer

> **Missie:** laat een robot een kleine ruimte onderzoeken, metingen verzamelen en een kaart tonen.

**Status:** DRAFT / TODO. Een volledige autonome explorer en SLAM zijn geen vereisten. Een echte proef gebruikt een vooraf gecontroleerde, afgebakende opstelling en een gevalideerd startvoorbeeld met een onafhankelijke veiligheidslaag.

## 1. Doel

Je combineert beweging, herhaalde sensormetingen, beslisregels en data. Je begrijpt hoe een robot een representatie van de omgeving opbouwt en waarom die representatie onzeker is.

## 2. De missie

Na één bewuste start voert de robot een begrensde missie uit:

```text
START → VERKEN → MEET → BEWAAR → STOP → LAND → TOON KAART
```

De robot hoeft niet ieder deel van de ruimte te bereiken. De kaart hoeft niet exact te zijn. Het doel is een verklaarbare kleine toepassing.

## 3. Bouw je kern stap voor stap

### Fase 1 - Plan een eenvoudig zoekpatroon

Kies uit een voorbereid raster of een langs-de-wand-route in de simulator. Teken waar de robot meet. Bedenk welke delen van de ruimte misschien niet worden gezien. Gebruik Level 5 voor het verschil tussen een route volgen en een obstakelreactie.

### Fase 2 - Bewaar informatie

Gebruik de Level 6-lijsten en het voorbereide mappingvoorbeeld. Herken de pose, sensormeting, geldigheid en kaartpunt. Voeg met een eigen kleine wijziging informatie toe aan een log of overzicht. Gebruik alleen geldige, actuele meetwaarden; een onbekende waarde levert geen kaartpunt op.

### Fase 3 - Reageer en beëindig

Gebruik een bekende beslisregel om bij een obstakel de missie te stoppen of een gevalideerde omweg te gebruiken. Voeg een eindcriterium toe: bijvoorbeeld een vooraf begrensd aantal meetstappen of een vastgestelde maximale missieduur. Zorg dat het programma niet eindeloos blijft zoeken.

### Fase 4 - Test en vergelijk

Test de kern in de simulator met een normale opstelling en een afwijkend geval (ontbrekende meting of geblokkeerde route). Bekijk de kaart en vergelijk die met de werkelijke contour in de simulator. De docent kan daarna een beperkte echte demonstratie vrijgeven; je gebruikt dezelfde vrijgegeven code en de afgesproken fysieke grenzen.

## 4. Core Mission

Toon een korte begrensde verkenning die bruikbare meetpunten verzamelt, een herkenbaar deel van een ruimte zichtbaar maakt en gecontroleerd stopt. Wijzig zelf ten minste één keuze in zoekgedrag, dataverwerking of beëindiging.

**Succescriteria:** kaartpunten herleidbaar tot positie en afstand, minstens één verklaarde afwijking, reproduceerbaar normaal geval, duidelijke reactie op ontbrekende data en gecontroleerd einde. Fysieke proef en resultaten worden apart vastgelegd.

## 5. Verdieping (optioneel)

### Extra Challenge - Better Coverage

Vergelijk twee zoekpatronen in dezelfde simulatoromgeving. Houd missieduur en grenzen gelijk. Welke route verzamelt meer bruikbare informatie? Leg uit waarom meer meetpunten niet altijd een betere kaart betekenen.

### Advanced Challenge - Return Toward Home

Onderzoek met de voorbereide simulatornavigatie hoe de robot naar zijn geschatte startpositie kan terugkeren. Test ook positieafwijking. Laat de robot bij onbetrouwbare positie stoppen. Leg uit waarom terugkeer geen garantie is en waarom een volledige SLAM-oplossing complexer is.

## 6. Hulp van Buzz

- Welke twee soorten informatie heb je nodig voor een kaartpunt?
- Hoe weet de robot wanneer het genoeg is?
- Welke oorzaak kan verklaren dat een wand op de kaart verschuift?

Buzz ondersteunt jouw denkwerk, schrijft geen oplossing en geeft geen vluchtvrijgave.

## 7. Reflectie

Leg uit hoe jouw robot beweegt, meet, beslist, data bewaart en stopt. Wat zou je verbeteren als je meer tijd had?
