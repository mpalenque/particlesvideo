"""Fault-injection tests: no real Windows MIDI devices are opened or written."""
import importlib.util
import io
import json
import pathlib
import sys
import threading
import time
import unittest
from unittest import mock

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("native_midi", pathlib.Path(__file__).with_name("windows-midi-bridge.py"))
midi = importlib.util.module_from_spec(spec)
spec.loader.exec_module(midi)


def packed(data):
    return sum(value << (8 * index) for index, value in enumerate(data))


class FakeClock:
    def __init__(self):
        self.now = 10.0

    def __call__(self):
        return self.now

    def advance(self, seconds=1.1):
        self.now += seconds


class FakeDriver:
    def __init__(self, names=("RTX3090", "loopMIDI Port")):
        self.names = list(names)
        self.live = {}
        self.open_calls = []
        self.close_calls = []
        self.open_errors = {}
        self.start_errors = {}
        self.close_error = 0
        self.enumeration_error = False
        self.serial = 0
        self.on_start = None

    def devices(self):
        if self.enumeration_error:
            raise OSError("enumeration unavailable")
        return [{"index": index, "name": name, "manufacturer": 7, "product": 9}
                for index, name in enumerate(self.names)]

    def callback(self, function):
        return function

    def open(self, index, callback):
        name = self.names[index]
        self.open_calls.append(name)
        error = self.open_errors.get(name, 0)
        if error:
            return error, None
        self.serial += 1
        self.live[self.serial] = (name, callback)
        return 0, self.serial

    def start(self, handle):
        name, callback = self.live[handle]
        if self.on_start:
            self.on_start(handle, callback)
        return self.start_errors.get(name, 0)

    def close(self, handle):
        self.close_calls.append(handle)
        if not self.close_error:
            _name, callback = self.live.pop(handle)
            callback(handle, midi.MIM_CLOSE, 0, 0, 0)
        return self.close_error

    def emit(self, name, data, event=midi.MIM_DATA):
        for handle, (device_name, callback) in list(self.live.items()):
            if device_name == name:
                callback(handle, event, 0, packed(data), 0)


class MidiRelayTests(unittest.TestCase):
    def setUp(self):
        self.clock = FakeClock()
        self.output = io.StringIO()
        self.driver = FakeDriver()
        self.relay = midi.MidiRelay(self.driver, self.output, self.clock)
        self.relay.step(0)

    def tearDown(self):
        self.driver.close_error = 0
        self.relay.close()

    def messages(self, kind=None):
        messages = [json.loads(line) for line in self.output.getvalue().splitlines()]
        return messages if kind is None else [item for item in messages if item["t"] == kind]

    def port(self, name="RTX3090"):
        return next(port for port in self.relay.ports.values() if port.device["name"] == name)

    def test_short_messages_keep_exact_lengths(self):
        cases = [[0x90, 60, 100], [0x80, 60, 0], [0xB2, 20, 127], [0xC0, 3],
                 [0xD0, 4], [0xF1, 1], [0xF2, 1, 2], [0xF3, 3], [0xF6],
                 [0xF8], [0xFA], [0xFB], [0xFC], [0xFE], [0xFF]]
        for data in cases:
            self.driver.emit("RTX3090", data)
        self.relay.step(0)
        self.assertEqual([item["data"] for item in self.messages("midi")], cases)

    def test_malformed_sysex_and_undefined_status_are_rejected(self):
        for data in [[0, 60, 100], [0x90, 0x80, 100], [0xF0], [0xF7], [0xF9], [0xFD]]:
            self.driver.emit("RTX3090", data)
        self.driver.emit("RTX3090", [0x90, 60, 100], midi.MIM_ERROR)
        self.relay.step(0)
        self.assertEqual(self.messages("midi"), [])
        self.assertEqual(self.relay.invalid, 7)

    def test_callbacks_only_enqueue_without_output_or_driver_calls(self):
        before = self.output.getvalue()
        self.driver.emit("RTX3090", [0x90, 60, 100])
        self.assertEqual(self.output.getvalue(), before)
        self.assertEqual(self.driver.close_calls, [])
        self.relay.step(0)
        self.assertEqual(len(self.messages("midi")), 1)

    def test_winmm_binds_pointer_sized_handles_and_callback_arguments(self):
        class Function:
            pass
        class Api:
            def __getattr__(self, name):
                function = Function()
                setattr(self, name, function)
                return function
        api = Api()
        with mock.patch.object(midi.ctypes, "WinDLL", return_value=api, create=True), \
             mock.patch.object(midi.ctypes, "WINFUNCTYPE", midi.ctypes.CFUNCTYPE, create=True):
            midi.WinMM()
        self.assertEqual(api.midiInOpen.argtypes[0], midi.ctypes.POINTER(midi.ctypes.c_void_p))
        self.assertEqual(api.midiInOpen.argtypes[2:4], [midi.ctypes.c_size_t, midi.ctypes.c_size_t])
        self.assertEqual(api.midiInGetDevCapsW.argtypes[0], midi.ctypes.c_size_t)
        for function in [api.midiInStart, api.midiInStop, api.midiInReset, api.midiInClose]:
            self.assertEqual(function.argtypes, [midi.ctypes.c_void_p])

    def test_twenty_thousand_burst_preserves_order_and_note_offs(self):
        count = 20000
        for index in range(count):
            self.driver.emit("RTX3090", [0x90 if index % 2 == 0 else 0x80, index % 128, index % 127])
        steps = 0
        while not self.relay.pending.empty():
            self.relay.step(0)
            steps += 1
        events = self.messages("midi")
        self.assertEqual(len(events), count)
        self.assertGreater(steps, 1)
        self.assertEqual([item["seq"] for item in events], list(range(1, count + 1)))
        self.assertEqual([item["data"][0] for item in events], [0x90 if index % 2 == 0 else 0x80 for index in range(count)])
        self.assertEqual({item["sessionId"] for item in events}, {self.relay.session_id})
        self.assertEqual(self.relay.dropped, 0)

    def test_open_failure_retries_and_keeps_other_input_live(self):
        self.driver.open_errors["loopMIDI Port"] = 4
        self.relay.reconnect([self.port("loopMIDI Port").id])
        self.relay.step(0)
        self.assertTrue(self.port().accepting)
        self.assertFalse(self.port("loopMIDI Port").accepting)
        self.assertIn("midiInOpen: 4", self.port("loopMIDI Port").error)
        self.driver.open_errors.clear()
        self.clock.advance()
        self.relay.step(0)
        self.assertTrue(self.port("loopMIDI Port").accepting)

    def test_start_failure_never_reports_listening_and_retries(self):
        self.driver.start_errors["RTX3090"] = 5
        self.driver.on_start = lambda handle, cb: cb(handle, midi.MIM_DATA, 0, packed([0x90, 60, 1]), 0)
        self.relay.reconnect([self.port().id])
        self.relay.step(0)
        self.assertFalse(self.port().accepting)
        self.assertEqual(self.port().error, "midiInStart: 5")
        self.assertEqual(self.messages("midi"), [])
        self.assertEqual(len(self.driver.live), 1)
        self.driver.start_errors.clear()
        self.clock.advance()
        self.relay.step(0)
        self.assertTrue(self.port().accepting)
        self.assertEqual(len(self.messages("midi")), 1)

    def test_hotplug_keeps_unaffected_handle_despite_index_change(self):
        port = self.port("loopMIDI Port")
        handle, identity = port.handle, port.id
        self.driver.names = ["loopMIDI Port", "New Input"]
        self.clock.advance()
        self.relay.step(0)
        self.assertEqual(self.port("loopMIDI Port").handle, handle)
        self.assertEqual(self.port("loopMIDI Port").id, identity)
        self.assertNotIn(handle, self.driver.close_calls)
        self.assertTrue(any(item.get("resetDeviceIds") for item in self.messages("midiStatus")))
        self.driver.emit("loopMIDI Port", [0x90, 60, 1])
        self.relay.step(0)
        self.assertEqual(self.messages("midi")[-1]["deviceId"], identity)

    def test_same_named_inputs_have_distinct_stable_occurrences(self):
        self.driver.names = ["Twin", "Twin"]
        self.clock.advance()
        self.relay.step(0)
        identities = list(self.relay.ports)
        self.assertEqual(len(set(identities)), 2)
        self.assertTrue(identities[0].endswith(":0"))
        self.assertTrue(identities[1].endswith(":1"))

    def test_enumeration_failure_preserves_existing_handles_and_retries(self):
        handles = [port.handle for port in self.relay.ports.values()]
        self.driver.enumeration_error = True
        self.clock.advance()
        self.relay.step(0)
        self.assertEqual([port.handle for port in self.relay.ports.values()], handles)
        self.assertIn("enumeration unavailable", self.messages("midiStatus")[-1]["error"])
        self.driver.enumeration_error = False
        self.clock.advance()
        self.relay.step(0)
        self.assertEqual(self.driver.close_calls, [])

    def test_reconnect_invalidates_queued_data_and_old_callback(self):
        port = self.port()
        callback = port.callback
        self.driver.emit("RTX3090", [0x90, 60, 100])
        self.relay.controls.put({"t": "reconnect", "deviceIds": [port.id]})
        self.relay.step(0)
        callback(0, midi.MIM_DATA, 0, packed([0x90, 61, 100]), 0)
        self.driver.emit("RTX3090", [0x90, 62, 100])
        self.relay.step(0)
        self.assertEqual([item["data"][1] for item in self.messages("midi")], [62])
        self.assertEqual(self.driver.open_calls.count("loopMIDI Port"), 1)

    def test_sequence_does_not_restart_during_reconnect(self):
        self.driver.emit("RTX3090", [0x90, 60, 100])
        self.relay.step(0)
        self.relay.reconnect()
        self.relay.step(0)
        self.driver.emit("RTX3090", [0x80, 60, 0])
        self.relay.step(0)
        self.assertEqual([event["seq"] for event in self.messages("midi")], [1, 2])

    def test_overflow_resets_before_new_notes_with_visible_dropped_count(self):
        self.relay.pending = midi.queue.Queue(maxsize=2)
        for note in range(3):
            self.driver.emit("RTX3090", [0x90, note, 100])
        self.assertEqual(self.relay.pending.qsize(), 2)
        self.relay.step(0)
        self.assertEqual(self.messages("midi"), [])
        overflow = [item for item in self.messages() if item.get("error") == "queue-overflow"]
        self.assertEqual(len(overflow), 1)
        self.assertTrue(overflow[0]["reset"])
        self.assertFalse(overflow[0]["active"])
        self.assertEqual(overflow[0]["dropped"], 3)
        self.driver.emit("RTX3090", [0x90, 70, 100])
        self.relay.step(0)
        self.assertEqual(self.messages()[-1]["data"], [0x90, 70, 100])

    def test_mim_moredata_is_forwarded_and_counted(self):
        self.driver.emit("RTX3090", [0x80, 60, 0], midi.MIM_MOREDATA)
        self.relay.step(0)
        self.assertEqual(self.messages("midi")[-1]["data"], [0x80, 60, 0])
        self.assertEqual(self.relay.driver_backlog, 1)

    def test_unexpected_driver_close_releases_and_retries_only_that_input(self):
        port = self.port()
        handle = port.handle
        _name, callback = self.driver.live.pop(handle)
        callback(handle, midi.MIM_CLOSE, 0, 0, 0)
        callback(handle, midi.MIM_DATA, 0, packed([0x90, 60, 100]), 0)
        self.relay.step(0)
        self.assertFalse(port.accepting)
        self.assertEqual(self.messages("midi"), [])
        self.assertEqual(self.messages("midiStatus")[-1]["resetDeviceIds"], [port.id])
        self.clock.advance()
        self.relay.step(0)
        self.assertTrue(port.accepting)
        self.assertNotEqual(port.handle, handle)
        self.assertEqual(self.driver.open_calls.count("loopMIDI Port"), 1)

    def test_close_failure_keeps_callback_alive_and_retries_close_before_open(self):
        port = self.port()
        handle, callback = port.handle, port.callback
        self.driver.close_error = 65
        self.relay.reconnect([port.id])
        self.relay.step(0)
        self.assertIs(port.callback, callback)
        self.assertEqual(port.handle, handle)
        self.assertFalse(port.accepting)
        self.assertEqual(self.driver.open_calls.count("RTX3090"), 1)
        self.driver.close_error = 0
        self.clock.advance()
        self.relay.step(0)
        self.assertTrue(port.accepting)
        self.assertNotEqual(port.handle, handle)

    def test_removed_failed_close_is_retained_until_success(self):
        handle, callback = self.port().handle, self.port().callback
        self.driver.close_error = 65
        self.driver.names.remove("RTX3090")
        self.clock.advance()
        self.relay.step(0)
        self.assertEqual(len(self.relay.retired), 1)
        self.assertIs(self.relay.retired[0].callback, callback)
        self.driver.close_error = 0
        self.clock.advance()
        self.relay.step(0)
        self.assertEqual(self.relay.retired, [])
        self.assertNotIn(handle, self.driver.live)

    def test_heartbeat_reports_liveness_during_musical_silence(self):
        self.clock.advance(5)
        self.relay.step(0)
        status = self.messages("midiStatus")[-1]
        self.assertTrue(status["active"])
        self.assertEqual(status["received"], 0)
        self.assertEqual(self.driver.close_calls, [])

    def test_stdin_eof_closes_inputs_without_leaving_orphan(self):
        self.relay.run(io.StringIO(""))
        self.assertFalse(self.relay.running)
        self.assertTrue(self.relay.closed)
        self.assertEqual(self.driver.live, {})
        self.assertTrue(self.messages("midiStatus")[-1]["reset"])

    def test_close_is_idempotent_and_old_callbacks_cannot_queue(self):
        callbacks = [port.callback for port in self.relay.ports.values()]
        self.relay.close()
        closes = len(self.driver.close_calls)
        self.relay.close()
        for callback in callbacks:
            callback(0, midi.MIM_DATA, 0, packed([0x90, 60, 100]), 0)
        self.assertEqual(len(self.driver.close_calls), closes)
        self.assertTrue(self.relay.pending.empty())

    def test_pipe_failure_propagates_instead_of_silently_dropping(self):
        class BrokenOutput:
            def write(self, _text):
                raise BrokenPipeError("parent gone")
        self.relay.output = BrokenOutput()
        with self.assertRaises(BrokenPipeError):
            self.relay.run(io.StringIO(""))
        self.assertEqual(self.driver.live, {})
        self.relay.output = self.output

    def test_queue_wakes_main_loop_promptly(self):
        # Generous scheduler margin still rejects the former 250 ms polling.
        ready, delivered = threading.Event(), threading.Event()
        class ObservedOutput(io.StringIO):
            def write(self, text):
                result = super().write(text)
                (delivered if json.loads(text)["t"] == "midi" else ready).set()
                return result
        driver = FakeDriver(("Synthetic",))
        relay = midi.MidiRelay(driver, ObservedOutput())
        thread = threading.Thread(target=relay.run)
        thread.start()
        try:
            self.assertTrue(ready.wait(1))
            started = time.perf_counter()
            driver.emit("Synthetic", [0x90, 60, 100])
            self.assertTrue(delivered.wait(0.15), "MIDI was not forwarded within 150 ms")
            self.assertLess(time.perf_counter() - started, 0.15)
        finally:
            relay.controls.put({"t": "stop"})
            thread.join(1)
        self.assertFalse(thread.is_alive())


if __name__ == "__main__":
    unittest.main(verbosity=2)
