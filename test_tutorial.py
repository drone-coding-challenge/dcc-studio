"""Passieve tutorialstatus met geïsoleerde USB-bestanden en gamepadevents."""

import tempfile
import unittest
from pathlib import Path
from unittest.mock import AsyncMock, Mock, patch

from aiohttp.test_utils import TestClient, TestServer

from gui import cursus, gamepad, tutorial_usb
from gui.hub import Hub
from gui.server import create_app, handle_command


class TutorialTest(unittest.TestCase):
    def test_import_and_legacy_results(self):
        lessons = cursus.list_cursus()["lessen"]
        self.assertEqual([l["lesson_id"] for l in lessons], [f"lesson-{n}" for n in range(1, 7)])
        self.assertEqual(len(lessons[0]["steps"]), 30)
        with tempfile.TemporaryDirectory() as directory, patch.object(cursus.config, "DATA_DIR", directory):
            self.assertIsNone(cursus.set_progress("hw", "level-1", "usb", "gedaan"))
            self.assertNotIn("lesson-1", cursus.read_progress()["hw"])
            self.assertIsNotNone(cursus.set_progress("hw", "lesson-1", "usb", "overgeslagen"))
            self.assertIsNotNone(cursus.set_progress("sim", "lesson-1", "usb", "gedaan"))
            self.assertIsNone(cursus.set_progress("sim", "lesson-1", "usb", "overgeslagen"))
            self.assertEqual(cursus.read_progress()["sim"]["lesson-1"], {"usb": "overgeslagen"})
            self.assertIsNotNone(cursus.set_progress("sim", "lesson-1", "axis-trainer", "gedaan"))

    def test_radio_model_enumeration_loss_and_freshness(self):
        radio = tutorial_usb.RadioStatus()
        with tempfile.TemporaryDirectory() as directory, patch.object(tutorial_usb, "USB_DEVICES", Path(directory)):
            dev = Path(directory) / "1-1"
            dev.mkdir()
            for name, value in {"idVendor": "1915", "idProduct": "7777", "devnum": "4",
                                "serial": "radio", "product": "Crazyradio PA"}.items():
                (dev / name).write_text(value, encoding="utf-8")
            radio.update(("radio",))
            self.assertEqual(radio.snapshot(False)["state"], "unsupported")
            (dev / "product").write_text("Crazyradio 2.0", encoding="utf-8")
            radio.update(None)
            self.assertEqual(radio.snapshot(False)["state"], "error")
            radio.update(())
            self.assertEqual(radio.snapshot(False)["state"], "detected")
            radio.update(("radio",))
            first = radio.snapshot(False)
            self.assertEqual(first["state"], "available")
            self.assertEqual(radio.snapshot(True)["state"], "busy")
            (dev / "devnum").write_text("5", encoding="utf-8")
            radio.update(("radio",))
            self.assertGreater(radio.snapshot(False)["connection"], first["connection"])
            (dev / "idProduct").unlink()
            radio.update(())
            self.assertEqual(radio.snapshot(False)["state"], "absent")
            with patch.object(tutorial_usb.time, "monotonic", return_value=tutorial_usb.time.monotonic() + 4):
                self.assertEqual(radio.snapshot(False)["state"], "unknown")

    def test_usb_evidence_and_neutral_release(self):
        hub = Hub(False, echo=False)
        hub.drones = {}
        pad = hub.gamepad
        pad._usb_state = "available"
        pad._usb_axes = {0, 1, 3, 4}
        pad._usb_connection = 1
        hub._tutorial_radio.snapshot = Mock(return_value={"state": "available", "connection": 1})
        pad._event(0, gamepad.JS_AXIS | gamepad.JS_INIT, 0)
        pad._event(20000, gamepad.JS_AXIS, 0)  # vóór de oefening
        first, second = object(), object()
        proof = hub.set_usb_attempt(first, True)["proof"]
        self.assertFalse(hub.usb_tutorial_ready(proof))
        pad._event(22000, gamepad.JS_AXIS, 0)  # dezelfde uitslag blijft vastgehouden
        pad._event(0, gamepad.JS_AXIS, 2)      # trekker
        pad._event(23000, gamepad.JS_AXIS, 2)
        pad._event(1, gamepad.JS_BUTTON, gamepad.BTN_A)
        self.assertFalse(hub.usb_tutorial_ready(proof))
        pad._event(0, gamepad.JS_AXIS, 0)
        pad._event(20000, gamepad.JS_AXIS, 0)
        self.assertTrue(hub.usb_tutorial_ready(proof))
        pad._usb_state = "disconnected"
        self.assertFalse(hub.usb_tutorial_ready(proof))
        pad._usb_state, pad._usb_connection, pad._usb_stick = "available", 2, 0
        self.assertFalse(hub.usb_tutorial_ready(proof))
        hub.set_usb_attempt(second, True)
        hub.set_usb_attempt(first, False)
        self.assertTrue(pad.usb_training_active())
        self.assertFalse(hub.usb_tutorial_ready(proof))
        hub.set_usb_attempt(second, False)
        pad._event(22000, gamepad.JS_AXIS | gamepad.JS_INIT, 0)
        self.assertFalse(pad._is_trigger(0))
        pad._control_tick()
        self.assertTrue(pad.hold)
        pad._event(0, gamepad.JS_BUTTON, gamepad.BTN_A)
        pad._event(0, gamepad.JS_AXIS, 0)
        pad._control_tick()
        self.assertFalse(pad.hold)


class TutorialCommandTest(unittest.IsolatedAsyncioTestCase):
    async def test_server_accepts_actual_proof_and_rejects_stale_proof(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(cursus.config, "DATA_DIR", directory):
            app = create_app(False)
            app.on_startup.clear()   # dit proces heeft geen hardware- of simulatorthreads
            app.on_shutdown.clear()
            hub = app["hub"]
            hub.drones = {}
            hub._tutorial_radio.snapshot = Mock(return_value={"state": "available", "connection": 1})
            hub.gamepad._usb_state = "available"
            async with TestClient(TestServer(app)) as client:
                body = {"mode": "hw", "lesson": "lesson-1", "step": "usb", "status": "gedaan"}
                async with client.ws_connect("/ws") as socket:
                    await socket.receive_json()   # config
                    await socket.receive_json()   # scripts
                    await socket.receive_json()   # logs
                    await socket.send_json({"type": "tutorial_usb", "request": 1, "active": True})
                    reply = await socket.receive_json()
                    body["proof"] = reply["proof"]
                    self.assertTrue(reply["active"])
                    response = await (await client.post("/api/cursus/voortgang", json=body)).json()
                    self.assertFalse(response["ok"])
                    hub.gamepad._usb_stick += 1
                    response = await (await client.post("/api/cursus/voortgang", json=body)).json()
                    self.assertTrue(response["ok"])
                    hub.gamepad._usb_state = "disconnected"
                    response = await (await client.post("/api/cursus/voortgang", json=body)).json()
                    self.assertFalse(response["ok"])
                    await socket.send_json({"type": "tutorial_usb", "request": 2, "active": False})
                    self.assertFalse((await socket.receive_json())["active"])
                self.assertEqual(cursus.read_progress()["hw"]["lesson-1"], {"usb": "gedaan"})

    async def test_confirmation_suppresses_controller_commands(self):
        hub = Hub(False, echo=False)
        drone = Mock(mode="idle", scf=None)
        hub.drones = {"A": drone}
        socket = Mock()
        socket.send_json = AsyncMock()
        await handle_command(hub, socket, {"type": "tutorial_usb", "active": True, "request": 1})
        self.assertTrue(socket.send_json.await_args.args[0]["active"])
        for action in ("takeoff", "arm", "move", "hold_height"):
            hub.gamepad.do(action)
            await handle_command(hub, socket, {"type": action, "drone": "A"})
        self.assertEqual(drone.method_calls, [])
        hub.emergency = Mock()
        hub.gamepad.do("emergency")
        hub.emergency.assert_called_once()
        await handle_command(hub, socket, {"type": "tutorial_usb", "active": False, "request": 2})
        self.assertFalse(hub.gamepad.usb_training_active())
        self.assertEqual(drone.method_calls, [])


if __name__ == "__main__":
    unittest.main()
