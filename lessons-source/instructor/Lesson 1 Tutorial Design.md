# Lesson 1 Tutorial Design

**Status:** voorstel voor DCC Studio, 3 december 2026. De inhoudelijke feedback is verwerkt; geen softwarewijziging of hardwarevalidatie. [Studentinhoud](../docs/01%20Fly/README.md) en [schermnotities](../docs/01%20Fly/steps.json) vormen samen de bron voor deze tutorial.

## 1. Lesformat

Vanaf Les 1 tot en met de Final Challenges is Studio de primaire leeromgeving, niet een lange GitHub-pagina. De repository bewaart de Nederlandstalige inhoud, afbeeldingen, lesvolgorde, voorwaarden, quizvragen, interactie- en implementatienotities. Build & Connect (00) blijft een technische docenthandleiding en wordt niet als studentles geïmporteerd. Studenten beginnen bij Les 1 met een vooraf opgebouwde en gecontroleerde set. De Markdown moet ook zelfstandig leesbaar blijven, maar hoeft niet de visuele structuur van de Studio-tutorial te volgen.

Per scherm: korte titel, instructie, gerichte illustratie of live interactie, terug/volgende, voortgang en hulp van Buzz. Maak geen nieuwe browser-tab per stap. Gebruik de volledige tekst als bron voor naslag en bied de noodzakelijke kern eerst aan. Schermen met vluchtacties mogen niet automatisch hardware activeren. Pauzeer niet-essentiële pop-ups tijdens vlucht. Maak veiligheidsstatus, normale landing en noodstop onafhankelijk van de lesnavigatie bereikbaar.

Scherm-ID's blijven stabiel. Het voorstel in steps.json gebruikt dezelfde basis als Les 2–6, aangevuld met ui_notes, checklist, quiz en progress_items als ontwerpvelden. Dit is geen goedgekeurd runtime-schema; implementeer niet door willekeurige Markdown of JSON als commando uit te voeren. Quizantwoorden en feedback zijn deterministisch, niet van een LLM afhankelijk. Iedere meerkeuzevraag heeft 2–4 opties, één correct antwoord, directe verklaring en mogelijkheid tot herkansen. Fout is geen straf. De optionele schermen volgen na de kernopdracht, vóór het afsluitscherm.

## 2. Bestaande Studio-baseline

Gecontroleerd: dcc-studio main d188dbaac9be06355a9a16608bc076667687e439.

- web/app.js bevat toetsenbordbesturing (WASD, Q/E, R/F), T voor takeoff, L voor landing, Space voor emergency. De handler slaat bepaalde inputvelden en modals over. De handleiding staat in een iframe. De noodstop moet bij relevante focus- en tutorialtoestanden opnieuw worden getest.
- gui/hub.py: emergency stopt een missie en laat handmatig vliegende drones landen; een motortest wordt afgebroken. Er is een aparte kill-actie in Studio. Behandel noodlanding en directe motorstop niet als synoniemen.
- web/drone3d.js bevat een geanimeerd Crazyflie-model met roll, pitch, yaw en hoogte. Hergebruik het voor de simulatortrainer, zonder de hardwarebackend aan te roepen.
- gui/drone_link.py bevat preflight, accuspanning, telemetry, supervisor, motortest, takeoff/move/land/kill. Preflight gebruikt BATTERY_TAKEOFF_MIN uit configuratie; een motortest verifieert gemeld motorvermogen, niet dat de motor fysiek draait.
- Geen bewijs gevonden in de bekeken main-bestanden van een gevalideerde gamepadmapping, USB-statuswidget, tutorialtrainer, asvrijgave of sensorafhankelijke lesvoortgang. Dit zijn requirements. De beoogde A/B/Y-indeling en stickfuncties worden op de echte controller vastgesteld.

## 3. Navigatie en gates

| Schermtype | Volgende wanneer |
| --- | --- |
| Intro, doelen, begrippen, uitleg | Student kiest Volgende |
| Fysieke checklist | Alle relevante bevestigingen en eventuele docentvrijgave |
| USB, controlleroefening, deck, preflight | Betrouwbare actuele meting; bij gebrek aan integratie een passende handmatige bevestiging alleen waar veilig en door docent toegestaan |
| Noodstoptraining | Beide inputs afzonderlijk in motorloze trainer geregistreerd |
| Simulatoroefening | Beide hoverstanden of alle benodigde assen ervaren |
| Quiz | Alle vragen correct na feedback/herkansing |
| Takeoff en vliegfasen | Geldige flight-state, timer en vereiste oefenbevestiging; bij fout pauze/veilig afbreken |
| Landen | Bevestigd op de grond en motoren uit |
| Kernopdracht | Alle kernitems behaald of docentbevestigd; veilige eindstatus |
| Optioneel | Overslaan toegestaan, alleen vanaf veilige toestand |

Back/Next is geen controller of autorisatie. Bij teruggaan, herverbinding, ander device, andere drone, verlopen telemetry of nieuwe vlucht worden relevante vluchtchecks ongeldig. Een historische lescompletion is nooit preflight. Geen actieve vlucht herstellen uit opgeslagen voortgang. De tutorial kan na een veilige landing worden hervat. Een sim-only traject heeft eigen resultaten en mag nooit een fysieke vlucht als geslaagd registreren.

## 4. Fasegestuurde eerste vlucht

De voorgestelde flight-trainer beperkt per fase de bewegingsassen via de gecontroleerde host, niet alleen via verborgen knoppen. De onderliggende veiligheidslaag houdt gezag en wordt nooit overschreven. Alle fasen behouden normale landing en noodstop. Geen fasewissel met oude of nog ingedrukte stickinput: eerst neutraal, dan pas een nieuwe as beschikbaar.

| Fase | Bewegingsinput | Richttijd |
| --- | --- | --- |
| Takeoff | Bewuste takeoff, daarna neutraal | 10 s vanaf bevestigde stabiele vlucht |
| Hover | Neutraal | 30 s |
| Pitch / vooruit-achteruit | Alleen longitudinaal | 30 s |
| Roll / links-rechts | Alleen lateraal | 30 s |
| Yaw | Alleen rotatie | 30 s |
| Hoogte | Alleen verticale snelheid binnen grenzen | 30 s |
| Landen | Bewuste normale landing | Tot veilige eindstatus |

Timer telt alleen in geldige fase; pauzeer of reset bij onbetrouwbare data, afwijking, landing of fout. Geen timer die een beweging of takeoff uitvoert. Bij onvoldoende bewijs blijft stap open of wordt na landing door docent beoordeeld. Wanneer een veilige maximale missieduur, lage accu of andere safetyvoorwaarde wordt bereikt, gaat de normale veiligheid voor en wordt de les gepauzeerd. Geen verplichte lange vlucht om de timer te halen; hervat na hercontrole en eventuele accuwissel. Beweeg niet automatisch bij het wisselen van scherm.

## 5. Automatische voortgang

Doel: een lijst die van nog niet gedaan naar groen/behaald gaat wanneer een beweging aantoonbaar is uitgevoerd. Toon daarnaast bezig, fout en onbekend met tekst en symbool. Rood is niet automatisch een veiligheidsfout; maak onderscheid tussen niet voltooid en fout.

| Oefenitem | Kandidaten voor bewijs | Beperking |
| --- | --- | --- |
| Takeoff | Flight-state, hoogte boven gevalideerde grens, actuele data | Hoogte alleen is onvoldoende |
| Hover | Neutrale input, kleine gemeten snelheid/verplaatsing en stabiele hoogte over venster | Flow-drift kan schatting beïnvloeden |
| Voor/achter/links/rechts | Bedoelde input én consistente gemeten verplaatsing/snelheid in body-frame | Transformeer wereldframe met yaw; geen voltooiing op input alleen |
| Yaw | Gevalideerde relatieve hoekverandering in juiste richting | Wraparound en meetruis afhandelen |
| Hoogte | Consistente verticale input en gemeten hoogteverandering | Geen bewijs op ongeldige range |
| Landing | Host meldt op grond, veilige motor-/armstatus | Niet alleen z = 0 |
| Nauwkeurig doel / terugkeer / botsingsvrij | Docentobservatie of geschikte gevalideerde externe positiebron | Flow-odometrie alleen bewijst geen absolute positie of botsingsvrijheid |

Bepaal tijdvensters, minimale beweging, filtering, toleranties en eenheden met echte metingen. Geen arbitraire grenswaarden vastleggen als veilig. Tel beide richtingen afzonderlijk en gebruik alleen data uit de huidige toegewezen drone en sessie; sim en hardware gescheiden. Geen completion uit oude data, andere drone, fout, handmatige verplaatsing op grond, joystick zonder beweging of alleen verstreken tijd. Herhaalde fout maakt niet vanzelf een geslaagde opdracht. Een docent kan een leerresultaat bevestigen, maar nooit door een veiligheidsblokkade heen forceren.

Reset van een opdracht wist uitsluitend de lesprogressie en is beschikbaar op de grond met motoren uit. Geen configuratiereset, radioactie, motorstart of automatische herhaling. Confetti en Buzz-viering eenmalig na veilige landing en voltooide kern/challenge. De optionele experimenten gebruiken dezelfde progressiecomponent, met een handmatige begripsreflectie waar sensoren het inzicht niet kunnen beoordelen.

## 6. Afbeeldingen en interacties

Gebruik bestaande referentieobjecten (Crazyflie, controller, Crazyradio, laptop) uit assets/reference-library. Maak later een technische USB-aansluitillustratie met de juiste poorten en hardware, een klikbare controllerweergave die de echte mapping volgt, 3D-astrainer, hoververgelijking, vloerfeatures, ground-effectdiagram en matopstelling. Eventuele AI-afbeeldingen worden gecontroleerd op connectoren, propellers en geometrie; niet gebruiken als bewijs voor controllerfuncties. Geen nieuwe afbeeldingen in deze wijziging.

## 7. Validatie en tijdbudget

De kernschermen hebben samen 21 minuten indicatieve schermtijd tegenover het bestaande streefbudget van 20 minuten; verbinding, motorchecks, herkansen en herstel kunnen extra tijd kosten. Meet met beginners of Les 1 vooraf moet worden gedaan of meer tijd uit de buffer nodig heeft. Experimenteer, verdieping en de zelfstandige First Flight Challenge zijn optioneel; de First Flight Practice is de verplichte kernopdracht.

- [ ] USB-detectie, gamepadmapping, unplug, focus, Space/Y en aparte motorstop testen zonder vlucht.
- [ ] Geïsoleerde virtuele trainers en quiz testen, inclusief offline en toetsenbord.
- [ ] Motortest met afzonderlijke bevestiging, exclusieve set, onafhankelijke stop en zichtbare fysieke controle.
- [ ] Preflight, Flow deck, vloer/lighting, batterij, linkverlies en firmware op referentieset valideren.
- [ ] Matten, minimale vrije ruimte, hoogte en snelheid vaststellen; 1,4 × 2 m is matoppervlak, niet bewezen veilige vluchtzone.
- [ ] Fasegates, neutraal bij overgang, timers en safety-interrupts simuleren en fysiek onder toezicht valideren.
- [ ] Telemetryprogressie met goede, ontbrekende en misleidende data testen; geen fout-positieve completion.
- [ ] Normale landing, afbreken, herstel, reset en confetti pas na veilige eindstatus testen.
- [ ] Tweede docent, beginnende studenten, timing, vaste hints zonder LLM en releasepin valideren.

Geen van deze punten is als uitgevoerd gemarkeerd. Buzz en de les mogen nooit de onafhankelijke vliegveiligheid vervangen.
