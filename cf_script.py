"""
Hulpje voor scripts in het control panel.

    import cf_script
    uri = cf_script.uri("A")            # radio-adres van drone A uit de instellingen
    cf_script.cache()                   # map voor de cache van cflib (dezelfde als het paneel)
    cf_script.stop_if_sim()             # scripts met een echte drone stoppen netjes in simulatie
    cf_script.arm(scf)                  # drone armen (werkt met oude en nieuwe cflib)

Buiten het panel (gewoon `python script.py`) staat er een standaardadres in.
"""

import json
import os
import sys

DEFAULT_URI = "radio://0/80/2M/E7E7E7E7E7"


def drones():
    """{'A': 'radio://...', 'B': ...} uit de instellingen van het panel."""
    try:
        return json.loads(os.environ.get("CF_DRONES", "{}"))
    except ValueError:
        return {}


def uri(name=None):
    d = drones()
    if os.environ.get("CF_SCRIPT_SIM") == "1":
        print("Simulatie: het script vliegt met een nagebootste drone op het scherm")
        return d.get(name, DEFAULT_URI) if name else DEFAULT_URI
    if not d:
        print(f"Geen drone in het paneel, standaardadres {DEFAULT_URI}")
        return DEFAULT_URI
    if name is None:
        name = next(iter(d))
    if name not in d:
        raise SystemExit(f"Onbekende drone '{name}'. Kies uit: {', '.join(d)}")
    # Verbinden kan de eerste keer een paar seconden duren; zo zie je dat het script bezig is
    print(f"Verbinden met drone {name} ({d[name]})…")
    return d[name]


def cache():
    """Map voor de cache van cflib. In het paneel dezelfde als die van het paneel: dan hoeft de drone
    zijn lijst met parameters en logwaarden niet elke keer opnieuw te sturen (dat duurt seconden)."""
    return os.environ.get("CF_CACHE") or "./cache"


def simulated():
    return os.environ.get("CF_SIM") == "1"


def stop_if_sim():
    if simulated():
        print("Het panel draait in simulatie (--sim): dit script heeft een echte drone nodig.")
        sys.exit(0)


def _cf_request(cf, method, *args):
    """Roept een armeer-/herstelverzoek aan op beide cflib-versies: nieuwere hebben cf.supervisor, oudere
    alleen cf.platform. Lukt het ene niet (ontbreekt of geeft een fout), dan volgt het andere."""
    last = None
    for part in ("supervisor", "platform"):
        fn = getattr(getattr(cf, part, None), method, None)
        if fn is None:
            continue
        try:
            return fn(*args)
        except Exception as e:      # bijv. "Supervisor not defined" in een cflib-versie die dat niet af heeft
            last = e
    raise RuntimeError("Deze cflib-versie kan dit niet. Update met: python -m pip install -U cflib"
                       + (f" ({last})" if last else ""))


def arm_cf(cf, do_arm=True):
    _cf_request(cf, "send_arming_request", do_arm)


def arm(scf, do_arm=True):
    """Arm de drone (nodig bij de Brushless). Werkt met oude en nieuwe cflib: cf_script.arm(scf)."""
    arm_cf(scf.cf, do_arm)
