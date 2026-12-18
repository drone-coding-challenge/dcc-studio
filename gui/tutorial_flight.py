"""Uitvoering en bewijs van lesvluchten op een per browser geïsoleerd SimBody."""

import math
import secrets
import time

import config
from drivers.sim import SimBody, SimCommander, SimParam, SimPlatform

PHASES = ("takeoff", "hover", "pitch-flight", "roll-flight", "yaw-flight", "height-flight", "land")
AXIS = {"pitch-flight": "vx", "roll-flight": "vy", "yaw-flight": "yaw", "height-flight": "dz"}
SECONDS = {"takeoff": 10, "hover": 30, **{phase: 30 for phase in AXIS}}
DISTANCE = {"vx": 0.10, "vy": 0.10, "yaw": 10, "dz": 0.035}
EXERCISES = ("guided", "practice", "challenge")
CHALLENGE_STEPS = {"takeoff", "hover", "pitch-flight", "roll-flight", "yaw-flight", "return-home", "land"}


def zero():
    return dict.fromkeys(("vx", "vy", "yaw", "dz"), 0.0)


class TutorialFlight:
    def __init__(self, exercise="guided"):
        self.exercise = exercise
        self.proof = secrets.token_hex(16)
        x0, y0, x1, y1 = config.ROOM
        self.home = (x0 + (x1 - x0) * 0.30, y0 + (y1 - y0) * 0.55)
        self.body = SimBody("Les 1", {"start": self.home, "start_yaw": 0}, None)
        self.body.param = SimParam(self.body)
        self.commander = SimCommander(self.body)
        self.platform = SimPlatform(self.body)
        self.target_z = min(0.40, config.MAX_HEIGHT)
        self.phase = None if exercise == "guided" else exercise
        self.completed = set()
        self.last = time.monotonic()
        self.controls = zero()
        self.control_at = None
        self.neutral = False
        self.elapsed = 0.0
        self.observed = [0.0, 0.0]
        self.state = "ground"
        self.fault = ""
        self.manual_landing = False
        self.off_axis = False
        self.practice_motion = {phase: [0.0, 0.0] for phase in AXIS}
        self.steady = 0.0
        self.left_home = False

    @property
    def objective_met(self):
        required = CHALLENGE_STEPS if self.exercise == "challenge" else PHASES
        return self.grounded and not self.fault and all(phase in self.completed for phase in required)

    @property
    def grounded(self):
        b = self.body
        return self.state in ("ground", "landed") and b.z <= 0.013 and not b.active and not b.armed

    def fresh(self, now):
        return self.control_at is not None and 0 <= now - self.control_at < 0.8

    def command(self, data, now):
        action = data.get("action")
        if action == "phase" and self.exercise == "guided":
            phase = data.get("phase")
            if phase in PHASES and phase != self.phase and not self.fault:
                if all(item in self.completed for item in PHASES[:PHASES.index(phase)]):
                    self.phase = phase
                    self.controls = zero()
                    self.control_at = now
                    self.neutral = False
                    self.elapsed = 0.0
                    self.observed = [0.0, 0.0]
        elif action == "input":
            values = data.get("values")
            if data.get("phase") != self.phase or not isinstance(values, dict) or set(values) != set(self.controls):
                return
            if any(type(v) not in (int, float) or not abs(v) <= 1 for v in values.values()):
                return
            if all(abs(v) <= 0.12 for v in values.values()):
                self.neutral = True
            self.controls = values if self.neutral else zero()
            self.control_at = now
        elif action == "takeoff" and (self.phase == "takeoff" or self.exercise != "guided") and self.state == "ground" and self.grounded and not self.fault:
            if self.neutral and self.fresh(now) and all(abs(v) <= 0.12 for v in self.controls.values()):
                self.platform.send_arming_request(True)
                self.state = "air"
        elif action == "land" and self.state == "air":
            self.manual_landing = self.phase == "land" or self.exercise != "guided"
            self.state = "landing"
            if not self.manual_landing:
                self.fault = "Voortijdig geland. Begin een nieuwe poging op de grond."
        elif action == "pause":
            self.interrupt("Oefening onderbroken. Begin een nieuwe poging na de virtuele landing.")

    def interrupt(self, explanation):
        if self.state in ("air", "landing"):
            self.state = "landing"
            self.manual_landing = False
            self.fault = self.fault or explanation

    def emergency(self):
        if self.state in ("air", "landing"):
            self.commander.send_stop_setpoint()
            self.platform.send_arming_request(False)
            self.interrupt("Virtuele noodstop gebruikt. Begin een nieuwe poging vanaf de grond.")

    def advance(self, now):
        dt = min(0.1, now - self.last)
        self.last = now
        if dt <= 0:
            return
        b = self.body
        previous = (b.x, b.y, b.yaw, b.z)
        axis = AXIS.get(self.phase)
        value = self.controls.get(axis, 0)
        free = self.exercise != "guided"
        self.off_axis = bool(axis and any(abs(v) > 0.12 for k, v in self.controls.items() if k != axis))
        if self.state == "air" and not self.fresh(now):
            self.interrupt("De invoer is verouderd. De virtuele drone landt.")
        if self.state == "air":
            vz = self.controls["dz"] if free or axis == "dz" else 0
            if vz:
                self.target_z = min(max(self.target_z + vz * dt * 0.15, 0.15), config.MAX_HEIGHT)
            speed = min(config.MAX_SPEED, 0.18)
            self.commander.send_hover_setpoint(self.controls["vx"] * speed if free or axis == "vx" else 0,
                                             self.controls["vy"] * speed if free or axis == "vy" else 0,
                                             self.controls["yaw"] * 40 if free or axis == "yaw" else 0, self.target_z)
        if self.state == "landing":
            if b.z <= 0.028:
                self.commander.send_stop_setpoint()
                self.platform.send_arming_request(False)
            elif b.armed:
                self.commander.send_hover_setpoint(0, 0, 0, 0)
        b._step(dt)
        if self.state == "landing" and not b.active and not b.armed and b.z <= 0.013:
            self.state = "landed"
            if self.manual_landing and not self.fault and not any(b._motor_values()):
                self.completed.add("land")
        if self.state != "air" or not self.fresh(now) or not self.neutral or self.phase in self.completed:
            return
        if b.z < 0.10 or not b.active:
            return
        if free:
            self.observe_practice(previous, dt)
            return
        if axis:
            if self.off_axis:
                return
            x, y, yaw, z = previous
            a = math.radians(yaw)
            dx, dy = b.x - x, b.y - y
            change = {"vx": dx * math.cos(a) + dy * math.sin(a), "vy": -dx * math.sin(a) + dy * math.cos(a),
                      "yaw": -((b.yaw - yaw + 180) % 360 - 180), "dz": b.z - z}[axis]
            if abs(value) > 0.22 and change * value > 0:
                self.observed[int(value > 0)] += abs(change)
            self.elapsed += dt
        elif self.phase in ("takeoff", "hover"):
            steady = math.hypot(b.vx, b.vy) < 0.045 and abs(b.z - self.target_z) < 0.035 and abs(b.z - previous[3]) < 0.005
            still = all(abs(v) <= 0.12 for v in self.controls.values())
            self.elapsed = self.elapsed + dt if steady and still else 0.0
        if self.phase in SECONDS and self.elapsed >= SECONDS[self.phase]:
            if not axis or all(value >= DISTANCE[axis] for value in self.observed):
                self.completed.add(self.phase)

    def observe_practice(self, previous, dt):
        b = self.body
        x, y, yaw, z = previous
        still = all(abs(v) <= 0.12 for v in self.controls.values())
        steady = math.hypot(b.vx, b.vy) < 0.045 and abs(b.z - self.target_z) < 0.035
        self.steady = self.steady + dt if steady and still else 0
        if self.steady >= 1.5:
            self.completed.add("takeoff")
        if self.steady >= 3:
            self.completed.add("hover")
        if "takeoff" not in self.completed:
            return
        a = math.radians(yaw)
        dx, dy = b.x - x, b.y - y
        delta = {"vx": dx * math.cos(a) + dy * math.sin(a), "vy": -dx * math.sin(a) + dy * math.cos(a),
                 "yaw": -((b.yaw - yaw + 180) % 360 - 180), "dz": b.z - z}
        for phase, axis in AXIS.items():
            action = self.controls[axis]
            if abs(action) > 0.22 and delta[axis] * action > 0:
                self.practice_motion[phase][int(action > 0)] += abs(delta[axis])
            if all(value >= DISTANCE[axis] for value in self.practice_motion[phase]):
                self.completed.add(phase)
        distance = math.hypot(b.x - self.home[0], b.y - self.home[1])
        self.left_home |= distance >= 0.30
        if self.left_home and distance <= 0.18 and "pitch-flight" in self.completed and "roll-flight" in self.completed:
            self.completed.add("return-home")

    def snapshot(self):
        b = self.body
        threshold = DISTANCE.get(AXIS.get(self.phase), math.inf)
        floor_deck = b.param.values.get("deck.bcFlow2") == "1"
        battery_ok = b.vbat >= config.BATTERY_TAKEOFF_MIN
        prepared = {
            "status": "connected", "mode": "idle" if self.grounded else self.state,
            "decks": [{"id": "bcFlow2"}] if floor_deck else [],
            "x": b.x, "y": b.y, "zrange": max(b.z, .005), "squal": 80 if floor_deck and b.z < 2 else 0,
            "fresh": not b.failed, "supervisor": b.supervisor_info(),
            "tutorial_preflight": [
                {"ok": self.grounded, "text": "Virtuele set op de grond"},
                {"ok": battery_ok, "text": f"Virtuele accu {b.vbat:.2f} V"},
                {"ok": floor_deck, "text": "Virtuele Flow deck v2"},
            ],
        }
        return {
            "type": "lesson_sim", "phase": self.phase, "state": self.state, "grounded": self.grounded,
            "proof": self.proof, "exercise": self.exercise, "objective": self.objective_met,
            "seconds": round(min(self.elapsed, SECONDS.get(self.phase, 0)), 1), "limit": SECONDS.get(self.phase),
            "observed": [v >= threshold for v in self.observed], "completed": sorted(self.completed),
            "fault": self.fault, "neutral": self.neutral, "x": b.x - self.home[0], "y": b.y - self.home[1],
            "off_axis": self.off_axis,
            "preparation": prepared,
            "z": b.z, "yaw": b.yaw, "roll": b.roll, "pitch": b.pitch,
        }
