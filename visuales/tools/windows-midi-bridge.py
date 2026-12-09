"""Windows MIDI input -> ordered NDJSON pipe owned by the Node bridge.

Only stdout carries protocol messages. Driver diagnostics go to stderr. There
is no MIDI output, socket, or Ableton configuration access in this process.
"""
import argparse
import ctypes
import json
import queue
import signal
import sys
import threading
import time
import uuid
from ctypes import wintypes
from urllib.parse import quote

MIM_CLOSE = 0x3C2
MIM_DATA = 0x3C3
MIM_ERROR = 0x3C5
MIM_MOREDATA = 0x3CC
CALLBACK_FUNCTION = 0x30000
MIDI_IO_STATUS = 0x20


class MIDIINCAPS(ctypes.Structure):
    _fields_ = [
        ("manufacturer", wintypes.WORD), ("product", wintypes.WORD),
        ("driver_version", wintypes.DWORD), ("name", wintypes.WCHAR * 32),
        ("support", wintypes.DWORD),
    ]


class WinMM:
    """Pointer-sized WinMM ABI; created only when running on Windows."""

    def __init__(self):
        self.api = ctypes.WinDLL("winmm")
        self.callback_type = ctypes.WINFUNCTYPE(
            None, ctypes.c_void_p, wintypes.UINT,
            ctypes.c_size_t, ctypes.c_size_t, ctypes.c_size_t,
        )
        signatures = {
            "midiInGetNumDevs": ([], wintypes.UINT),
            "midiInGetDevCapsW": ([ctypes.c_size_t, ctypes.POINTER(MIDIINCAPS), wintypes.UINT], wintypes.UINT),
            "midiInOpen": ([ctypes.POINTER(ctypes.c_void_p), wintypes.UINT, ctypes.c_size_t, ctypes.c_size_t, wintypes.DWORD], wintypes.UINT),
            "midiInStart": ([ctypes.c_void_p], wintypes.UINT),
            "midiInStop": ([ctypes.c_void_p], wintypes.UINT),
            "midiInReset": ([ctypes.c_void_p], wintypes.UINT),
            "midiInClose": ([ctypes.c_void_p], wintypes.UINT),
        }
        for name, (arguments, result) in signatures.items():
            function = getattr(self.api, name)
            function.argtypes, function.restype = arguments, result

    def devices(self):
        result = []
        for index in range(self.api.midiInGetNumDevs()):
            caps = MIDIINCAPS()
            error = self.api.midiInGetDevCapsW(index, ctypes.byref(caps), ctypes.sizeof(caps))
            if error:
                # An enumeration error is not evidence of device removal.
                raise OSError(f"midiInGetDevCapsW({index}): {error}")
            result.append({"index": index, "name": caps.name or f"MIDI input {index}",
                           "manufacturer": caps.manufacturer, "product": caps.product})
        return result

    def callback(self, receive):
        return self.callback_type(receive)

    def open(self, index, callback):
        handle = ctypes.c_void_p()
        result = self.api.midiInOpen(
            ctypes.byref(handle), index, ctypes.cast(callback, ctypes.c_void_p).value,
            0, CALLBACK_FUNCTION | MIDI_IO_STATUS,
        )
        return result, handle

    def start(self, handle):
        return self.api.midiInStart(handle)

    def close(self, handle):
        self.api.midiInStop(handle)
        self.api.midiInReset(handle)
        return self.api.midiInClose(handle)


def decode_short_message(packed):
    """Return the exact short-message bytes; reject undefined/SysEx data."""
    status = packed & 0xFF
    if 0x80 <= status <= 0xEF:
        length = 2 if (status & 0xF0) in (0xC0, 0xD0) else 3
    else:
        length = {0xF1: 2, 0xF2: 3, 0xF3: 2, 0xF6: 1, 0xF8: 1,
                  0xFA: 1, 0xFB: 1, 0xFC: 1, 0xFE: 1, 0xFF: 1}.get(status)
    if not length:
        return None
    data = [(packed >> (8 * index)) & 0xFF for index in range(length)]
    return data if all(byte < 0x80 for byte in data[1:]) else None


class InputPort:
    def __init__(self, identity, device):
        self.id = identity
        self.device = device
        self.handle = None
        self.callback = None
        self.generation = 0
        self.accepting = False
        self.error = None
        self.retry_at = 0


class MidiRelay:
    def __init__(self, driver=None, output=None, clock=time.monotonic,
                 queue_limit=65536, retry_seconds=1.0, scan_seconds=1.0,
                 status_seconds=1.0):
        self.driver = driver if driver is not None else WinMM()
        self.output = output if output is not None else sys.stdout
        self.clock = clock
        self.pending = queue.Queue(maxsize=queue_limit)
        self.controls = queue.SimpleQueue()
        self.ports = {}
        self.retired = []  # Keep callback alive until midiInClose succeeds.
        self.session_id = str(uuid.uuid4())
        self.received = 0
        self.sequence = 0
        self.dropped = 0
        self.invalid = 0
        self.driver_backlog = 0
        self.overflow = False
        self.running = True
        self.closed = False
        self.retry_seconds = retry_seconds
        self.scan_seconds = scan_seconds
        self.status_seconds = status_seconds
        self.next_scan = 0
        self.next_status = 0

    def send(self, message):
        self.output.write(json.dumps(message, separators=(",", ":"), ensure_ascii=True) + "\n")
        self.output.flush()

    def publish_status(self, **extra):
        message = {
            "t": "midiStatus", "active": any(port.accepting for port in self.ports.values()),
            "sessionId": self.session_id, "received": self.received,
            "dropped": self.dropped, "invalid": self.invalid, "driverBacklog": self.driver_backlog,
            "inputs": [{"id": port.id, "name": port.device["name"],
                        "listening": port.accepting, "error": port.error,
                        "manufacturer": port.device["manufacturer"], "product": port.device["product"]}
                       for port in self.ports.values()],
        }
        message.update(extra)
        self.send(message)
        self.next_status = self.clock() + self.status_seconds

    def _close_port(self, port):
        port.accepting = False
        port.generation += 1
        if port.handle is None:
            return True
        result = self.driver.close(port.handle)
        if result:
            port.error = f"midiInClose: {result}"
            port.retry_at = self.clock() + self.retry_seconds
            return False
        port.handle = None
        port.callback = None
        return True

    def _open_port(self, port):
        if port.handle is not None and not self._close_port(port):
            return
        port.generation += 1
        generation = port.generation

        def receive(_handle, event, _instance, packed, _timestamp):
            # No WinMM calls or I/O inside MidiInProc. Queue a small record;
            # all driver management and transport happen in step().
            if not port.accepting or generation != port.generation:
                return
            if event not in (MIM_DATA, MIM_MOREDATA, MIM_CLOSE, MIM_ERROR):
                return
            if self.overflow:
                self.dropped += 1
                return
            try:
                self.pending.put_nowait((port, generation, event, packed, self.clock()))
            except queue.Full:
                self.dropped += 1
                self.overflow = True

        port.callback = self.driver.callback(receive)
        result, handle = self.driver.open(port.device["index"], port.callback)
        if result:
            port.callback = None
            port.error = f"midiInOpen: {result}"
        else:
            port.handle = handle
            # start() may synchronously deliver data. Forward queued records
            # only after start succeeds and the listening status is published.
            port.accepting = True
            result = self.driver.start(handle)
            if result:
                error = f"midiInStart: {result}"
                self._close_port(port)
                port.error = error if port.handle is None else f"{error}; {port.error}"
            else:
                port.error = None
        port.retry_at = self.clock() + self.retry_seconds

    def scan(self):
        now = self.clock()
        self.next_scan = now + self.scan_seconds
        try:
            devices = self.driver.devices()
        except OSError as error:
            self.publish_status(error=str(error))
            return
        occurrences = {}
        current = {}
        for device in devices:
            base = f"winmm:{device['manufacturer']}:{device['product']}:{quote(device['name'], safe='')}"
            occurrence = occurrences.get(base, 0)
            occurrences[base] = occurrence + 1
            current[f"{base}:{occurrence}"] = device
        removed = [identity for identity in self.ports if identity not in current]
        for identity in removed:
            port = self.ports.pop(identity)
            if not self._close_port(port):
                self.retired.append(port)
        if removed:
            self.publish_status(resetDeviceIds=removed)
        changed = bool(removed)
        for identity, device in current.items():
            port = self.ports.get(identity)
            if port is None:
                port = self.ports[identity] = InputPort(identity, device)
                changed = True
            else:
                port.device = device  # Numeric index can shift on hotplug.
            if not port.accepting and now >= port.retry_at:
                # Never open a replacement while its old handle awaits close.
                if any(old.id == identity for old in self.retired):
                    continue
                self._open_port(port)
                changed = True
        if changed:
            self.publish_status()

    def reconnect(self, device_ids=None):
        selected = [port for identity, port in self.ports.items()
                    if device_ids is None or identity in device_ids]
        for port in selected:
            self._close_port(port)
            if port.handle is None:
                port.retry_at = 0
        if selected:
            self.publish_status(**({"reset": True} if device_ids is None else
                                   {"resetDeviceIds": [port.id for port in selected]}))
        self.next_scan = 0

    def _recover_overflow(self):
        for port in self.ports.values():
            self._close_port(port)
            if port.handle is None:
                port.retry_at = 0
        while True:
            try:
                self.pending.get_nowait()
                self.dropped += 1
            except queue.Empty:
                break
        # Status precedes post-recovery MIDI. Downstream releases held gates
        # instead of silently losing a Note Off under overload.
        self.publish_status(active=False, error="queue-overflow", reset=True)
        self.overflow = False
        self.next_scan = 0

    def _dispatch(self, record):
        port, generation, event, packed, timestamp = record
        if not port.accepting or generation != port.generation:
            return
        if event == MIM_CLOSE:
            port.accepting = False
            port.generation += 1
            port.handle = None
            port.callback = None
            port.error = "driver-closed"
            port.retry_at = self.clock() + self.retry_seconds
            self.publish_status(resetDeviceIds=[port.id])
            return
        data = None if event == MIM_ERROR else decode_short_message(packed)
        if data is None:
            self.invalid += 1
            return
        if event == MIM_MOREDATA:
            self.driver_backlog += 1
        self.sequence += 1
        self.received += 1
        self.send({"t": "midi", "data": data, "deviceId": port.id,
                   "deviceName": port.device["name"], "timestamp": timestamp * 1000,
                   "sessionId": self.session_id, "seq": self.sequence})

    def step(self, wait=0.01):
        for _ in range(32):
            try:
                control = self.controls.get_nowait()
            except queue.Empty:
                break
            if control.get("t") == "stop":
                self.running = False
                return
            if control.get("t") == "reconnect":
                device_ids = control.get("deviceIds")
                if device_ids is None or (isinstance(device_ids, list) and
                                          all(isinstance(item, str) for item in device_ids)):
                    self.reconnect(device_ids)
        if self.overflow:
            self._recover_overflow()
        now = self.clock()
        for port in list(self.retired):
            if now >= port.retry_at and self._close_port(port):
                self.retired.remove(port)
        if now >= self.next_scan:
            self.scan()
        if now >= self.next_status:
            self.publish_status()
        try:
            record = self.pending.get(timeout=min(0.01, max(0, wait)))
        except queue.Empty:
            return
        deadline = self.clock() + 0.004
        for index in range(1024):
            if self.overflow:
                self.dropped += 1
                self._recover_overflow()
                return
            self._dispatch(record)
            if index == 1023 or self.clock() >= deadline:
                return
            try:
                record = self.pending.get_nowait()
            except queue.Empty:
                return

    def close(self):
        if self.closed:
            return
        self.closed = True
        self.running = False
        for port in self.ports.values():
            self._close_port(port)
        for port in self.retired:
            self._close_port(port)
        self.publish_status(active=False, reset=True)

    def read_controls(self, source):
        while self.running:
            line = source.readline(8193)
            if not line:
                self.controls.put({"t": "stop"})
                return
            if len(line) > 8192:
                self.controls.put({"t": "stop"})
                return
            try:
                command = json.loads(line)
            except (ValueError, TypeError):
                continue
            if isinstance(command, dict) and command.get("t") == "reconnect":
                self.controls.put(command)

    def run(self, source=None):
        if source is not None:
            threading.Thread(target=self.read_controls, args=(source,), daemon=True).start()
        try:
            while self.running:
                self.step()
        finally:
            self.close()


def main():
    argparse.ArgumentParser(description=__doc__).parse_args()
    relay = MidiRelay()
    signal.signal(signal.SIGINT, lambda *_: relay.controls.put({"t": "stop"}))
    signal.signal(signal.SIGTERM, lambda *_: relay.controls.put({"t": "stop"}))
    try:
        relay.run(sys.stdin)
    except (BrokenPipeError, OSError) as error:
        print(f"[midi-bridge] {error}", file=sys.stderr, flush=True)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
