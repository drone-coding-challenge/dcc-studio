# Testplan hardware (echte drone)

Voor een mens, niet voor een AI. Het actieve versienummer staat in `VERSION`.

## Les 1 Fly! (0.9.13)

Gebruik de ontwikkelmap en de bestaande virtuele Python-omgeving op Ubuntu 24.04. Gebruik tijdens een proef met een aangesloten controller één Studio-instantie die de controller leest. Voor de eerste doorloop volstaat de virtuele bediening.

```bash
source .venv/bin/activate
python tools/check_lessen.py
python -m unittest -v test_tutorial
python start_interface.py --sim --no-browser --port 8081
```

Open [Studio in simulatie](http://localhost:8081/?geenrondleiding=1). Kies **Les → Les 1 - Fly!**. Onder **Admin → Tutorial Lab** kun je direct naar ieder scherm springen. Voer de offlineproef uit zonder internetverbinding en met de lokale Studio-server aan.

| Pakket | Proef | Verwacht |
| --- | --- | --- |
| A · 1–5 | Open een nieuw lesprofiel. Bekijk de drie uitlegschermen, open de les opnieuw en ga naar de fysieke checklist en USB. | De hervatknop verschijnt na opgeslagen bezoek. Vier controles zijn afzonderlijk. USB krijgt in simulatie de status overgeslagen. |
| B · 6–9 | Oefen beide stops afzonderlijk, daarna acht stickrichtingen en beide Hover-standen. Houd eerst een stick vast en laat die daarna los. | Alleen nieuwe input telt. De trainer geeft de echte configuratie weer bij een geschikte controller. De virtuele drone beweegt zonder een echte vlucht te starten. |
| C · 10–12 | Vergelijk een patroonvloer met een effen vloer, beweeg de hoogteslider en geef eerst een fout antwoord in de quiz. | De twee vloer- en hoogtesituaties worden afzonderlijk geregistreerd. De quiz vraagt vier juiste antwoorden en laat herkansen toe. |
| D · 13–17 | Gebruik in Lab de scenario's Set afwezig, Verouderde telemetrie, Flow deck ontbreekt en Preflight geweigerd. Wissel van set of verbreek de verbinding. | Elk ontbrekend vereiste houdt de bijbehorende stap open. De drie fysieke checklisten hebben hun eigen bevestiging. |
| E · 18–24 | Laat de simulator eerst neutraal. Start elke vlucht bewust. Oefen beide richtingen per as. Probeer tussentijds landen, het venster verlaten en noodstop. | Fasebewijslast komt uit input plus waargenomen beweging. De timer start geen vlucht. Een onderbreking vraagt om een nieuwe poging op de grond. |
| F · 25–30 | Voer First Flight Practice uit, land bewust en probeer een optionele verdieping. Sla een andere optie over. Open les 2 vanuit het resultaat. | De simulatormissie toont alleen gemeten resultaten. Een onvolledige vlucht telt niet. De afsluiting geeft sim, fysieke voorbereiding en opties apart weer. |

Controleer na ieder Lab-scenario dat het studentenpaneel dezelfde opgeslagen voortgang houdt. Gebruik **Testvoortgang wissen**, sluit het Lab en open het opnieuw. **Geldige simulatorfase** en **Veilig afgeronde missie** zijn herkenbare testscenario's. De Playcity-kaart gebruikt een eigen schema met straten, rotonde, huizen en groene vlakken. De productreferentie staat in DCC Course. De losse foto zat niet bij deze oplevering. [Cursusreferentie vlieggebied](lessons-source/assets/reference-library/environments/flight-area/README.md)

Voor de fysieke voorbereiding start je Studio zonder `--sim`, eerst met de Crazyflie uit en de accu los. Herhaal de USB-proef hieronder, de controllerkaart en de twee noodstopinputs met motoren uit. Gebruik daarna onder docenttoezicht de dronekaart van de expliciet toegewezen set en de normale Studio-verbinding. De bestaande Panel-procedure vraagt apart om bevestiging voor de motortest. Bevestig in de les welke set fysiek reageerde. Controleer fysieke werking uitsluitend volgens de veiligheidsafspraken hieronder. Controleer verse telemetrie, Flow deck, vloersensor, positiesignaal en de actuele Studio-preflight. Estimatorstabiliteit blijft een afzonderlijke validatie.

De fysieke voorbereiding op deze versie is nog niet gevalideerd. Voor begeleid echt vliegen is eerst afzonderlijke review van de hostveiligheid en een door een mens uitgevoerde validatie nodig. De les biedt de vluchtfasen en vliegopdrachten op dit moment in de geïsoleerde simulator. De proef gaat over voortgang en bediening in die simulator.

| Checkpoint | Bewijs en herkansing |
| --- | --- |
| USB en noodstop | Crazyradio-beschikbaarheid en stickinput uit de actuele verbinding. De noodstoptrainer registreert een nieuwe spatie en een afzonderlijke druk op de ingestelde controllerknop. Sluit opnieuw aan, zet sticks neutraal en herhaal de oefening na wisselen van controller. |
| Assen, Hover en concepten | Registreert richting per as, bewegen en loslaten in beide Hover-standen, interactie met beide voorbeeldvloeren en een hoge en lage stand van het grondeffectdiagram. De quiz vraagt één correct antwoord per vraag. Herhaal een gemiste interactie of kies opnieuw. |
| Toegewezen set en preflight | De gekozen set moet actuele sensordata leveren. Motortestmeting hoort bij die verbinding en vraagt bevestiging van wat de student daadwerkelijk zag. Een ontbrekend Flow deck, positie- of vloersignaal, ongeldige hostcontrole of sticks uit het midden houdt de preflight open. Controleer opnieuw na verbindingsverlies. |
| Simulatorfasen en opdrachten | De eigen virtuele Studio-set combineert stickinput met richting en verandering van gemeten positie, yaw en hoogte. De stabiele take-off en hover hebben hun eigen tijdvenster. Verouderde invoer onderbreekt de poging. De simulatie controleert bij landing de toestand op de grond en uitgeschakelde virtuele motoren. Een nieuwe poging begint vanaf de grond. |
| Optioneel en afsluiting | De kern telt na gecontroleerde simulatorlanding. Experimenten en verdieping hebben aparte observatie of reflectie. De exacte uitvoering van het challengeparcours vraagt ook om observatie door de student. Overgeslagen opties blokkeren de afsluiting niet. |

**Ontwikkelcontrole.** In Edge is de volledige studentenroute met verkorte fasevensters doorlopen, met externe HTTPS-verzoeken geblokkeerd. In het Lab zijn alle 30 schermen en positieve en negatieve scenario's geopend. De tien gerichte tests controleren onder meer de normale fasevensters, motortoestanden in de simulator, scheiding van resultaten en blokkering op een fysieke host. `test_alles.py` slaagde voor 38 van 40 tests. De twee bekende Windows-fouten gebruiken `os.mkfifo` en `os.killpg`. Playwright was op de ontwikkelmachine niet beschikbaar.

## Tutorial Foundation (0.9.12)

Gebruik de Studio-ontwikkelmap op Ubuntu 24.04 en de bestaande cursusomgeving. Het voorbeeld gebruikt poort 8081, naast de gebruikelijke poort 8080.

```bash
source .venv/bin/activate
python tools/check_lessen.py
python start_interface.py --sim --no-browser --port 8081
```

1. Open [Studio in simulatie](http://localhost:8081/?geenrondleiding=1). Open **Les → Les 1 - Fly!**. Bekijk de drie leerdoelen, de missieroute en de negen benodigdheden.
2. Controleer bij **Safety check** dat vier lege vakjes zichtbaar zijn. Ga met Tab naar een vakje en gebruik Enter om het af te vinken. **Volgende** komt vrij na vier bevestigingen. Spatie blijft de noodstop.
3. Kies op het USB-scherm **Verder in simulatie**. De stap meldt dat de USB-controle is overgeslagen. **Volgende** opent de naslag. Ga terug naar de checklist en controleer dat die opnieuw leeg is.
4. Open **Admin → Tutorial Lab** en kies Les 1, scherm 5. Doorloop de zeven USB-scenario's en daarnaast **Status onbekend** en **Controller losgekoppeld**. Alleen **Beide apparaten, met stickinput** levert een geslaagde USB-check op. Test ook **Simulatieroute**, **Stap resetten** en **Testvoortgang wissen**. Sluit en heropen het Lab en controleer de studentvoortgang in het Les-paneel.

Voor de fysieke USB-proef sluit je de simulatietest af. Gebruik één hardware-instantie van Studio. Houd de Crazyflie uit en de accu los. Start de hardwaremodus vanuit dezelfde map.

```bash
python start_interface.py --no-browser --port 8081
```

5. Gebruik **Admin → Tutorial Lab → Live status** en kies scherm 5. Test zonder apparaten, met elk apparaat afzonderlijk en met beide apparaten. Wacht tot de app om stickinput vraagt. Beweeg dan een stick. Bekijk de actuele statustekst, de oplichtende aansluiting en **Volgende**. De browser en de Linux-driver moeten het apparaat op de cursuslaptop daadwerkelijk herkennen.
6. Trek de controller uit na voltooiing. Controleer dat de USB-status opnieuw ongeldig wordt. Sluit hem opnieuw aan met de sticks in het midden en beweeg daarna een stick. Herhaal met de Crazyradio. Laat de stick los en sluit het Lab. Herhaal de USB-stap in de studentroute en controleer dat het actuele resultaat alleen bij hardwarevoortgang verschijnt.

Bij **Gedetecteerd**, **Fout** of **Status onbekend** blijft de fysieke checkpoint open. Studio vergelijkt de USB-productnaam en seriedescriptor van de Crazyradio 2.0 met de inventaris van cflib en controleert of Studio de radioservice zelf bezet houdt. De proef test geen daadwerkelijke radioverbinding met een drone. De controllercheck gebruikt de USB-productbeschrijving en vier stickassen van Linux joydev. Controleer op de cursuslaptop het juiste model, de USB-rechten, het loskoppelen en neutraal loslaten bovenaan de les.

De benodigdheden gebruiken zes afbeeldingen uit de Course-referentiebibliotheek. Prop guards, USB-kabel en speelmat hebben tijdelijke lijntekeningen. Voor definitieve beelden zijn een losse set prop guards, de bedrade cursuscontroller met de USB-kabel en de eigen speelmat met vloerpatroon nodig. Het USB-diagram toont de twee aansluitsituaties schematisch.

## Eerdere hardwaretests

## Veiligheid vooraf
- **Geen enkele stap hieronder start een vlucht of motortest.** Gebruik geen knop als Opstijgen, Motortest, Missie of een script dat motoren aanstuurt.
- Doe de test **zonder propellers** op de motoren, de drone op een vlakke ondergrond, accu alleen aangesloten waar een stap dat vraagt.
- Gebruik één drone met je eigen nummer. Een andere drone in de buurt: uitzetten.
- Test dus ook niet tijdens een vlucht van iemand anders (zeker niet punt 10, bijwerken).

## Voorbereiding
- [ ] Paneel gestart met `python start_interface.py` (zonder `--sim`) of via de service, browser op http://localhost:8080
- [ ] Crazyradio 2.0 nog **niet** ingestoken (nodig voor punt 1)
- [ ] Drone uit, accu losgekoppeld, volle accu klaarliggen
- [ ] Les-paneel open (knop **Les** in de bovenbalk), les 0 (level-0), Buzz zichtbaar

Invullen: **G** = goed, **F** = fout. Noteer bij fout wat je zag.

| # | Wat je doet | Wat je moet zien | G / F | Opmerkingen |
|---|---|---|---|---|
| 1 | **Crazyradio herkennen (stap 10).** Ga naar stap 10 "Sluit de Crazyradio aan". Steek de Crazyradio in een usb-poort van de laptop (niet via een hub). | De stap wordt vanzelf afgevinkt (gebeurtenis `usb_detected`). De meter laat 1 radio zien. Terminal: `lsusb \| grep -i 1915` geeft een regel. | | |
| 2 | **Drone verbinden (stap 11).** Zet de drone aan (accu aan, powerknop bij M1). Klik in het Panel op de grote knop bij Drones. | Er verschijnt een kaart voor jouw genummerde drone. De stap "Verbind jouw Crazyflie" wordt vanzelf klaar. LED M4 flikkert (radioverkeer). | | |
| 3 | **Telemetrie (stap 12).** Laat de drone verbonden staan. Kijk in het Panel naar de metingen. Kantel de drone voorzichtig met de hand (motoren blijven uit). | Accustatus en link quality zijn zichtbaar. De attitudeweergave beweegt mee. De stap wordt vanzelf klaar. | | |
| 4a | **USB eruit na een afgeronde stap.** Terwijl stap 10 klaar is: trek de Crazyradio uit de laptop. | Het Panel meldt dat de verbinding weg is, de drone-kaart verdwijnt of wordt grijs. Geen foutmelding die blijft hangen, paneel blijft werken. | | |
| 4b | Steek de Crazyradio weer in. | Radio wordt weer herkend, verbinden kan opnieuw. Wat gebeurt er met de eerder afgeronde stappen? (blijven klaar / vervallen: noteer.) | | |
| 4c | **Verbinding weg na een afgeronde stap.** Terwijl stap 11 en 12 klaar zijn: zet de drone uit (of ga ver weg uit radiobereik). | Verbindingsstatus gaat naar verbroken, telemetrie stopt, geen vastlopen van het paneel. | | |
| 4d | Zet de drone weer aan, verbind opnieuw. | Verbinding en telemetrie komen terug zonder de server te herstarten. | | |
| 5 | **Checklist (accu en decks).** Ga naar de checklist-stap in het Les-paneel. Controleer met de echte drone de punten over accu en decks. Klik **Ik heb alles gecontroleerd**. | Punten komen overeen met wat je echt ziet (accu vol, Flow Deck herkend). De stap kan niet worden overgeslagen. Na de knop wordt de stap klaar met vinkje. | | |
| 6a | **Hulphints met Buzz.** Ga naar een stap die je bewust niet uitvoert (bijv. stap 10 zonder radio). Wacht 30 s, daarna 90 s en 180 s. (Sneller testen kan met `?hintsnel=1` achter de url.) | Buzz vliegt naar een plek in het paneel die kan helpen en toont de tip. | | |
| 6b | **Hulphints zonder Buzz.** Zet Buzz uit of gebruik een installatie zonder Buzz. Herhaal de wachttijden. | Het paneel toont de tip zelf, met een rand om het doel. Geen foutmelding. | | |
| 6c | Veiligheids- of checklist-stap, wacht 30 s. | Alleen een herinnering, geen verwijzing naar een knop met motoren. | | |
| 7 | **Buzz in het dock.** Druk lang op Buzz (of Alt+B, of het dock-knopje in de bovenbalk). Wacht langer dan 30 s op een stap. Open de chat. Herlaad de pagina. | Buzz vliegt kleiner naar het huisje, het luik gaat open en sluit. Alleen oogjes en propeller steken uit. In het dock geen hints en zegt hij niets uit zichzelf. De chat werkt wel. Na herladen zit hij nog in het dock. Lang drukken haalt hem eruit. | | |
| 8a | **Accuwaarschuwing bijna leeg.** Gebruik een accu die bijna leeg is (onder 5%, maar boven 1%) en verbind. Of alleen simulatie: dit onderdeel is met de nepdrone-optie "Accu 4%" getest, echte accu is nog niet getest. | Een band onder de bovenbalk "bijna leeg" voor die drone. Geen geluid. De drone doet niets (landt niet vanzelf). | | |
| 8b | **Accuwaarschuwing leeg.** Accu op 1% of lager. | Band "leeg", met melding om te laden (laadstation). Geen geluid, geen actie op de drone. | | |
| 8c | Sluit de band. Laad de accu daarna boven 7%. | Band sluit. Zakt de accu verder, dan komt hij terug. Boven 7% verdwijnt hij zelf. | | |
| 9 | **Geluid aan en uit.** Klik op de luidspreker-knop in de kop van het Les-paneel. Rond een stap af, klik de checklist, verbind de drone. Herlaad de pagina. | Aan (standaard): zacht geluidje bij stap klaar, checklist, verbinding, hint, Buzz vliegt/dockt, les klaar. Uit: stil, ook na herladen (instelling wordt bewaard). Geluid is laag, niet schrikken. Waarschuwing bij 8 maakt nooit geluid. | | |
| 10 | **Laptop bijwerken met `update.sh`.** Alleen als **geen drone vliegt of verbonden is** en je sudo-wachtwoord hebt. Op de laptop: `./update.sh` (of het icoon **Crazyfly Coding updaten**). | Script haalt de nieuwste versie op, werkt pakketten bij, zet rechten goed, zet het update-icoon neer en herstart het paneel. Vraagt om sudo. Daarna: paneel opent weer op http://localhost:8080, versie in de kop klopt met `VERSION`, Crazyradio wordt nog herkend (herhaal punt 1 kort). Staat er nog de oude installatie (`CrazyflieDroneCoding`), dan weigert `update.sh` en moet `nieuwe_laptop.sh` gebruikt worden. | | |

## Rondleiding en controller-rondleiding (versie 0.9.3 en 0.9.4)
Doe dit met de drone **uit of stil op de grond**, zonder propellers. Een drone die vliegt, hoort de rondleiding niet te laten starten.

| Nr | Wat je doet | Wat je moet zien | Goed / Fout | Opmerkingen |
|---|---|---|---|---|
| 11 | Wis `data/rondleiding.json` (of gebruik de Admin-reset) en herlaad de pagina. | Na een paar seconden een kaart "Wil je een rondleiding?" met Ja, Nee en Later. | | |
| 12 | Kies Ja. Druk tijdens de rondleiding op T, L, W, A, S, D en 1 tot 9. | De drone doet niets en het logboek meldt niets. De rondleiding loopt gewoon door. | | |
| 13 | Druk op de spatiebalk tijdens de rondleiding. | De Noodstop werkt (melding of motoren uit). De Noodstop en de accuband zijn nooit grijs of wazig. | | |
| 14 | Klik op Instellingen > **Rondleiding** en loop alle stappen door met Volgende, daarna met de pijltoetsen. Eindig met Escape en met de klik op het tabblad Scripts. | Elke stap licht het juiste onderdeel op. Escape stopt, klik op Scripts gaat verder. Met Buzz: hij vliegt mee en gaat daarna terug (ook in zijn huisje). | | |
| 15 | Sluit een echte controller met usb aan. Open Instellingen > **Uitleg controller**. Bevestig de veiligheidsstap. | De stap "Sluit de controller aan" gaat vanzelf verder met "Controller gevonden: ...". | | |
| 16 | Bekijk de animatie en kies Volgende. Druk bij "Probeer het zelf" op elke knop en beweeg elke stick. | De getekende controller licht per knop en stick op. De melding "Oefenmodus: de drone reageert niet" staat er. De drone reageert nergens op, ook niet in de lucht-knoppen van het Panel. | | |
| 17 | Houd een stick scheef of een knop ingedrukt en druk op Escape. Laat daarna los. | Na Escape doet de controller niets zolang hij nog scheef of ingedrukt staat. Pas als alles los is, werkt de besturing weer (probeer dit **zonder** dat de drone vliegt: kijk in het Panel of de stick-weergave weer reageert). | | |
| 18 | Start een tweede keer de controller-rondleiding terwijl een andere persoon een drone **niet** laat vliegen, en laat dan (alleen als dat veilig kan) een drone in de simulatie vliegen. | De rondleiding start niet als een drone vliegt, en stopt direct als er alsnog een drone de lucht in gaat. | | |

## Afsluiten
- [ ] Verbinding verbreken in het Panel, drone uit, accu los
- [ ] Alle fouten (F) genoteerd met punt-nummer, versie en wat je zag
- [ ] Ingevuld door: ______________  Datum: ______________  Laptop: ______________  Drone nr.: ______

## Nog niet bekend (invullen na de test)
Gedrag van eerder afgeronde stappen na punt 4 is in de code niet vastgelegd in dit plan; noteer wat je ziet.
