# Buzz en het Les-paneel: analyse (alleen lezen)

Bronnen: `web/buzz-panel.js`, `web/buzz-bridge.js`, `web/style.css` (r. 429-441), `web/index.html` (r. 38, 456-498), `web/cursus.js`, `web/cursus.css`, `gui/buzz.py`, `gui/admin.py`, `issues.txt` #001.
Het figuurtje zelf (`external/dcc-buzz`) staat niet in deze repo en niet op deze computer; wat daarin gebeurt (slepen, vliegen) kon ik niet lezen.

## 1. Wat is Buzz, waar staat hij, hoe toont hij hints

- Buzz is een losse webcomponent `<buzz-assistant>` (`dcc-buzz`) plus een lokaal "brein" (`dcc-buzz-brain`) met een Ollama-taalmodel. Beide komen uit `external/` via `tools/buzz_installeren.sh`, vastgezet in `external/BUZZ_VERSIES`. Ze staan niet in de repo (#001, open); `external/` bevat hier alleen `BUZZ_VERSIES`.
- Aanwezig als: Buzz aan staat in Admin én beide mappen bestaan (`gui/buzz.py:61`, `usable`). Zo niet, dan blijft alles weg, zonder foutmelding (`buzz-panel.js:340`).
- Plek: rechtsonder, `.buzz-dock` (`style.css:430`, `right:14px; bottom:10px`, z-index 40). Het speelveld is heel het scherm: `.buzz-stage` (`inset:0`, z-index 39, `pointer-events:none`), Buzz zweeft en vliegt daarin vrij.
- Uitingen: tekstballon (`buzz.speak`), gezicht en gebaar uit een antwoord (`buzz-bridge.js`), effecten (confetti, vonken, rook) en scenes.

## 2. Naar een willekeurig element bewegen

- Er is geen "ga naar selector". Wel bestaat `buzz.playAnimation('fly-to', { target: {x, y} })` (`buzz-panel.js:329`, schermcoördinaten) en `buzz.lookAt(element)` (`buzz-bridge.js:77`, alleen kijken).
- Bridge heeft een vaste lijst `targets` (`code_editor`, `console`, `lesson: null`, `buzz-panel.js:346`). `lesson` is al gereserveerd maar leeg.
- Nodig: een kleine functie die een doelnaam uit een vaste lijst omzet naar het element, het rechthoekje meet (`getBoundingClientRect`) en een punt naast het element kiest, en dan `fly-to` met dat punt aanroept. Of `fly-to` botsingen met andere elementen aankan, hangt van `dcc-buzz` af (niet gelezen).

## 3. Bestaande hints

- Proactief, vaste Nederlandse tekst in de code (`buzz-panel.js:254-290`): welkom ("Hoi! Ik ben Buzz…"), foutmelding in console, "Het script is klaar", plus effecten bij start, stop, noodstop, drone verbonden en geland. Werkt zonder AI: dit is vaste tekst, geen taalmodel.
- Alles wat Buzz echt uitlegt komt van het brein via `/api/buzz/ask`: dus wel AI en Ollama. Hintniveau 0-5 staat in Admin (`buzz_hint_level`). Schakelaars `buzz_ev_*` en `buzz_talk_gap` (90 s) staan ook in Admin.
- Hints per lesstap bestaan niet bij Buzz. `cursus.js` toont wel `s.hints` als uitklapbare tekst "Hint" in de stapkaart, zonder Buzz.

## 4. Zonder Buzz

- Er verschijnt niets (geen Buzz, geen knop "Chat met Buzz"). Het Les-paneel werkt gewoon.
- Het Les-paneel kan zelf een hint tonen: een regel in de stapkaart na een wachttijd. Dat is al bijna aanwezig (`s.hints`), alleen zonder timer. Aanpassing is klein en hangt niet van Buzz af.

## 5. Buzz en het Les-paneel nu

- Les-paneel: `position:fixed`, rechts, onder de bovenbalk, z-index 50, breedte `--les-w`. Buzz-dock 40, stage 39, snelle vraag 41, chat 59, handleiding 60.
- Het Les-paneel (50) ligt dus boven de dock (40) en stage (39). Sinds 0.5.3 schuift `buzz-panel.js` de stage en de dock links van het paneel (`placeChat`, `fitStage`). Daarom stopt Buzz aan de zijkant: de stage is bewust smaller gemaakt, zodat hij niet onder het paneel verdwijnt.
- Zowel naast als over het paneel heen: de stage moet weer heel het scherm beslaan en boven het paneel liggen (z-index boven 50, bijvoorbeeld de stage 55 en de dock 56, onder chat 59). Het paneel moet dan geen klikken verliezen: stage blijft `pointer-events:none`, alleen Buzz zelf pakt klikken. De huidige verschuiving (0.5.3) moet dan een keuze worden: standaard naast, en alleen over het paneel als hij een stap aanwijst. Voor langs de lesinhoud vliegen is het hoogste z-index genoeg; ontwijken van tekst is niet nodig als hij tijdelijk blijft.

## 6. Dock / rustplek

- Er is geen dock als rustplek. `.buzz-dock` is alleen de vaste startplek rechtsonder met de snelle vraag erboven. Er is ook geen "klein station links naast de knop Chat met Buzz".
- Toestand: niets wordt opgeslagen over de plek. Alleen het gesprek staat in `sessionStorage` (`buzz-panel.js:46`, tot 80 berichten) en "welkom gezien" in `sessionStorage`. Na paginavernieuwing begint Buzz weer rechtsonder, ook als hij was versleept.
- Nodig voor een dock: een element naast `#buzz-chat-open` (bovenbalk), een toestand `in dock` of `vrij`, en opslag in `localStorage` (met try/catch, zoals elders). Buzz moet naar de dockpositie vliegen en daar klein blijven staan.

## 7. Lang indrukken

- Bestaat niet. In `buzz-panel.js` zijn alleen `pointerdown`/`pointermove`/`pointerup` voor de duizelscene (te veel slepen, `path > 1800` px binnen 8 s) en de `interact`-gebeurtenis (klik opent de snelle vraag). Slepen zelf doet `dcc-buzz` (niet gelezen).
- Voorstel: klik = snelle vraag (zoals nu), slepen = verplaatsen (zoals nu), lang indrukken (~700 ms zonder meer dan ~8 px beweging) = naar dock. Op touch komt dan vaak een contextmenu of tekstselectie bij: dit moet worden onderdrukt (`touch-action`, `contextmenu` voorkomen op Buzz).
- Alternatieven: een knopje "Buzz rusten" in het dock en in de chat; een toetsenbordactie (Buzz focusbaar, Enter opent de vraag, Shift+Enter of Escape stuurt hem naar het dock); en een keuze in de bestaande scenemenu-lijst in de chat. Zo kan iedereen het zonder lang drukken.

## 8. Vraag aan jou: Buzz in het dock

Proactieve uitingen nu: welkom, foutmelding, "klaar", effecten bij start, stop, noodstop, drone verbonden en geland (alles uit te zetten per soort in Admin; pauze bij vliegen). Nergens is een rustmodus.

**Vraag:** moet Buzz in het dock helemaal zwijgen (geen ballonnen, geen effecten, geen hints), en moet de chat via de knop "Chat met Buzz" dan nog werken? Technisch kan dat: de chat staat los van de dock (`openChat`, `/api/buzz/ask`) en gebruikt de bridge alleen voor animatie. Mijn voorstel: ja, de chat blijft werken, ook als Buzz slaapt; alleen alles wat uit zichzelf komt (inclusief stap-hints) valt weg. Jij beslist.

## 9. Voorstel stap-hints in `les.json`

Nu bestaat per stap `hints` (lijst platte tekst, `cursus.js`). Voorstel: een apart veld `buzz_hints`, zodat de bestaande `hints` niet veranderen:

```json
"buzz_hints": [
  { "tekst": "Zie je de usb-stick in je laptop? Duw hem nog even goed vast.", "na_s": 60, "doel": "stap_kaart" },
  { "tekst": "Lukt het nog steeds niet? Klik op mij en vraag het.", "na_s": 150, "doel": "chat_knop" }
]
```

- `tekst`: platte tekst, maximaal ongeveer 160 tekens, Nederlands.
- `na_s`: wachttijd in seconden vanaf het moment dat de stap actief is en niet klaar. Tussen 20 en 600, oplopend per stap. Het timertje stopt als de stap klaar is, de student terug of verder gaat, of het paneel dicht is.
- `doel`: uit een vaste lijst in `gui/lesson_events.py` (zelfde plek als de gebeurtenissen): `stap_kaart`, `meetregel`, `chat_knop`, `les_paneel`. De browser koppelt elke naam aan één vast element; er staat nooit een selector in het lesbestand.
- Geen hint als Buzz in het dock zit (of uit staat): dan toont het Les-paneel de tekst desnoods zelf als rustige regel, of niets. Dat is een besluit uit vraag 8.
- Bij `veiligheid`-stappen en checklists: alleen een herinnering ("Controleer eerst of de drone uit staat en de propellers vrij zijn"), nooit een aanwijzing hoe iets sneller kan, en nooit een hint die een handeling start. Een hint start nooit motoren of een vlucht.

Controle in `tools/check_lessen.py` (naast de bestaande regels):
- veld `buzz_hints` is optioneel; lijst van objecten met exact `tekst`, `na_s`, `doel`; maximaal 3 per stap.
- `tekst` valt onder dezelfde tekstcontrole als `tekst` en `hints` (geen HTML, geen `javascript:`, geen vlucht- of API-commando's); lengte begrensd.
- `na_s` een geheel getal van 20 tot 600; `doel` alleen uit de lijst in `gui/lesson_events.py`.
- Bij `kind` `veiligheid` of `checklist`: `na_s` minimaal 30 en alleen `tekst` die als herinnering is geschreven; de checker kan dit niet inhoudelijk lezen, dus een extra veld `herinnering: true` is verplicht, en elke hint met `herinnering: false` bij deze soorten faalt.
- De converter (`maak_cursus.py`) schrijft `buzz_hints` niet zelf: de docent of jij voegt ze toe. Stap-ID's in `ids.lock` blijven stabiel.

## Open vragen (met voorstel)

1. Zwijgt Buzz in het dock helemaal, en blijft de chat werken? Voorstel: ja en ja.
2. Standaard naast het paneel, of over het paneel heen? Voorstel: naast (zoals nu), en over het paneel alleen tijdens een aanwijzing, daarna terug.
3. Moet het Les-paneel zelf de hint tonen als Buzz niet bestaat? Voorstel: ja, als rustige regel in de stapkaart (zelfde teksten).
4. Hoe lang wachten voor de eerste hint? Voorstel: 60 s voor gemeten stappen, 120 s voor uitleg, 30 s minimaal bij veiligheid.
