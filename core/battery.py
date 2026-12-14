"""Accupercentage dat tijdens het vliegen rustig daalt (zie issue #026).

Tijdens het vliegen zakt pm.vbat door de belasting van de motoren (voltage sag). Oplossing:
  a) de spanning compenseren met de motorbelasting (motor.m1..m4),
  b) die spanning filteren met een lage-doorlaatfilter,
  c) tijdens de vlucht alleen laten dalen; na de landing herstelt het percentage naar de rustspanning.
"""
import math
import time

# ---- Instellingen: alleen hier aanpassen na een testvlucht --------------------------------------
SAG_PER_LOAD = 0.25     # V erbij per belastingseenheid (1.0 = vol gas); testvlucht: 0,22 tot 0,28
SAG_SLOW_PER_LOAD = 0.09  # V, trage na-ijling van de cel per belastingseenheid (loopt na de landing terug naar 0)
SAG_SLOW_TIME = 5.0     # s, tijdconstante van het filter op de motorbelasting voor die trage sag
FLY_LOAD = 0.08         # gemiddelde motorbelasting (0 tot 1) vanaf waar we "vliegen" zeggen
FILTER_TIME = 3.0       # s, tijdconstante van het filter; groter = rustiger, maar trager
LAND_SETTLE = 5.0       # s motoren uit voordat het percentage weer vrij mag stijgen
RECOVER_TIME = 3.0      # s, na de landing glijdt de schatting met deze tijdconstante naar de rustspanning (ca. 3x = 9 s)
LOW_PCT = 5.0           # %, hetzelfde als LOW_PCT in web/accuwaarschuwing.js
LOG = False            # True: schrijf LOG_FILE (spanning, motorwaarde, percentage) voor een testvlucht
LOG_FILE = "batterij_log.csv"
LOG_PERIOD = 0.25       # s tussen twee logregels
# --------------------------------------------------------------------------------------------------

MOTOR_MAX = 65535.0

# Lading van een 1S LiPo (3,7 V, 350 mAh) uit de spanning in rust (V, %). Niet lineair.
LIPO_CURVE = [(3.27, 0), (3.61, 5), (3.69, 10), (3.71, 15), (3.73, 20), (3.75, 25), (3.77, 30),
              (3.79, 35), (3.80, 40), (3.82, 45), (3.84, 50), (3.85, 55), (3.87, 60), (3.91, 65),
              (3.95, 70), (3.98, 75), (4.02, 80), (4.08, 85), (4.11, 90), (4.15, 95), (4.20, 100)]


def percent(v):
    """Percentage (0 tot 100) bij een rustspanning."""
    if not v or v <= LIPO_CURVE[0][0]:
        return 0.0
    for (v0, p0), (v1, p1) in zip(LIPO_CURVE, LIPO_CURVE[1:]):
        if v <= v1:
            return p0 + (p1 - p0) * (v - v0) / (v1 - v0)
    return 100.0


class BatteryEstimator:
    def __init__(self):
        self.reset()

    def reset(self):
        self.slow = 0.0           # gefilterde motorbelasting voor de trage sag
        self.est = 0.0            # gefilterde, gecompenseerde spanning
        self.held = None          # laagste waarde tijdens de vlucht
        self.last_fly = -1e9
        self.last_t = None
        self.last_log = 0.0
        self.flying = False
        self.volt = 0.0           # spanning waar het percentage uit komt
        self.pct = None

    def update(self, vbat, motors, state=None, now=None):
        """vbat in V, motors = 4 waarden (0 tot 65535), state = pm.state of None. Geeft het percentage."""
        now = time.time() if now is None else now
        load = min(sum(motors) / (4 * MOTOR_MAX), 1.0)
        dt = 0.05 if self.last_t is None else max(now - self.last_t, 0.0)
        self.last_t = now
        self.slow += (1 - math.exp(-dt / SAG_SLOW_TIME)) * (load - self.slow)
        comp = vbat + SAG_PER_LOAD * load + SAG_SLOW_PER_LOAD * self.slow
        self.est = comp if self.est == 0.0 else self.est + (1 - math.exp(-dt / FILTER_TIME)) * (comp - self.est)
        if load >= FLY_LOAD:
            self.last_fly = now
            self.held = self.est if self.held is None else min(self.held, self.est)
            self.volt = self.held
        elif now - self.last_fly >= LAND_SETTLE:
            self.held = None
            self.volt = self.est if self.volt == 0.0 else self.volt + (1 - math.exp(-dt / RECOVER_TIME)) * (self.est - self.volt)
        self.flying = now - self.last_fly < LAND_SETTLE
        pct = percent(self.volt)
        if state == 3:                                  # firmware: accu bijna leeg
            pct = min(pct, LOW_PCT - 1)
        elif self.flying and state is not None:         # firmware zegt niet "bijna leeg": nooit onder de waarschuwing
            pct = max(pct, LOW_PCT)
        self.pct = pct
        if LOG and now - self.last_log >= LOG_PERIOD:
            self.last_log = now
            with open(LOG_FILE, "a", encoding="utf-8") as f:
                if f.tell() == 0:
                    f.write("tijd;vbat;motorbelasting;vbat_geschat;pct;pm_state;vliegt\n")
                f.write(f"{now:.2f};{vbat:.3f};{load:.3f};{self.volt:.3f};{pct:.1f};{state};{int(self.flying)}\n")
        return pct
