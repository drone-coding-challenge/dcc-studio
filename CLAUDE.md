Lees eerst AGENTS.md: dat bevat de centrale regels voor AI in dit project.

# Werkafspraken

## Git
- Je mag .gitignore aanmaken en bewerken.
- Voer nooit git-opdrachten uit (geen init, add, commit, push, pull, clone, branch, stash, enzovoort). Raak de .git map niet aan. Alle git-werk doet de gebruiker zelf.

## Werkwijze
- Doe alleen wat in de prompt staat. Geen extra features, opruimacties of refactors.
- Werk aan één issue uit issues.txt per opdracht.
- Lees alleen de bestanden die nodig zijn. Doorzoek niet de hele map als de prompt bestanden noemt.
- Geen lange uitleg, geen herhaling van wat je net gedaan hebt. Eindig met een samenvatting van maximaal 5 regels: gewijzigde bestanden, build-uitkomst, status van het issue.

## Build
- Bouw na de wijziging één keer met: python -m compileall -q -x "external|vendor" .
- Compileert het niet, los het op tot het één keer goed bouwt. Draai niet steeds opnieuw de volledige build voor kleine tussenstappen.

## Bestanden bijhouden
- Zet bij elke nieuwe versie een regel in CHANGELOG.md en werk VERSION bij.
- Zet in issues.txt de status van een afgerond issue op "klaar".
