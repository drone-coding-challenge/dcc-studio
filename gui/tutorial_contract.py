"""Vaste registratie van Les 1. Course levert alleen lesgegevens."""

COMPONENTS = {
    "goals": ("goals", "uitleg"), "mission": ("mission", "uitleg"),
    "equipment": ("equipment", "uitleg"), "safety": ("safety-checklist", "checklist"),
    "usb": ("hardware-status", "automatisch"), "estop-training": ("estop", "oefening"),
    "concepts": ("concepts", "uitleg"), "axis-trainer": ("axes", "oefening"),
    "hover-trainer": ("hover-demo", "oefening"),
    "floor": ("optical-flow", "oefening"), "ground-effect": ("ground-effect", "oefening"),
    "predict": ("quiz", "oefening"),
    "flight-area": ("flight-area", "checklist"), "controller-map": ("controller-map", "oefening"),
    "connect": ("assigned-set", "oefening"), "flow-check": ("flow-deck", "oefening"),
    "preflight": ("live-preflight", "checklist"),
    **{phase: ("guided-flight", "oefening") for phase in ("takeoff", "hover", "pitch-flight", "roll-flight", "yaw-flight", "height-flight", "land")},
    "recap": ("recap", "uitleg"), "core-flight": ("flight-practice", "oefening"),
    "experiments": ("experiments", "oefening"), "depth": ("depth", "oefening"),
    "challenge": ("flight-challenge", "oefening"), "result": ("result", "uitleg"),
}

OPTIONAL = {"experiments", "depth", "challenge"}
MISSION_ITEMS = OPTIONAL | {"core-flight"}
