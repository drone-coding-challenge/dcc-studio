#!/bin/bash
# Een Ubuntu-laptop (24.04) in één keer klaarzetten voor Crazyfly Coding.
# In een terminal op de laptop:
#
#   curl -fsSL https://raw.githubusercontent.com/BasDijkstra1/CrazyflyClaude/main/nieuwe_laptop.sh | bash
#
# Opties (achter `bash -s --`):
#   --droogloop   laat alleen zien wat er zou gebeuren; er wordt niets veranderd of verwijderd
#   --ja          niet om bevestiging vragen voordat de oude installatie wordt verwijderd
# Voorbeeld:  curl -fsSL <adres> | bash -s -- --droogloop
#
# Wat het doet: git installeren, de repository ophalen naar ~/CrazyflyCoding, dan
# install_ubuntu.sh --service (pakketten, Python, Crazyradio, service en iconen).
# Staat de map er al, dan haalt het alleen de nieuwste versie op en installeert het opnieuw.
#
# Staat er nog de oude versie (~/CrazyflieDroneCoding en/of de service crazyflie-panel)? Dan stapt dit
# script eerst over, in deze volgorde:
#   1. back-up van alles wat niet in git staat naar ~/crazyfly-backup-<datum>
#   2. oude service, polkit-regel, menu-item, autostart, twee bureaubladiconen en de map verwijderen
#   3. verse clone in ~/CrazyflyCoding, nieuwe service crazyfly-coding en iconen
#   4. back-up terugzetten en het paneel herstarten
# De oude service wordt gestopt voordat de nieuwe start: er draaien nooit twee panelen op poort 8080.
set -euo pipefail

REPO="https://github.com/BasDijkstra1/CrazyflyClaude.git"
BRANCH="main"
JA=0
DROOG=0
while [ $# -gt 0 ]; do
    case "$1" in
        --ja) JA=1 ;;
        --droogloop) DROOG=1 ;;
        -*) echo "Onbekende optie: $1 (kan: --ja, --droogloop)" >&2; exit 1 ;;
        *) BRANCH="$1" ;;
    esac
    shift
done

if [ "$(id -u)" -eq 0 ]; then
    echo "Draai dit als gewone gebruiker, niet als root (het vraagt zelf om sudo)." >&2
    exit 1
fi
case "${HOME:-}" in
    /?*) ;;
    *) echo "HOME is niet ingesteld of ongeldig; stop." >&2; exit 1 ;;
esac
cd "$HOME"      # nooit in de map staan die straks wordt verwijderd

DIR="${CF_DIR:-$HOME/CrazyflyCoding}"
OLD_DIR="$HOME/CrazyflieDroneCoding"
BACKUP=""
trap 'echo "Er ging iets mis. Back-up (als die is gemaakt): ${BACKUP:-geen}. Draai het script opnieuw of vraag om hulp." >&2' ERR

# Voer een opdracht uit, of laat alleen zien wat er zou gebeuren (--droogloop)
doe() {
    if [ "$DROOG" = "1" ]; then
        echo "   [droogloop] $*"
    else
        "$@"
    fi
}

# Een map mag alleen worden verwijderd als het pad precies de bekende oude map is, onder de
# thuismap ligt, geen ".." bevat, een echte map is (geen symlink) en niet leeg is.
veilig_pad() {
    local p="$1"
    [ -n "$p" ] || return 1
    [ "$p" = "$OLD_DIR" ] || return 1
    case "$p" in "$HOME"/?*) ;; *) return 1 ;; esac
    case "$p" in *..*) return 1 ;; esac
    [ -d "$p" ] && [ ! -L "$p" ] || return 1
    [ -n "$(ls -A "$p" 2>/dev/null)" ] || return 1
    return 0
}

# Alleen bekende bestanden: onder /etc (met sudo) of onder de thuismap
verwijder_bestand() {
    local p="$1" met_sudo="$2"
    if [ ! -e "$p" ] && [ ! -L "$p" ]; then return 0; fi
    case "$p" in *..*) echo "Onveilig pad, overgeslagen: $p" >&2; return 1 ;; esac
    if [ "$met_sudo" = "sudo" ]; then
        case "$p" in /etc/systemd/system/crazyflie-panel.service|/etc/polkit-1/rules.d/50-crazyflie-panel.rules) ;;
            *) echo "Onverwacht pad, overgeslagen: $p" >&2; return 1 ;; esac
        doe sudo rm -f -- "$p"
    else
        case "$p" in "$HOME"/?*) ;; *) echo "Onverwacht pad, overgeslagen: $p" >&2; return 1 ;; esac
        doe rm -f -- "$p"
    fi
}

bevestig() {
    local antw=""
    if [ "$JA" = "1" ] || [ "$DROOG" = "1" ]; then return 0; fi
    if [ ! -r /dev/tty ]; then
        echo "Geen terminal om de vraag te stellen. Gebruik --ja om zonder vraag door te gaan." >&2
        return 1
    fi
    if ! read -r -p "$1 [j/N] " antw </dev/tty; then antw=""; fi
    case "$antw" in j|J|ja|Ja|JA) return 0 ;; *) return 1 ;; esac
}

poort_bezet() { ss -ltn 2>/dev/null | awk '{print $4}' | grep -Eq '[:.]8080$'; }

# Wat bewaard moet blijven: alles wat niet in git staat. Eén relatief pad per regel.
backup_items() {
    local i
    for i in settings.json admin.json deploy/admin_preset.json data scripts cursus; do
        if [ -e "$OLD_DIR/$i" ]; then echo "$i"; fi
    done
    if [ -d "$OLD_DIR/external" ]; then
        for i in "$OLD_DIR"/external/*; do
            if [ -e "$i" ] && [ "$(basename "$i")" != "BUZZ_VERSIES" ]; then echo "external/$(basename "$i")"; fi
        done
    fi
    return 0
}

maak_backup() {
    local i
    BACKUP="$HOME/crazyfly-backup-$(date +%Y-%m-%d_%H%M%S)"
    if [ -z "$ITEMS" ]; then echo "   Niets om te bewaren (geen instellingen of data gevonden)."; BACKUP=""; return 0; fi
    echo "==> Back-up naar $BACKUP"
    if [ "$DROOG" = "1" ]; then
        for i in $ITEMS; do echo "   [droogloop] kopieer $OLD_DIR/$i"; done
        return 0
    fi
    mkdir -m 700 "$BACKUP" || return 1
    for i in $ITEMS; do
        (cd "$OLD_DIR" && cp -a --parents -- "$i" "$BACKUP/") || return 1
        diff -rq "$OLD_DIR/$i" "$BACKUP/$i" >/dev/null || return 1      # klopt de kopie met het origineel?
    done
    echo "   Back-up gelukt en gecontroleerd."
    return 0
}

zet_terug() {
    local i
    echo "==> Back-up terugzetten in $DIR"
    for i in $ITEMS; do
        if [ "$DROOG" = "1" ]; then echo "   [droogloop] zet terug: $i"; continue; fi
        if [ -d "$BACKUP/$i" ]; then
            mkdir -p "$DIR/$i"
            cp -a "$BACKUP/$i/." "$DIR/$i/"
        else
            mkdir -p "$DIR/$(dirname "$i")"
            cp -a "$BACKUP/$i" "$DIR/$i"
        fi
    done
}

[ "$DROOG" = "1" ] && echo "DROOGLOOP: er wordt niets veranderd, alleen getoond wat er zou gebeuren."

# ---------------------------------------------------------------- oude installatie herkennen
DESKTOP_DIR="$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")"
case "$DESKTOP_DIR" in "$HOME"/?*) ;; *) DESKTOP_DIR="$HOME/Desktop" ;; esac
OUDE_SYSTEEM=(/etc/systemd/system/crazyflie-panel.service /etc/polkit-1/rules.d/50-crazyflie-panel.rules)
OUDE_GEBRUIKER=(
    "$HOME/.local/share/applications/crazyflie-panel.desktop"
    "$HOME/.local/share/applications/control-panel-updaten.desktop"
    "$HOME/.config/autostart/crazyflie-panel.desktop"
    "$DESKTOP_DIR/Crazyflie Control.desktop"
    "$DESKTOP_DIR/control-panel-updaten.desktop"
)
OUD_MAP=0; OUD_SERVICE=0; OUD_REST=0
if [ -f "$OLD_DIR/start_interface.py" ] && [ -f "$OLD_DIR/update.sh" ]; then OUD_MAP=1; fi
if [ -f /etc/systemd/system/crazyflie-panel.service ]; then OUD_SERVICE=1; fi
for f in "${OUDE_SYSTEEM[@]}" "${OUDE_GEBRUIKER[@]}"; do
    if [ -e "$f" ] || [ -L "$f" ]; then OUD_REST=1; fi
done

ITEMS=""
if [ "$OUD_MAP" = "1" ] || [ "$OUD_SERVICE" = "1" ] || [ "$OUD_REST" = "1" ]; then
    echo "==> Oude installatie gevonden"
    [ "$OUD_MAP" = "1" ] && echo "   map: $OLD_DIR"
    [ "$OUD_SERVICE" = "1" ] && echo "   service: crazyflie-panel"

    case "$DIR/" in "$OLD_DIR"/*) echo "De nieuwe map ($DIR) mag niet in de oude map liggen; stop." >&2; exit 1 ;; esac
    if [ "$OUD_SERVICE" = "1" ]; then
        WD="$(grep -m1 '^WorkingDirectory=' /etc/systemd/system/crazyflie-panel.service | cut -d= -f2- || true)"
        if [ -n "$WD" ] && [ "$WD" != "$OLD_DIR" ]; then
            echo "De oude service wijst naar $WD en niet naar $OLD_DIR. Dat handel je zelf af; er is niets veranderd." >&2
            exit 1
        fi
    fi
    if [ "$OUD_MAP" = "1" ] && ! veilig_pad "$OLD_DIR"; then
        echo "De oude map ($OLD_DIR) komt niet door de veiligheidscontrole; er is niets veranderd." >&2
        exit 1
    fi

    if [ "$OUD_MAP" = "1" ]; then ITEMS="$(backup_items)"; fi
    if [ -n "$ITEMS" ]; then
        echo "   Wordt bewaard (back-up):  $(echo "$ITEMS" | tr '\n' ' ')"
    else
        echo "   Wordt bewaard (back-up):  niets gevonden"
    fi
    echo "   Wordt verwijderd: de service, de polkit-regel, het menu-item, de autostart, de iconen"
    echo "                     'Crazyflie Control' en 'Control Panel updaten' en de map $OLD_DIR"
    echo "   Let op: bij het stoppen van de service landen de drones. Doe dit niet tijdens een vlucht."

    [ "$DROOG" = "1" ] || sudo -v

    # a. back-up; mislukt die, dan wordt er niets verwijderd
    if ! maak_backup; then
        echo "De back-up is mislukt. Er is niets verwijderd. Maak ruimte vrij of kopieer de bestanden zelf en probeer opnieuw." >&2
        exit 1
    fi

    if ! bevestig "Oude installatie nu verwijderen (back-up: ${BACKUP:-geen})?"; then
        echo "Gestopt op jouw verzoek. Er is niets verwijderd. (Back-up: ${BACKUP:-geen})"
        exit 0
    fi

    # e. de oude service eerst stoppen; draait er daarna nog iets op poort 8080, dan stoppen we
    if [ "$OUD_SERVICE" = "1" ]; then
        echo "==> Oude service stoppen"
        doe sudo systemctl disable --now crazyflie-panel.service
        if [ "$DROOG" != "1" ] && systemctl is-active --quiet crazyflie-panel.service 2>/dev/null; then
            echo "De oude service draait nog. Er is niets verwijderd." >&2
            exit 1
        fi
    fi
    if [ "$DROOG" = "1" ]; then
        echo "   [droogloop] controleer dat poort 8080 vrij is"
    elif poort_bezet; then
        echo "Poort 8080 is nog bezet (waarschijnlijk een oud paneel dat met het icoon is gestart). Sluit het paneel en draai dit script opnieuw. Er is niets verwijderd; back-up: ${BACKUP:-geen}" >&2
        exit 1
    fi

    # b. alleen de bekende bestanden en de bekende map
    echo "==> Oude bestanden verwijderen"
    for f in "${OUDE_SYSTEEM[@]}"; do verwijder_bestand "$f" sudo; done
    for f in "${OUDE_GEBRUIKER[@]}"; do verwijder_bestand "$f" ""; done
    if [ "$OUD_SERVICE" = "1" ] || [ "$OUD_REST" = "1" ]; then
        doe sudo systemctl daemon-reload
        doe sudo systemctl reset-failed crazyflie-panel.service 2>/dev/null || true
    fi
    if [ "$OUD_MAP" = "1" ]; then
        if veilig_pad "$OLD_DIR"; then
            doe rm -rf -- "$OLD_DIR"
        else
            echo "De oude map komt niet door de veiligheidscontrole en blijft staan: $OLD_DIR" >&2
        fi
    fi
fi

# ---------------------------------------------------------------- c. nieuwe versie installeren
echo "==> git installeren"
doe sudo apt-get update -qq </dev/null
doe sudo apt-get install -y git curl </dev/null

if [ -d "$DIR/.git" ]; then
    if [ "$(git -C "$DIR" remote get-url origin 2>/dev/null)" != "$REPO" ]; then
        echo "$DIR is een git-map van een andere repository; stop. Verplaats of verwijder hem zelf." >&2
        exit 1
    fi
    echo "==> $DIR bestaat al: nieuwste versie ophalen"
    doe git -C "$DIR" fetch origin "$BRANCH" </dev/null
    doe git -C "$DIR" checkout -B "$BRANCH" "origin/$BRANCH" </dev/null
elif [ -e "$DIR" ] && [ -n "$(ls -A "$DIR" 2>/dev/null)" ]; then
    echo "$DIR bestaat al en is geen git-map van Crazyfly Coding; stop. Verplaats of verwijder hem zelf." >&2
    exit 1
else
    echo "==> Ophalen naar $DIR (branch $BRANCH)"
    doe git clone --branch "$BRANCH" "$REPO" "$DIR" </dev/null
fi

doe chmod +x "$DIR/install_ubuntu.sh" "$DIR/update.sh" "$DIR/start.sh"
doe bash "$DIR/install_ubuntu.sh" --service --branch "$BRANCH" </dev/null

# ---------------------------------------------------------------- d. back-up terugzetten
if [ -n "$BACKUP" ]; then
    zet_terug
    echo "==> Paneel herstarten met de teruggezette instellingen"
    doe sudo systemctl restart crazyfly-coding.service
fi

echo
echo "Laptop klaar. Herstart hem één keer; daarna opent het paneel vanzelf."
if [ -n "$BACKUP" ]; then
    echo "Back-up van de oude installatie: $BACKUP (verwijder die zelf als alles werkt; er staat een wachtwoordhash in)."
fi
echo "Admin-wachtwoord: zonder deploy/admin_preset.json geldt het standaardwachtwoord. Gebruiken jullie een"
echo "eigen gedeeld wachtwoord, zet dat bestand dan van een andere laptop (USB-stick) in $DIR/deploy/."
