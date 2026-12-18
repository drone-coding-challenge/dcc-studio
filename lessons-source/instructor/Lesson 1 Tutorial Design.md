# Lesson 1 Tutorial Design

**Status:** ontwerp voor DCC Studio, bijgewerkt 14 december 2026 na feedback op dev 0.9.12. De eerste vijf schermen zijn volgens de gebruikersfeedback getest in de ontwikkelversie; resterende implementatie en volledige hardwarevalidatie staan open. Deze cursuswijziging bevat geen Studio-code of uitgevoerde hardwaretest. [Studentinhoud](../docs/01%20Fly/README.md) en [schermnotities](../docs/01%20Fly/steps.json) vormen samen de bron voor deze tutorial.

## 1. Lesformat

Vanaf Les 1 tot en met de Final Challenges is Studio de primaire leeromgeving, niet een lange GitHub-pagina. De repository bewaart de Nederlandstalige inhoud, afbeeldingen, lesvolgorde, voorwaarden, quizvragen, interactie- en implementatienotities. Build & Connect (00) blijft een technische docenthandleiding en wordt niet als studentles geïmporteerd. Studenten beginnen bij Les 1 met een vooraf opgebouwde en gecontroleerde set. De Markdown moet ook zelfstandig leesbaar blijven, maar hoeft niet de visuele structuur van de Studio-tutorial te volgen.

Per scherm: korte titel, instructie, gerichte illustratie of live interactie, terug/volgende, voortgang en hulp van Buzz. Maak geen nieuwe browser-tab per stap. Gebruik de volledige tekst als bron voor naslag en bied de noodzakelijke kern eerst aan. Schermen met vluchtacties mogen niet automatisch hardware activeren. Pauzeer niet-essentiële pop-ups tijdens vlucht. Maak veiligheidsstatus, normale landing en noodstop onafhankelijk van de lesnavigatie bereikbaar.

Scherm-ID's blijven stabiel. Het voorstel in steps.json gebruikt dezelfde basis als Les 2–6, aangevuld met ui_notes, checklist, quiz en progress_items als ontwerpvelden. Dit is geen goedgekeurd runtime-schema; implementeer niet door willekeurige Markdown of JSON als commando uit te voeren. Quizantwoorden en feedback zijn deterministisch, niet van een LLM afhankelijk. Iedere meerkeuzevraag heeft 2–4 opties, één correct antwoord, directe verklaring en mogelijkheid tot herkansen. Fout is geen straf. De optionele schermen volgen na de kernopdracht, vóór het afsluitscherm.

## 2. Bestaande Studio-baseline en vervolg

Bijgewerkte referentie: Studio dev `e4aa4539f2c8f65bb005b2e4a942c5b72d4b3263` (0.9.12). De eerste vijf schermen, passieve USB-check, gedeelde renderer en Tutorial Lab zijn aanwezig. Alle 30 schermen zijn geïmporteerd; de overige schermen worden nog als naslag aangeboden. Bouw voort op de gedeelde renderer en de geïsoleerde Lab-testdata. Implementeer de resterende 25 schermen in afzonderlijk geteste werkpakketten. Echte hardwaretests zijn een menselijke taak. De actuele dev-configuratie bevat Y en Back/View als standaard emergency-acties; lokale instellingen kunnen afwijken. Gebruik de actieve mapping, geen vaste knopnaam. Dit is broncode-inspectie, geen fysieke validatie.

Historische baseline (ter context):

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

Vrij doorloopbare uitleg is niet automatisch gelezen of behaald. In een nieuwe sessie begint de les bij scherm 1 zonder hervatknop; 'Verder bij stap X' verschijnt alleen bij werkelijk opgeslagen relevante voortgang (bij terugkijken of heropenen). Registreer een uitlegscherm als bezocht bij bewust verdergaan. Scheid navigatietoegang, bezocht, behaald en overgeslagen. Hergebruik het huidige voortgangssysteem; migreer of archiveer oude resultaten zonder ze als nieuw bewijs te gebruiken.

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

Gebruik bestaande referentieobjecten (Crazyflie, controller, Crazyradio, laptop) uit assets/reference-library. De geselecteerde mat is de Hornbach Playcity 140 × 200 cm; zie [referentie vlieggebied](../assets/reference-library/environments/flight-area/README.md). Gebruik de aangeleverde productfoto als herkenningsreferentie voor benodigdheden en vloerillustraties, lokaal/offline indien gebruiksrechten dat toestaan; anders een eigen foto of gecontroleerde illustratie. Een andere geschikte vloer met voldoende herkenbare features en licht is toegestaan na docentcontrole. Maak later een technische USB-aansluitillustratie met de juiste poorten en hardware, een klikbare controllerweergave die de echte mapping volgt, 3D-astrainer, hoververgelijking, vloerfeatures, ground-effectdiagram en matopstelling. Eventuele AI-afbeeldingen worden gecontroleerd op connectoren, propellers en geometrie; niet gebruiken als bewijs voor controllerfuncties. De productreferentie is vastgelegd; het aangeleverde beeldbestand wordt apart met de Studio-ontwikkelaar gedeeld. Geen nieuw beeldbestand in deze cursuscommit.

## 7. Validatie en tijdbudget

De kernschermen hebben samen 21 minuten indicatieve schermtijd tegenover het bestaande streefbudget van 20 minuten; verbinding, motorchecks, herkansen en herstel kunnen extra tijd kosten. Meet met beginners of Les 1 vooraf moet worden gedaan of meer tijd uit de buffer nodig heeft. Experimenteer, verdieping en de zelfstandige First Flight Challenge zijn optioneel; de First Flight Practice is de verplichte kernopdracht.

- [ ] USB-detectie, gamepadmapping, unplug, focus, Space/geconfigureerde controller-noodstop en aparte motorstop testen zonder vlucht.
- [ ] Geïsoleerde virtuele trainers en quiz testen, inclusief offline en toetsenbord.
- [ ] Motortest met afzonderlijke bevestiging, exclusieve set, onafhankelijke stop en zichtbare fysieke controle.
- [ ] Preflight, Flow deck, vloer/lighting, batterij, linkverlies en firmware op referentieset valideren.
- [ ] Matten, minimale vrije ruimte, hoogte en snelheid vaststellen; 1,4 × 2 m is matoppervlak, niet bewezen veilige vluchtzone.
- [ ] Fasegates, neutraal bij overgang, timers en safety-interrupts simuleren en fysiek onder toezicht valideren.
- [ ] Telemetryprogressie met goede, ontbrekende en misleidende data testen; geen fout-positieve completion.
- [ ] Normale landing, afbreken, herstel, reset en confetti pas na veilige eindstatus testen.
- [ ] Tweede docent, beginnende studenten, timing, vaste hints zonder LLM en releasepin valideren.

Geen van deze punten is als uitgevoerd gemarkeerd. Buzz en de les mogen nooit de onafhankelijke vliegveiligheid vervangen.

## 8. Vervolgimplementatie na de eerste vijf schermen

Behoud de 30 scherm-ID's en volgorde. Alle componenten delen de bestaande Studio-renderer en het Tutorial Lab. Testdata is nooit live status of echte studentenvoortgang. Maak de nog niet ondersteunde stappen niet stilzwijgend vrij doorloopbaar; houd ze zichtbaar als naslag of niet beschikbaar tot de werking getest is. De student hoeft geen hardware te hebben om de concepten en quiz te volgen, maar fysieke resultaten blijven afzonderlijk.

| Werkpakket | Schermen | Herbruikbare componenten en bewijs |
| --- | --- | --- |
| A | 1–5 | Hervatten corrigeren; tekst, matreferentie, bestaande checklist/USB-check behouden en regressietesten |
| B | 6–9 | Motorloze noodstoptrainer (twee onafhankelijke nieuwe inputs), begrippenkaart, 3D-astrainer, hoververgelijking; echte controllerinput alleen read-only; conceptresultaten apart |
| C | 10–12 | Interactieve vloerfeaturevergelijking, ground-effectdiagram, quiz met vier vragen; deterministische feedback en herkansing |
| D | 13–17 | Vlieggebiedchecklist, live controllerkaart, toegewezen set en motortest met expliciete bevestiging, deck/estimatorstatus en actuele preflight |
| E | 18–24 | Begeleide vluchtfasen; alleen na afzonderlijke review van hostveiligheid en menselijk uitgevoerde hardwarevalidatie. Sim- en fixturetests eerst, onafhankelijke stop altijd beschikbaar |
| F | 25–30 | Samenvatting, kernopdracht, optionele experimenten/verdieping/challenge, afsluiting; voortgang op basis van betrouwbare observaties, veilige eindstatus en reflectie |

B en C kunnen volledig motorloos worden ontwikkeld. D biedt geen automatische motorstart. Voor E en F is het ontwerp van de gecontroleerde host en de bewijsketen een expliciet reviewpunt: geen tweede vliegcontroller in de browser, geen UI-only veiligheidsgrenzen, geen hardwarevrijgave vanuit metadata, testdata of LLM. Laat echte vluchtfuncties geblokkeerd zolang noodzakelijke validatie ontbreekt. Definieer per component normale, ontbrekende, verouderde en foutdata; test ook unplug, verkeerde set, neutrale inputs, onderbreken, hervatten, skip en reset. Geen kunstmatige groene check als informatie ontbreekt. Optionele oefeningen blokkeren de kern niet. Confetti alleen na betrouwbare voltooiing en veilige eindstatus.
