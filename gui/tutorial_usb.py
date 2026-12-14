"""Passieve USB-waarneming voor de tutorial. Geen radio openen, configureren of gebruiken."""

import time
from pathlib import Path

USB_DEVICES = Path("/sys/bus/usb/devices")
CRAZYRADIO_ID = ("1915", "7777")  # gedeeld met Crazyradio PA; controleer ook het product


def _read(directory, name):
    try:
        return (directory / name).read_text(encoding="utf-8").strip()
    except (OSError, UnicodeError):
        return ""


def controller_is_wired(path):
    """Het USB-product achter de Linux-joystick, onafhankelijk van de naam die xpad toont."""
    device = Path("/sys/class/input") / Path(path).name / "device"
    try:
        parents = device.resolve(strict=True).parents
    except OSError:
        return False
    return any(_is_course_controller(parent) for parent in parents)


def _is_course_controller(device):
    return (_read(device, "idVendor") == "2dc8"
            and "ultimate 2c wired controller" in _read(device, "product").casefold())


def controller_without_joystick():
    try:
        return "detected" if any(_is_course_controller(d) for d in USB_DEVICES.iterdir()) else "absent"
    except OSError:
        return "unknown"


class RadioStatus:
    def __init__(self):
        self._device = None
        self._generation = 0
        self._last = (0, {"state": "unknown", "connection": 0})

    def update(self, serials):
        """Correlatie met de bestaande cflib-enumeratie, die de USB-seriedescriptor leest."""
        state, identity = "absent", None
        try:
            devices = sorted(USB_DEVICES.iterdir())
        except OSError:
            devices, state = (), "unknown"
        found, unidentified = False, False
        for device in devices:
            usb_id = (_read(device, "idVendor"), _read(device, "idProduct"))
            if usb_id != CRAZYRADIO_ID:
                continue
            product = _read(device, "product").casefold()
            if product != "crazyradio 2.0":
                unidentified = unidentified or not product
                if not found:
                    state = "unknown" if unidentified else "unsupported"
                continue
            found = True
            serial, address = _read(device, "serial"), _read(device, "devnum")
            state = "error" if serials is None else "detected"
            if serial and address and serials is not None and serial in serials:
                state, identity = "available", (device.name, address)
                break
        if identity != self._device:
            self._device = identity
            self._generation += 1
        self._last = (time.monotonic(), {"state": state, "connection": self._generation})

    def snapshot(self, busy):
        sampled_at, status = self._last
        if time.monotonic() - sampled_at > 3:
            return {"state": "unknown", "connection": status["connection"]}
        if busy and status["state"] == "available":
            return {**status, "state": "busy"}
        return status
