# Interactive Lesson Integration

**Status:** cursusontwerp, 1 december 2026. Geen vastgestelde publieke SDK of Studio-schema; afstemming met de afzonderlijke repositories vereist. Zie [Course Design](../docs/00%20Course%20Design/README.md), [Lesson Template](Lesson%20Template.md) en de [Studio-integratienotities](https://github.com/dhrzwakenberg/dcc-studio/blob/main/docs/INTEGRATION.md).

## 1. Scheiding van verantwoordelijkheden

| Component | Verantwoordelijkheid |
| --- | --- |
| Course | Markdown, leerdoelen, lesstappen, visualisaties, vaste hints, oefenmateriaal, succescriteria |
| Studio | Lokaal renderen, editor, console, gevalideerde runner en SDK, simulator, dronebesturing, gezaghebbende voortgang en veiligheid |
| Buzz | Karakter en passende expressies |
| Buzz Brain | Beperkte read-only lescontext, hints, reflectie en uitleg; geen oplossingen of acties |

Vanaf Level 1 tot en met de Final Challenges is de interactieve tutorial in Studio het primaire lesformat. GitHub is de inhoudelijke bron en naslag, niet de beoogde schermindeling. De geschreven les blijft zelfstandig leesbaar; de interactieve laag verwijst naar de bijbehorende Markdown-kop. Zie [Level 1 Tutorial Design](Level%201%20Tutorial%20Design.md) voor de eerste volledige schermspecificatie. Een printversie gebruikt tekst en statische schetsen; geen verplichte kennis uitsluitend achter AI of een slider.

## 2. Huidige technische basis en blokkades

Bekeken Studio-main: `d188dbaac9be06355a9a16608bc076667687e439`. De repo heeft een Python-scripteditor, console, hardwarebesturing en een simulator voor zoekpatronen en mapping. Het huidige voorbeeld `scripts/02_hover_5_seconden.py` gebruikt cflib en `cf_script.stop_if_sim()`. Dat voorbeeld stopt in simulatiemodus. Er is dus geen bewijs dat dezelfde studentcode al op beide backends werkt. Easy Mode, de educatieve functies, lokale lesrenderer en volledige lesmetadata-integratie zijn niet als werkend gevalideerd.

Geen wijziging aan Studio, Buzz of Buzz Brain in deze cursuswijziging. De onderstaande interface is een voorstel om de lessen te kunnen schrijven, niet een instructie om de veiligheidslaag te omzeilen. Pas na gezamenlijke review en tests kan het voorstel een SDK worden.

## 3. Beoogde Easy Mode

Echte Python; imports, verbinding en initialisatie worden door een gecontroleerde host verzorgd. Normal Mode maakt de volledige code inzichtelijk. Wisselen mag geen studentcode verliezen. De runtime levert uitsluitend de toegewezen set of simulatorbackend, zonder algemene radio-, shell-, netwerk- of bestandstoegang.

Voorlopige vocabulaire voor Level 2–6:

| Ontwerpaanroep | Betekenis en eenheid |
| --- | --- |
| `take_off()` | Opstijgen tot docentgeconfigureerde hoogte en wachten tot klaar |
| `wait(seconds)` | Begrensde wachttijd in seconden, met geldige hover/stopstatus |
| `land()` | Gecontroleerd landen; afsluiten volgens de hostprocedure |
| `forward(meters)`, `backward(meters)`, `left(meters)`, `right(meters)` | Begrensde afstand in meter, niet-negatieve invoer; snelheid uit gevalideerde configuratie |
| `move(vx, vy, duration)` | Begrensde body-frame-snelheidscomponenten in m/s, duur in s, gecontroleerde stop na afloop |
| `turn_left(degrees)`, `turn_right(degrees)` | Begrensde relatieve yaw-hoek in graden, niet-negatieve invoer |
| `distance(direction)` | Actuele geldige afstand in meter, of `None` wanneer afwezig, ongeldig of te oud |
| Combinatiebeweging voor cirkel/achtje | Nog te kiezen API; constante voorwaartse snelheid en begrensde yaw-rate met bekende duur |

Voorgestelde body-frame-conventie: +vx vooruit, +vy links, +yaw linksom van boven gezien; negatieve waarden omgekeerd. Dit corrigeert de tegenstrijdige oudere vy-illustratie in het plan. Controleer expliciet tegen cflib/Studio en pas les, simulator, SDK en visualisatie samen aan als de daadwerkelijke conventie afwijkt. Een wereldframe blijft aan de ruimte gekoppeld. De host bepaalt geldige hoogte, snelheden, duur, afstanden, totale missietijd en stopmarge. Geen getallen in een les vormen automatisch toestemming voor echte vlucht.

Acceptatie van SDK: duidelijke eenheden, foutmeldingen, begrensde acties, timeout, ontbrekende/stale sensordata, afhandeling van uitzonderingen, exclusieve besturing, linkverlies en onafhankelijk noodstopgedrag getest. Alleen de echte runner/veiligheidslaag bepaalt de hardwaretoestemming.

## 4. Studio-ervaring

- Vanuit de les is het bijbehorende concept zichtbaar naast code en console.
- Rechtsboven of bij Run is een expliciete keuze: **Simulator** of **Echte drone**. De simulator is standaard oefendoel. Maak de keuze ook tekstueel zichtbaar; kleur alleen is onvoldoende.
- Dezelfde studentcode wordt door de gekozen backend uitgevoerd. Doel wisselen verandert de broncode niet. Indien de functie nog niet op beide backends werkt, toont Studio dit en voert niet stilzwijgend iets anders uit.
- Voor echte vlucht: geen automatische start vanuit lesstap, Buzz of succesvolle sim. Vereis toegewezen set, bestaande onafhankelijke veiligheidschecks en bewuste bevestiging. Hardwarestatus en resultaten gescheiden houden van simstatus.
- Een offline conceptvisualisatie mag nooit code uitvoeren op een drone. De conceptvisualisatie is niet de simulator. Ook zonder drone kan de student de theorie en simoefeningen volgen; fysieke resultaten blijven niet uitgevoerd.

## 5. Conceptvisualisaties

Het zelfstandige [Lesson Lab](../interactives/lesson-lab.html) is een prototype zonder externe dependencies of hardwaretoegang. Koppel de volgende IDs aan de bijbehorende lespassages. De grafiek is vereenvoudigd; echte motion-, sensor- en mappingprestaties worden niet gesimuleerd.

| ID | Level | Interactie / leeruitkomst |
| --- | --- | --- |
| flow | 2 | Wachttijd aanpassen, instructievolgorde zien |
| vectors | 2 | vx/vy aanpassen, tekenen en resultante zien |
| yaw | 2 | Hoek wijzigen, body-frame versus wereldframe |
| sensors | 3 | Richting, afstand en ontbrekende waarde |
| threshold | 4 | Afstand/grens aanpassen, boolean en ontbrekende waarde |
| states | 5 | Stap door normale, geblokkeerde en onbekende route |
| mapping | 6 | Meetpunten tonen, drift veranderen |

Beoogde integratie: lokaal, toetsenbordbedienbaar, met tekstlabels, zonder netwerk, scriptsandbox zonder hostcommando's, geen auto-run van studentcode. Test op de cursuslaptop (8 GB RAM), ook offline en bij verschillende venstergroottes. Bewaar statische alternatieven in Markdown.

## 6. Lesstappen en coaching

De `steps.json`-bestanden voor Level 1–6 zijn **voorstelmetadata**, nog geen bestaand Studio-contract. Iedere stap bevat een stabiele `id`, letterlijke Markdown-`heading`, geschatte minuten, activiteit, optioneel visualisatie-ID, checkpoint, hints en reflectie. De huidige metadata bevat vooral handmatige checkpoints; bij de schermuitwerking specificeren we per stap bij voorkeur betrouwbare automatische voltooiing volgens onderstaande ontwerpregel. Een bestaande handmatige markering is geen bewijs dat automatische beoordeling al is geïmplementeerd. De volgorde en geschatte tijd zijn indicatief, nooit deadlines. Als een kop verandert blijft de ID gelijk en moet de verwijzing worden bijgewerkt.

Fysieke veiligheidsbevestigingen en niet-meetbare begripsresultaten blijven handmatig. Een host kan betrouwbare automatische events toevoegen (bijvoorbeeld USB-herkenning, controllerinput, quizfeedback, telemetryprogressie, console-uitvoer of sim voltooid); eventnamen en betekenis worden eerst gezamenlijk vastgesteld. De Level 1-schermnotities bevatten voorstellen voor deze gates, timers en voortgang, geen runtime-contract. Meerkeuzevragen hebben 2–4 opties, één correct antwoord, directe uitleg en herkansing. Een run-complete-event bewijst geen begrip of fysieke veiligheid. Verdiepingen zijn apart gemarkeerd en blokkeren niets. Docent bevestigt fysieke resultaten.

Vaste hints werken zonder LLM. Buzz vraagt eerst wat de student verwacht, geeft een korte hint en daarna zo nodig uitleg of een vergelijkbaar voorbeeld. Pauzeer coaching tijdens vlucht en fysieke checks. Geen automatisch herschrijven van code, geen volledige challenge-oplossingen of vrijgave. Vraag geen privégegevens.

Buzz Brain importeert op dit moment goedgekeurde passages via een vastgezette commit, pad, kop en digest. De nieuwe studentleskoppen en de repo-hernoeming vereisen herziening van de allowlist en pin in een afzonderlijke taak na menselijke review. Importeer uitsluitend goedgekeurde studentpassages; geen ontwikkelblokken, docentoplossingen, privédata of volledige challenges als antwoordbron. Test oplossingslekkage en regressie.

## 7. Auto-completion als standaard leerervaring (4 december 2026)

**Ontwerpbesluit:** vanaf Level 1 tot en met de Final Challenges werkt de tutorial waar mogelijk met automatische herkenning van leeractiviteiten en resultaten. Studio ziet wat de student doet, geeft onmiddellijk begrijpelijke feedback en ontgrendelt de volgende kernstap pas wanneer de beoogde activiteit aantoonbaar is uitgevoerd. Het doel is begeleiding en een gevoel van succes, niet surveillance, tijdsdruk of het afdwingen van één oplossing.

### 7.1 Kies de passende voltooiingsvorm per scherm

| Type scherm | Bewijs | Doorgang |
| --- | --- | --- |
| Introductie, uitleg of naslag | Student leest en kiest Volgende | Vrije navigatie; geen kunstmatige leestimer |
| Interactieve visualisatie | Betekenisvolle bediening, bijvoorbeeld beide hoverstanden getest | Automatisch behaald; reflectie indien nodig |
| Quiz | Correct antwoord na directe uitleg en herkansing | Automatisch per vraag; 2–4 opties |
| Software- of hardwarehandeling | Betrouwbare actuele hoststatus, bijvoorbeeld toegewezen controller of drone verbonden | Automatisch wanneer de toestand klopt |
| Code-oefening | Relevante codeanalyse, geslaagde gecontroleerde uitvoering en toetsbare uitkomst | Automatisch waar de combinatie voldoende bewijs levert |
| Simulatie of echte vlucht | Geldige sessie, gebeurtenissen, input, telemetry en verwacht gedrag | Automatische deelresultaten; fysieke bevestiging waar nodig |
| Fysieke veiligheid of niet-meetbaar inzicht | Expliciete student- of docentbevestiging, reflectie of vraag | Handmatige gate; niet afleiden uit aanwezigheid van data |

Niet elke pagina hoeft een checkpoint te hebben. Automatisch voltooien en automatisch naar het volgende scherm gaan zijn twee verschillende zaken: toon succes meteen; laat de student normaal zelf Volgende kiezen. Gebruik automatische overgang alleen bij een expliciet ontworpen, veilige stap (bijvoorbeeld een begeleide timerfase in Level 1), met duidelijke feedback en tijd om te reageren. Nooit een vlucht of code-run starten door een overgang.

### 7.2 Code begrijpen zonder één antwoord af te dwingen

Studio kan lokaal en binnen de bestaande editor/runner signalen combineren:

- Statische analyse van het werkelijk bewerkte studentgedeelte van de code (bijvoorbeeld syntax, AST, variabelen, functieaanroepen, voorwaarden, loops en relevante wijzigingen). Geen verplicht letterlijk codefragment of variabelenaam tenzij het leerdoel dat specifiek vraagt.
- Uitvoergegevens uit een bewuste Run: diagnostics, console-uitvoer, afhandeling van normale en afwijkende invoer en veilige beëindiging. Gebruik gecontroleerde testcases waar zinvol.
- Simulator- en hardwaregedrag: bijvoorbeeld waargenomen beweging, sensorwaardes, stopbeslissing, verzamelde meetpunten of spelgebeurtenis.
- Koppel het resultaat aan de uitgevoerde codeversie, het doel, de stap, de eigen set en de huidige sessie. Na relevante codewijziging is een eerdere run niet automatisch bewijs voor de nieuwe versie; laat opnieuw testen als dat voor het leerdoel nodig is.

Een syntaxcheck of aanwezigheid van een if-statement bewijst geen correcte logica. Alleen een geslaagde run, het afdrukken van een verwacht woord of een getal in de editor is evenmin voldoende. Accepteer gelijkwaardige geldige oplossingen. Een verplichte wijziging, zoals een wachttijd aanpassen, wordt beoordeeld op de bedoelde verandering en het effect, niet op het exacte tekstverschil. Voor open opdrachten gebruikt Studio alleen toetsbare gedragscriteria; voor begrip of kwaliteit die niet betrouwbaar meetbaar is blijft een reflectievraag of docentbeoordeling beschikbaar. De leerling schrijft zelf code en kiest zelf Run; geen verborgen hardware-uitvoering als test.

### 7.3 Voorbeelden per level

| Level | Automatisch toetsbaar (voorstel) | Apart bevestigen |
| --- | --- | --- |
| 1 - Fly! | USB-status, noodstopinputs in trainer, assen, quiz, gemeten vluchtbewegingen, landing | Vlieggebied, fysieke toestand, toestemming, niet-meetbare vliegkwaliteit |
| 2 - Python Flight | Gewijzigde wachttijd, correcte volgorde en gemeten simgedrag, vier zijden en gecontroleerd einde | Uitleg van referentiekader; fysieke proef |
| 3 - Sensors | Actuele sensoraflezing, relevante console-uitvoer, objectrichting in gecontroleerd scenario | Werkelijke opstelling en verklaring van ontbrekende meting |
| 4 - Don't Crash | Test boven/op/onder grens en onbekende waarde; begrensde herhaling en stopgedrag | Fysieke stopmarge en veiligheid |
| 5 - Obstacle Avoidance | Normale route en geblokkeerde route in simulatie; juiste beslisuitkomst | Fysieke omweg en ruimte |
| 6 - Explore | Lijst met geldige meetpunten, kaartpunt uit oefendata, gewijzigde siminstelling | Herkomst, drift en kaartinterpretatie |
| Final | Gekozen kerncriteria, normale en afwijkende testcase, veilige beëindiging | Eigen uitleg, kwaliteit en eventuele echte vlucht |

Dit zijn ontwerpkandidaten, geen beschikbare events of gevalideerde thresholds. Ontwerp iedere check vanuit het leerdoel en de daadwerkelijk beschikbare betrouwbare data.

### 7.4 Voortgang, overslaan en opnieuw proberen

Voorgestelde voortgangstoestanden: open, bezig, behaald (automatisch), handmatig bevestigd, opnieuw proberen, onbekend/niet meetbaar en overgeslagen. Toon tekst en icoon naast kleur. Houd simresultaten en hardware-resultaten afzonderlijk bij. Volgende is bij een verplichte oefening standaard geblokkeerd totdat de criteria zijn gehaald. Toon duidelijk wat nog ontbreekt, geef een concrete volgende actie of een vaste hint en bied opnieuw proberen aan. Geen straf voor fouten.

Voorstel voor een expliciete functie **Stap overslaan**: beschikbaar bij optionele oefeningen en voor niet-veiligheidskritische kernactiviteiten wanneer de docent dit toestaat of de cursus in vrije oefenmodus staat. Vraag bevestiging, registreer overgeslagen in plaats van behaald, laat later terugkeren en toon open kerncriteria in de samenvatting. Docent kan niet-meetbare leerresultaten bevestigen wanneer de uitvoering daadwerkelijk is waargenomen. Geen stilzwijgende doorloop en geen automatische completion bij onbeschikbare data. Bij een ontbrekende drone kan de student een afzonderlijke sim-only route volgen; dit vervangt geen fysieke kwalificatie.

Een skip, docentbevestiging of oude completion kan nooit een actuele safetygate, settoewijzing, accugrens, noodstop of andere hostbeveiliging omzeilen. Voortgang resetten start geen hardware of code. Hervatten begint vanuit een veilige toestand, met verse preflight waar vereist.

### 7.5 Architectuur, coaching en gegevens

De Learning Engine verwerkt lokaal betrouwbare hostevents en deterministische criteria; hij is eigenaar van lesvoortgang. De onafhankelijke veiligheidslaag blijft eigenaar van vliegtoestemming en stopgedrag. Eventcontract, tijdvensters, toleranties, codeanalyse en tests worden samen met Studio ontworpen en gevalideerd. Geen willekeurige expressies of uitvoerbare instructies uit Markdown/metadata, geen nieuwe toegang tot radio, shell of netwerk.

Buzz ontvangt uitsluitend de huidige stap, relevante samenvatting van voortgang, toegestane code en diagnostics. Buzz kan aangeven wat nog ontbreekt, vragen stellen en een succes vieren, maar keurt geen checkpoint goed, voert niets uit en kan geen gate wijzigen. De basis werkt zonder LLM. Bewaar alleen benodigde voortgang en bewijs lokaal; geen permanente toetslogging van iedere toetsaanslag, geen externe overdracht en geen ranglijst op snelheid. Wis cursistgegevens via de bestaande resetprocedure.

### 7.6 Acceptatiecriteria voor iedere automatische check

Leg bij lesontwikkeling het observeerbare criterium, de databron, benodigde versheid en context, gedrag bij fout/ontbrekende data, fallback en de relatie met veiligheid vast. Test minimaal een geslaagde poging, onjuiste poging, leeg of verouderd bewijs, verkeerde sessie of set (indien relevant), herhaling/reset en een gelijkwaardige oplossing bij codeopdrachten. Test ook skip en sim-only zonder onterechte completion. Checkpoints mogen realtimebesturing niet vertragen. Houd afhandeling en coaching bruikbaar zonder internet of AI.

## 8. Releasecriteria

- [ ] SDK-contract, eenheden en referentiekader vastgelegd en getest.
- [ ] Zelfde studentcode in sim en hardware, met expliciete targetselectie en afzonderlijke fysieke validatie.
- [ ] Offline lesrenderer en metadata, hervatten, gecontroleerd overslaan en hints zonder AI.
- [ ] Automatische completion per meetbare kernactiviteit, betekenisvolle code-/gedragstoetsen, betrouwbare bewijsbinding, foutgevallen en afzonderlijke sim/hardware-resultaten gevalideerd.
- [ ] Visualisaties technisch en didactisch gereviewd op referentielaptop.
- [ ] Docentstartvoorbeelden voor Levels 4–6 en Final Challenges, begrensd en getest.
- [ ] Echte droneproeven met afgebakende vliegzone, gevalideerde limieten en onafhankelijk veiligheidsmechanisme.
- [ ] Beginnerpilot van vier uur, timing per kernstap, tweede docent, printproef en feedback.
- [ ] Afzonderlijke vieruurspilot voor één gekozen Final Challenge.
- [ ] Geteste cursuscommit, Studio, firmware, SDK, Buzz en modelversie in release-manifest.

Alle criteria staan open. Geschreven inhoud is geen bewijs van technische uitvoering of fysieke veiligheid.
