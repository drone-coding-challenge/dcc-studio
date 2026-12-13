# Level 2 - Your First Python Flight

> **Missie:** laat jouw eigen Python-programma de Crazyflie opstijgen, bewegen en veilig landen.
>
> **Kern:** circa 40 minuten. De verdiepingsopdrachten zijn optioneel.

## Lesontwikkeling - alleen voor docent/ontwikkelaar

**Status:** DRAFT / TODO, 1 december 2026. **Hardwaretest:** nog niet uitgevoerd.

- [ ] Easy Mode SDK en simulator/hardware-pariteit valideren (zie [integratiebrief](../../instructor/Interactive%20Lesson%20Integration.md)).
- [ ] Vluchtlimieten, tijdgedrag, referentiekader, yaw en noodstop op de referentieset testen.
- [ ] Conceptvisualisaties en offline lesstappen in Studio koppelen.
- [ ] Pilot met beginners, printproef en tweede docent; tijden en fysieke succesmarges bepalen.

| Validatie | Status |
| --- | --- |
| Lesinhoud, oefeningen en coaching | Ontwerp |
| SDK, editor, simulator en echte drone | Open |
| Safety, offline gebruik en tweede persoon | Open |

Testlog: nog geen testresultaten. Pas na succesvolle hardware-, software- en doelgroepvalidatie naar COURSE READY.

## Metadata

```yaml
title: "Level 2 - Your First Python Flight"
level: 2
status: draft
duration: "40 min kern"
```

# Studentles

## 1. Doel van deze les

Na deze les kun je:
- uitleggen in welke volgorde Python eenvoudige instructies uitvoert;
- functies aanroepen en waarden en variabelen aanpassen om een drone te laten bewegen;
- richting, snelheid en rotatie onderscheiden en een eenvoudige vliegroute programmeren.

## 2. Wat ga je maken?

In Level 1 bestuurde jij de drone met een controller. Nu geef je hem vooraf een reeks opdrachten. Je hoeft tijdens het programma niet met de sticks te bewegen. Aan het einde vliegt jouw programma een klein vierkant.

## 3. Benodigdheden

Je eigen verbonden Crazyflie met Flow deck v2, prop guards, Crazyradio 2.0, DCC Studio en een vrijgegeven vlieggebied. De basis van Level 1 is voldoende. Je hebt geen Python-ervaring nodig.

> **Ontwerpstatus:** de vluchtvoorbeelden met `take_off()`, `wait()`, `forward()`, `move()` en dergelijke zijn de beoogde Easy Mode-interface. Gebruik deze uitsluitend wanneer de docent bevestigt dat de gevalideerde SDK en runner beschikbaar zijn. Ze zijn geen commando's van de huidige Studio-baseline. De expliciet als gewone Python gemarkeerde oefeningen kunnen zonder drone worden uitgevoerd.

## 4. Safety check

- [ ] De toegewezen drone, prop guards, accu, vloer en verlichting zijn gecontroleerd.
- [ ] Vlieggebied en grenzen zijn met de docent afgesproken, er is niemand in de vliegzone.
- [ ] Je weet waar de onafhankelijke noodstop zit en wie de vlucht bewaakt.
- [ ] Je hebt bewust het uitvoerdoel gekozen. Een simulatie start nooit automatisch een echte vlucht.

Gebruik alleen de door de docent vrijgegeven instellingen voor hoogte, snelheid, afstand en duur. Houd rekening met afwijkingen bij echte vluchten. Bij onzekerheid: land volgens de afgesproken procedure of gebruik de noodstop wanneer nodig. Ga niet verder na een fout zonder controle.

## 5. Nieuwe Python

Python is een programmeertaal. Een programma is tekst met instructies die de computer kan uitvoeren. In Easy Mode zorgt Studio voor de vooraf ingestelde verbinding en initialisatie. Jij schrijft het gedrag. In Normal Mode kun je later zien wat daarachter zit.

## 6. Nieuwe drone- en roboticaconcepten

**Program flow** is de volgorde waarin het programma wordt uitgevoerd. Een **functie** is een stukje gedrag dat een naam heeft. Een **argument** is een waarde die je meegeeft tussen de haakjes. De functie definieert welke parameters (namen en eenheden) zij verwacht.

Een drone kan tegelijk verplaatsen en draaien. Verplaatsing verandert de positie; yaw verandert de richting van de neus. De Flow deck v2 helpt bij het schatten van beweging en hoogte, maar houdt de drone niet perfect op een exact punt.

## 7. Eerst voorspellen

Stel je voor dat een robot drie briefjes krijgt: opstijgen, wachten, landen. Wat gebeurt er als je wachten verdubbelt? Wat als je de volgorde verandert? Bespreek dat laatste alleen; test nooit bewust een onveilige volgorde op hardware.

## 8. Lesmateriaal

### Stap 1 - Van drie instructies naar je eerste programma (6 min)

```python
# Easy Mode-ontwerpcode
take_off()
wait(3)
land()
```

Python begint bovenaan. In deze beoogde interface rondt `take_off()` het opstijgen af, `wait(3)` wacht drie seconden terwijl de drone op hoogte blijft, en `land()` landt gecontroleerd. De haakjes zijn onderdeel van de functieaanroep.

De stroom is:

```text
START → OPSTIJGEN → WACHTEN → LANDEN → KLAAR
```

Gebruik de [program-flow-visualisatie](../../interactives/lesson-lab.html#flow) zodra deze lokaal beschikbaar is. Voorspel wat een wijziging in de wachttijd doet. Test eerst in de simulator en daarna, alleen met toestemming, op de echte drone. Kijk tijdens een echte vlucht naar de drone.

### Stap 2 - Geef een waarde een naam (5 min)

```python
# Gewone Python, zonder drone
flight_time = 3
print(flight_time)
```

`flight_time` is een variabele. Met `=` geef je deze een waarde. `print()` schrijft de waarde in de console. Verander 3 in 5 en kijk wat er verandert. Gebruik een punt voor decimalen, bijvoorbeeld `0.5`.

```python
# Easy Mode-ontwerpcode
flight_time = 3
take_off()
wait(flight_time)
land()
```

Nu lees je de naam in plaats van een los getal. Wat gebeurt er als je alleen de eerste regel wijzigt? Een commentaarregel begint met `#`; Python voert de tekst daarachter niet uit.

### Stap 3 - Beweeg vooruit, achteruit, links en rechts (7 min)

De neus van de drone bepaalt waar vooruit is. In dit ontwerp zijn de vier eenvoudige functies afstandscommando's in meter. Een halve meter schrijf je als `0.5`. De SDK gebruikt vooraf goedgekeurde standaardwaarden voor snelheid en hoogte.

```python
# Easy Mode-ontwerpcode: één korte beweging
take_off()
forward(0.5)
land()
```

De andere richtingen zijn `backward(afstand)`, `left(afstand)` en `right(afstand)`. Voorspel voor elke functie waar de drone eindigt. Oefen één beweging per keer en verander één waarde binnen de afgesproken grenzen. Probeer daarna twee verschillende richtingen na elkaar. Je hoeft niet alle varianten fysiek te vliegen.

### Stap 4 - Schuin vliegen met twee snelheden (6 min)

Bij een joystick kun je tegelijk vooruit en opzij sturen. Dat kan ook in code. In de beoogde body-frame-conventie:

| Waarde | Positief | Negatief |
| --- | --- | --- |
| `vx` | Vooruit | Achteruit |
| `vy` | Links | Rechts |

Een waarde van nul betekent geen snelheid in die richting. De conventie moet overeenkomen met de geteste Studio-SDK; ga niet af op schermlinks of schermrechts. Snelheid is in m/s, duur in seconden. Bij constante snelheid is afstand ongeveer snelheid maal tijd; versnellen, afremmen en drift veroorzaken afwijkingen.

```python
# Easy Mode-ontwerpcode
vx = 0.2
vy = 0.2
take_off()
move(vx, vy, 1)
land()
```

`move(vx, vy, duration)` combineert de twee snelheden voor een begrensde duur. Gebruik de [vectorvisualisatie](../../interactives/lesson-lab.html#vectors). Zet eerst één slider op nul. Maak daarna beide waarden niet nul en keer het teken van één waarde om. De resulterende pijl is een vector: hij heeft een richting en een grootte. Je hoeft geen vectorformules te onthouden.

### Stap 5 - Draaien en opnieuw vooruit (5 min)

Yaw is draaien om de verticale as. Na een draai betekent vooruit nog steeds de neus achterna, niet automatisch vooruit op je scherm. Gebruik de [yaw-visualisatie](../../interactives/lesson-lab.html#yaw).

```python
# Easy Mode-ontwerpcode
take_off()
turn_left(90)
forward(0.5)
land()
```

De hoek wordt in graden gegeven. Voorspel de beweging na een kwartslag. Vergelijk met een zijwaartse beweging zonder draai. Oefen eerst gesimuleerd; de SDK bepaalt de begrensde rotatiesnelheid.

## 9. Checkpoint

- [ ] Ik kan uitleggen wat de haakjes, de waarde en de volgorde betekenen.
- [ ] Ik kan een variabele aanpassen en de uitvoer voorspellen.
- [ ] Ik weet welke richting vooruit is na een draai.
- [ ] Ik kan simulator en hardware onderscheiden en weet hoe ik een echte vlucht stop.

## 10. Opdracht

Maak een korte route met minimaal twee verschillende bewegingen. Schrijf eerst op waar de drone moet eindigen. Gebruik bestaande functieaanroepen, verander één waarde en vergelijk het eindpunt met je voorspelling. Een kleine afwijking is een observatie, geen reden om sneller te vliegen.

## 11. Experimenteer

Verander in de vectorvisualisatie één teken. Verandert de snelheidsgrootte of alleen de richting? Verander vervolgens de duur van de beweging in de simulator. Welke wijziging beïnvloedt de afgelegde afstand?

## 12. Verdieping (optioneel)

### Extra Challenge - Fly a Circle

Combineer een constante voorwaartse snelheid met een draaisnelheid. De neus wijst steeds langs de baan. Gebruik hiervoor uitsluitend de vrijgegeven combinatiebeweging; anders ontwerp je de cirkel in de visualisatie. Experimenteer eerst in de simulator met het verband tussen snelheid, draaigraden per seconde en straal. Geen nieuwe verplichting voor Level 3.

### Advanced Challenge - Fly a Figure Eight

Maak twee aaneengesloten cirkels met tegengestelde draairichting. De drone vliegt alleen vooruit en draait tegelijkertijd. Plan het middelpunt en de kruising op papier, voorspel de eindrichting en toets in simulatie. De echte vliegproef is optioneel en alleen binnen een daarvoor gevalideerde vliegzone. Je hoeft geen precieze cirkelformule te kennen.

## 13. Core Mission - Fly a Square (11 min inclusief checkpoint)

Programmeer een klein vierkant zonder verplichte yaw: vier rechte zijden met dezelfde afstand. Kies zelf de volgorde van de vier richtingen, begin met opstijgen en sluit af met landen.

```text
       ┌─────────┐
       │         │
       │         │
START  └─────────┘
```

Je mag een variabele voor de zijdelengte gebruiken. Test in simulatie. Is de route correct en is de fysieke vlucht vrijgegeven? Probeer dan één gecontroleerde uitvoering op hardware. Een exact eindpunt is niet vereist; de docent bepaalt de toegestane afwijking.

**Geslaagd wanneer:** vier zijden zichtbaar zijn, de drone ongeveer bij het startgebied eindigt, de landing gecontroleerd gebeurt en jij kunt verklaren waarom de volgorde en afstanden een vierkant opleveren. Simulatie en echte vlucht worden apart afgevinkt.

## 14. Resultaat

Je kunt nu eenvoudige Python lezen, waarden veranderen en een reeks bewegingen programmeren. Van joystick naar code.

## 15. Check jezelf

1. Wat is het verschil tussen een functie en een argument?
2. Wat gebeurt er bij een negatieve zijwaartse snelheid?
3. Waarom kan de echte drone afwijken van de simulator?
4. Is een geslaagde simulatie voldoende om echt te mogen vliegen? Waarom niet?

## 16. Problemen oplossen

Gebruik console en vaste hints wanneer een programma niet start. Controleer schrijfwijze, haakjes, decimale punt en het gekozen uitvoerdoel. Verander nooit veiligheidsinstellingen om een fout te omzeilen. Specifieke foutmeldingen worden na praktijktests aangevuld.

## 17. Volgende level

Je programma weet nog niet of er een wand in de weg staat. In [Level 3 - See Without a Camera](../04%20Sensors/README.md) leert de drone zijn omgeving waarnemen.
