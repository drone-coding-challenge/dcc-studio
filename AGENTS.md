# AGENTS.md - regels voor AI in dit project

Geldt voor elke AI-assistent die in deze repository werkt.

## Centrale regels
- Eén duidelijke taak per keer. Doe alleen wat in de prompt staat.
- Geen ongevraagde refactors, opruimacties, nieuwe frameworks, dependencies of wijzigingen in interfaces (API-routes, bestandsformaten, les.json, config).
- Eerst overleg met de gebruiker bij: architectuur, veiligheid, hardware, installatie, of een wijziging die meerdere onderdelen raakt (applicatie, cursus, Buzz).
- De AI voert geen git-opdrachten uit (geen init, add, commit, push, pull, clone, branch, stash, enzovoort), raakt de .git map niet aan, merget niet en released niet. Alle git-werk doet de gebruiker zelf. Alleen .gitignore mag de AI aanmaken en bewerken.
- De AI laat geen echte drones vliegen en start geen vlucht of motortest op echte hardware. Echte hardwaretests doet een mens (zie TESTPLAN-HARDWARE.md).
- De AI omzeilt geen beveiliging: geen wachtwoordcontrole, rechten, noodstop, limieten of veiligheidsstappen uitzetten of overslaan.
- Geen wachtwoorden, tokens of studentgegevens in bestanden, logs, commits of externe tools.
- Rapporteer altijd welke tests wel en welke niet zijn uitgevoerd (bijvoorbeeld: alleen simulatie, niet met echte drone).
- Kleine, begrepen en geteste wijzigingen. Begrijp je een wijziging niet, doe hem dan niet.

## Werkwijze
- Werk aan één issue uit issues.txt per opdracht.
- Lees alleen de bestanden die nodig zijn. Doorzoek niet de hele map als de prompt bestanden noemt.
- Geen lange uitleg, geen herhaling van wat je net gedaan hebt. Eindig met een samenvatting van maximaal 5 regels: gewijzigde bestanden, build-uitkomst, status van het issue.

## Build
- Bouw na de wijziging één keer met: python -m compileall -q -x "external|vendor" .
- Compileert het niet, los het op tot het één keer goed bouwt. Draai niet steeds opnieuw de volledige build voor kleine tussenstappen.

## Bestanden bijhouden
- Zet bij elke nieuwe versie een regel in CHANGELOG.md en werk VERSION bij.
- Zet in issues.txt de status van een afgerond issue op "klaar".
