#!/bin/bash
# Een laptop waar Crazyfly Coding al op staat in één keer bijwerken. In een terminal op de laptop:
#
#   curl -fsSL https://raw.githubusercontent.com/BasDijkstra1/CrazyflyClaude/main/laptop_bijwerken.sh | bash
#
# Wat het doet (via update.sh): nieuwste versie ophalen, Python-pakketten bijwerken, het paneel het recht
# geven om de laptop uit te zetten (knop in Admin), het update-icoon op het bureaublad zetten en het
# paneel herstarten. Vraagt één keer om het wachtwoord van de laptop.
# Staat Crazyfly Coding nog niet op de laptop, of staat er nog de oude versie? Gebruik dan nieuwe_laptop.sh.
set -euo pipefail
BRANCH="${1:-main}"
NIEUW="https://raw.githubusercontent.com/BasDijkstra1/CrazyflyClaude/main/nieuwe_laptop.sh"

if [ "$(id -u)" -eq 0 ]; then
    echo "Draai dit als gewone gebruiker, niet als root (het vraagt zelf om sudo)." >&2
    exit 1
fi

# Oude installatie (het originele project) gevonden? Dan niet bijwerken maar overstappen.
if [ -f "$HOME/CrazyflieDroneCoding/update.sh" ] || [ -f /etc/systemd/system/crazyflie-panel.service ]; then
    echo "Er staat nog de oude versie op deze laptop (~/CrazyflieDroneCoding of de service crazyflie-panel)." >&2
    echo "Die wordt niet bijgewerkt. Stap over naar Crazyfly Coding (maakt eerst een back-up en vraagt om bevestiging):" >&2
    echo "  curl -fsSL $NIEUW | bash -s -- --droogloop     (laat alleen zien wat er zou gebeuren)" >&2
    echo "  curl -fsSL $NIEUW | bash                       (echt overstappen)" >&2
    exit 1
fi

# Waar staat het paneel? CF_DIR of de standaardmap
DIR="${CF_DIR:-$HOME/CrazyflyCoding}"
if [ ! -f "$DIR/update.sh" ]; then
    echo "Crazyfly Coding staat niet op deze laptop (geen $DIR/update.sh)." >&2
    echo "Nieuwe laptop? Gebruik: curl -fsSL $NIEUW | bash" >&2
    exit 1
fi

echo "==> Crazyfly Coding in $DIR bijwerken (branch $BRANCH)"
cd "$DIR"
bash ./update.sh "$BRANCH" </dev/null     # stdin is het script zelf (curl | bash): niet laten opeten
# Nog een keer, met de nieuwe bestanden: een oude update.sh kende deze stappen nog niet
sudo mkdir -p /etc/polkit-1/rules.d
sudo cp deploy/50-crazyfly-coding.rules /etc/polkit-1/rules.d/50-crazyfly-coding.rules
bash maak_update_icoon.sh "$BRANCH" </dev/null
echo
echo "Klaar. De knop 'Wissen, bijwerken en uitzetten' in Admin kan nu de laptop uitzetten."
