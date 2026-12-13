# Drone Coding Challenge - Lesson Template

> **Gebruik:** kopieer deze template voor iedere nieuwe les en verwijder onderdelen die niet van toepassing zijn. De volgorde en terminologie blijven zoveel mogelijk gelijk voor uniformiteit.

---

## Lesontwikkeling - alleen voor docent/ontwikkelaar

> Dit blok wordt tijdens het ontwikkelen en testen van de les bijgehouden. Het is **geen studentmateriaal**. Gebruik het om zichtbaar te houden wat nog moet gebeuren, wat al werkt en wat daadwerkelijk op de echte cursusopstelling is getest.

### Ontwikkelstatus

**Status:** TODO / PROTOTYPE / TESTING / PILOT READY / COURSE READY  
**Laatste update:** YYYY-MM-DD  
**Laatste hardwaretest:** YYYY-MM-DD  
**Getest door:** ...

### Nog te doen / toevoegen

- [ ] lesinhoud uitschrijven als zelfstandige Markdown-handleiding (ook geschikt voor print)
- [ ] interactieve stappen en stabiele sectieverwijzingen definiëren
- [ ] per meetbare activiteit automatische completion ontwerpen; databron, bewijs, gate, fallback en testgevallen vastleggen
- [ ] handmatige fysieke veiligheid en reflectie afzonderlijk vastleggen
- [ ] verwachte stapduur, hulpaanbod, hints en reflectie uitwerken
- [ ] offline werking zonder LLM, pauze/overslaan en hervatten testen
- [ ] afbeeldingen/diagrammen toevoegen
- [ ] voorbeeldcode maken
- [ ] voorbeeldcode op echte Crazyflie testen
- [ ] opdracht testen
- [ ] challenge testen
- [ ] safety-instructies controleren
- [ ] troubleshooting aanvullen vanuit echte tests
- [ ] offline werking controleren
- [ ] les door iemand anders laten uitvoeren
- [ ] feedback verwerken
- [ ] ...

Voeg alleen taken toe die voor deze specifieke les relevant zijn. Voor Level 2–6: houd de kern binnen het vastgelegde tijdbudget, benoem een Core Mission en één of twee optionele verdiepingen. Gebruik de volledige Markdown als bron voor Studio en print. Vermeld geplande API-voorbeelden expliciet als ontwerpcode; nooit uitvoeren op hardware voordat de runner, SDK en veiligheid zijn gevalideerd.

### Validatie

| Onderdeel | Status | Getest op / met | Opmerking |
|---|---|---|---|
| Hardware-opbouw | ⬜ |  |  |
| Software/setup | ⬜ |  |  |
| Voorbeeldcode | ⬜ |  |  |
| Lesstappen | ⬜ |  |  |
| Opdracht | ⬜ |  |  |
| Challenge | ⬜ |  |  |
| Safety / emergency stop | ⬜ |  |  |
| Offline gebruik | ⬜ |  |  |
| Schone cursuscomputer / golden setup | ⬜ |  |  |
| Test door tweede persoon | ⬜ |  |  |
| Pilot met doelgroep | ⬜ |  |  |

Gebruik bijvoorbeeld:

- ⬜ nog niet getest
- 🟡 gedeeltelijk / aandachtspunt
- ✅ werkt
- ❌ werkt niet

### Testlog

| Datum | Wat is getest? | Hardware/software | Resultaat | Actie / vervolg |
|---|---|---|---|---|
| YYYY-MM-DD | ... | ... | ✅ / 🟡 / ❌ | ... |

Voeg voor iedere relevante praktijktest een nieuwe regel toe. Zo blijft zichtbaar **waarop** een les daadwerkelijk gevalideerd is.

### Open punten / bekende problemen

- ...
- ...

### Besluiten tijdens ontwikkeling

Leg hier alleen keuzes vast die later belangrijk zijn om te begrijpen waarom de les zo is opgebouwd.

- **YYYY-MM-DD - Besluit:** ...
  - Reden: ...

### Klaar voor cursusgebruik wanneer

- [ ] alle verplichte lesstappen op echte hardware werken
- [ ] alle gebruikte code vanaf een schone cursusomgeving werkt
- [ ] challenge uitvoerbaar en reproduceerbaar is
- [ ] safety en emergency stop getest zijn
- [ ] benodigde bestanden lokaal/offline beschikbaar zijn
- [ ] bekende veelvoorkomende problemen zijn vastgelegd
- [ ] minimaal één andere persoon de instructies succesvol heeft gevolgd
- [ ] ontwikkelstatus op **COURSE READY** staat

---

## Interactieve leslaag - alleen voor docent/ontwikkelaar

Maak per les een afzonderlijk stappenbestand naast de README. Ontwerp vanaf Level 1 vanuit de interactieve Studio-schermen; GitHub bevat de inhoud en schermnotities, niet het uiteindelijke lesformat. Gebruik stabiele sectie-ID's, leerdoelen, een geschatte duur (geen deadline), checkpoints, hints in oplopende ondersteuning en een reflectievraag. Link naar de Markdown in plaats van theorie te dupliceren. Ontwerp meetbare oefeningen standaard voor automatische completion: Studio herkent relevante softwarehandelingen, codewijzigingen, gecontroleerde runs en sensor-/simulatieresultaten. Gebruik handmatige bevestiging voor fysieke veiligheid en niet betrouwbaar meetbare resultaten; een uitlegpagina mag vrij doorlopen. Zie de [auto-completion ontwerpregel](Interactive%20Lesson%20Integration.md#7-auto-completion-als-standaard-leerervaring-4-december-2026). Voor de eerste twee levels is geen Python vereist. Vanaf Level 2 geef aan welke voorbeelden in Easy en Normal Mode beschikbaar zijn. Easy Mode is standaard; Normal Mode is optioneel. Lesvisualisaties illustreren concepten en zijn geen codegestuurde simulator. Voor code-uitvoering is de expliciete keuze simulator/echte drone voorzien; fysieke veiligheid vraagt afzonderlijke menselijke bevestiging. Gebruik de [integratiebrief](Interactive%20Lesson%20Integration.md) als voorstel voor de stappenmetadata.

Per scherm of opdracht beschrijft de auteur naast studenttekst: gewenste interactie, leeractiviteit, observeerbaar succescriterium, databron en benodigde context, voortgangsfeedback, gedrag bij fout of onbekende data, herkansing/reset, skipbeleid en handmatige fallback. Bij code: controleer gedrag en betekenis, accepteer gelijkwaardige oplossingen; een tekstmatch alleen is onvoldoende. Bij echte vlucht: safetygate onafhankelijk van lescompletion. Maak onderscheid tussen automatische voltooiing en eventueel automatisch doorbladeren. Verdieping is nooit verplicht. Leg deze punten voorlopig vast in UI-notities; wijzig het bestaande runtime-schema niet zonder afstemming.

Voorlopig schema, nog te implementeren en valideren:

```yaml
schema_version: 1
lesson_id: level-0
steps:
  - id: connect
    section: stap-11-verbind-jouw-crazyflie
    estimated_seconds: 120
    checkpoint:
      type: event
      event: assigned_drone_connected
    coach:
      inactivity_seconds: 120
      repeated_error_threshold: 3
      hints:
        - Controleer het setnummer op de dronekaart.
        - Kijk of de Crazyradio wordt herkend.
    reflection: Waarom heeft elke drone een eigen identiteit?
```

Dit is ontwikkelmetadata, geen extra verplichte lesinhoud. De printversie bevat alle noodzakelijke uitleg, handmatige controles en opdrachten. De coach biedt hulp aan, geeft geen complete oplossing en wijzigt nooit scripts of drone-instellingen. Bij niet-beschikbare AI blijven de vaste hints werken.

## Metadata

```yaml
---
title: "Level X - Lesson title"
level: X
status: draft
duration: "± XX min"
---
```

# Level X - Lesson title

> **Missie:** Eén korte zin die vertelt wat je in deze les gaat bereiken.

Bijvoorbeeld:

> Laat de drone zelfstandig stoppen voordat hij een obstakel raakt.

---

## 1. Doel van deze les

Na deze les kun je:

- ...
- ...
- ...

Houd dit bij voorkeur bij maximaal drie concrete leerdoelen.

---

## 2. Wat ga je maken?

Korte, motiverende beschrijving van wat er aan het einde daadwerkelijk werkt.

Bijvoorbeeld:

> In deze les bouw je een eerste stukje autonomie. De Crazyflie vliegt vooruit, meet continu de afstand tot een obstakel en stopt zelfstandig wanneer het obstakel te dichtbij komt.

Eventueel met een eenvoudige workflow:

```text
FLY
 ↓
MEASURE
 ↓
OBSTACLE?
 ↓
STOP
```

---

## 3. Benodigdheden

### Hardware

- Crazyflie 2.1 Brushless
- Flow Deck V2
- Crazyradio 2.0
- ...

### Software

- developmentomgeving
- Python
- `cflib`
- ...

### Uit eerdere lessen

Voor deze les moet je al kunnen:

- ...
- ...

---

## 4. Safety check

Alleen opnemen wanneer er met de echte drone wordt gevlogen.

Controleer vóór je begint:

- [ ] propellers en prop guards zitten goed vast
- [ ] accu is voldoende geladen
- [ ] vlieggebied is vrij
- [ ] Crazyflie is correct verbonden
- [ ] je weet hoe je de vlucht direct kunt stoppen
- [ ] ...

> **Emergency stop:** korte uitleg van de manier waarop de drone in deze les onmiddellijk gestopt kan worden.

---

## 5. Nieuwe Python

In deze les gebruiken we voor het eerst:

- `...`
- `...`
- `...`

### Waarom hebben we dit nodig?

Niet eerst de programmeertheorie uitleggen, maar koppelen aan het probleem.

Bijvoorbeeld:

> De drone meet continu een afstand. We willen alleen stoppen wanneer die afstand kleiner wordt dan onze veilige afstand. Daarvoor hebben we een `if`-statement nodig.

```python
if front < safe_distance:
    stop()
```

### Python in gewone taal

```text
ALS de afstand vóór de drone kleiner is dan de veilige afstand
DAN stop de drone
```

> Alleen uitleggen wat nodig is voor deze les. Meer Python-theorie kan naar de Python Survival Guide.

---

## 6. Nieuwe drone- en roboticaconcepten

In deze les maak je kennis met:

- ...
- ...
- ...

### Concept 1 - ...

Leg het concept compact uit, maar geef genoeg context om het mechanisme te begrijpen. Gebruik waar relevant:

- **wat het is**
- **waarom het nodig is**
- **hoe je het in de echte hardware, data of code herkent**
- **wat er gebeurt wanneer het verkeerd wordt gebruikt of ingesteld**

Niet ieder concept heeft alle vier nodig, maar voorkom uitleg die alleen een definitie geeft zonder praktisch begrip.

### Concept 2 - ...

Gebruik dezelfde aanpak. Nieuwe termen mogen expliciet worden benoemd en kort uitgelegd wanneer de student ze tijdens het bouwen, meten, programmeren of testen daadwerkelijk tegenkomt.

Waar nuttig gebruiken we eerst een interactieve visualisatie, animatie of simulatie.

> **Eerst zien → dan aanpassen → dan programmeren → dan testen op de echte drone.**

---

## 7. Eerst voorspellen

Voordat we code uitvoeren:

> **Wat denk jij dat er gaat gebeuren?**

Bijvoorbeeld:

```python
safe_distance = 0.5
```

Wat gebeurt er wanneer het obstakel:

- 1,0 m van de drone staat?
- 0,7 m van de drone staat?
- 0,4 m van de drone staat?

Dit onderdeel mag kort zijn, maar laat deelnemers eerst nadenken voordat ze op **Run** drukken.

---

## 8. Lesmateriaal

Hier komt de uitleg die nodig is om de opdracht te kunnen uitvoeren.

Werk zoveel mogelijk in kleine stappen.

### Stap 1 - ...

Uitleg.

```python
# voorbeeldcode
```

**Test het.**

Wat zie je?

### Stap 2 - ...

Uitleg.

```python
# voorbeeldcode
```

**Test het opnieuw.**

### Stap 3 - ...

Uitleg.

```python
# voorbeeldcode
```

---

## 9. Checkpoint

Voordat je verdergaat moet dit werken:

- [ ] ...
- [ ] ...
- [ ] ...

> Werkt één van deze punten niet? Los dit eerst op voordat je doorgaat.

---

## 10. Opdracht

Nu bouw je zelf verder met wat je zojuist hebt geleerd.

### Opdracht

...

Geef alleen de informatie die nodig is om te starten.

Eventueel:

```python
# startcode
```

### Succescriteria

De opdracht is geslaagd wanneer:

- ...
- ...
- ...

---

## 11. Experimenteer

Probeer nu bewust dingen te veranderen.

Bijvoorbeeld:

- verander `safe_distance`
- verander de vliegsnelheid
- plaats het obstakel op een andere positie
- ...

### Wat verandert er?

Noteer of bespreek kort wat je ziet.

---

## 12. Verdieping (optioneel)

Klaar met de basisopdracht?

Probeer dan één of meerdere uitbreidingen:

### ⭐ Extra Challenge

...

### ⭐⭐ Advanced Challenge

...

Verdieping is optioneel en mag nooit noodzakelijk zijn om de volgende basisles te kunnen volgen.

---

## 13. Core Mission

Nu pas je de kern toe. Geef voldoende startpunten voor beginners; vermijd een volledig voorgeschreven eindoplossing. Voor een eindchallenge na de basiscursus kan de opdracht opener zijn.

> # Challenge
>
> **...**

### Regels

- ...
- ...
- ...

### Wanneer is de challenge geslaagd?

- [ ] ...
- [ ] ...
- [ ] ...

De Core Mission gebruikt concepten uit deze én eerdere lessen. Beoordeel begrip en concrete succescriteria; optionele verdieping en tijdsduur zijn geen toegangseis. Simulatie en echte vlucht krijgen afzonderlijke validatie.

---

## 14. Resultaat

Na deze les heb je:

- ...
- ...
- ...

En je hebt geleerd hoe:

### Python

- ...
- ...

### Drone & robotica

- ...
- ...

> **Van:** ...
>
> **Naar:** ...

Bijvoorbeeld:

> **Van:** de drone voert alleen vooraf ingestelde bewegingen uit.  
> **Naar:** de drone meet zijn omgeving en past zelfstandig zijn gedrag aan.

---

## 15. Check jezelf

Kun je deze vragen beantwoorden?

1. ...
2. ...
3. ...

Geen toets, maar een korte controle of het belangrijkste concept duidelijk is.

---

## 16. Problemen oplossen

### De drone ...

Mogelijke oorzaak:

...

Oplossing:

...

### Ik krijg ...

Mogelijke oorzaak:

...

Oplossing:

...

Alleen veelvoorkomende problemen opnemen die tijdens echte tests of pilots daadwerkelijk blijken voor te komen.

---

## 17. Volgende level

In deze les heb je geleerd om:

> ...

In de volgende les gaan we dit gebruiken om:

> ...

**Next: Level X+1 - ...**

---

## Ontwerpregels voor de auteur

- Houd de les studentgericht en praktisch.
- Introduceer Python just-in-time.
- Laat deelnemers eerst voorspellen en daarna testen.
- Geef werkende startpunten, maar laat de challenge niet volledig voorgeschreven zijn.
- Gebruik interactieve visualisaties alleen wanneer ze echt begrip toevoegen.
- Houd theorie praktisch en gekoppeld aan zichtbaar dronegedrag.
- Kort betekent niet minimaal. Geef voldoende technische context om te begrijpen waarom iets werkt.
- Benoem bij belangrijke hardware- en roboticaconcepten waar relevant ook herkenningspunten, oorzaak-gevolg en wat er misgaat bij een verkeerde keuze.
- Introduceer technische termen zoals CW/CCW, leading edge, state, velocity of telemetry wanneer ze functioneel nodig zijn en leg ze direct in gewone taal uit.
- Plaats docentantwoorden, referentiecode, lokaalvoorbereiding en pilotnotities in `instructor/`, niet in de studentles.
- Neem troubleshooting alleen op wanneer een probleem in echte tests of pilots voorkomt.
- Gebruik tijdens ontwikkeling voor ontbrekende media duidelijke placeholders:
  - `[AFBEELDING TOEVOEGEN: korte beschrijving]`
  - `[VIDEO TOEVOEGEN: korte beschrijving]`
- Gebruik geen em dash. Gebruik een gewoon koppelteken `-`, een dubbele punt of een nieuwe zin.
