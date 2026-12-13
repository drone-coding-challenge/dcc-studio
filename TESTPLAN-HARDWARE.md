# Testplan hardware (echte drone)

Voor een mens, niet voor een AI. Versie van de software: zie `VERSION` (nu 0.9.6).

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
