"""Trace the published drive function with a virtual clock, without an ESP32.

Run under Python 3.10+ with g++ on PATH. The argument is the local directory of
Jakob Krantz's jakkra/Mars-Rover at 85823c30ba935148a07f5b883f9e1ce0de1699e5.
No network, library installation, flashing, hardware I/O or persistent build files.
Prints requested output values and the sum of explicit delay() arguments only.
"""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile

PINNED = {
    "rover_driving.cpp": "bc8cecdbec8ac4dd315b75e642362b36f94c13093499e8636787f6021bd6e39b",
    "rover_config.h": "3d43aaa527d42ab083f8c4d37b034afdec177b946f4f9c4c67d56b320e29d765",
    "switch_checker.h": "aeffe1ae56d9f99d0105304de5d7db1a09b46012b9615a58e45b296ee739335b",
}

def verified(root, name):
    data = (root / "src" / name).read_bytes()
    if hashlib.sha256(data).hexdigest() != PINNED[name]:
        raise ValueError("Source has changed. Check the pinned revision and LF line endings.")
    return data.decode().splitlines()

# A copy of a simulated servo retains its channel label. Output events are
# method calls. No pulse scheduling, electrical behavior or inertia is modeled.
STUB = r"""
#include <cstdint>
#include <cstdio>
#include <cstdlib>
static unsigned elapsed = 0;
static void delay(unsigned ms) { elapsed += ms; }
struct Servo {
    char label = '?';
    void writeMicroseconds(int width) const {
        std::printf("%u %c %d\n", elapsed, label, width);
    }
};
"""
DRIVER = r"""
int main(int argc, char** argv) {
    motors_left.label = 'L';
    motors_right.label = 'R';
    rover_driving_set_drive_mode(DRIVE_TURN_NORMAL);
    for (int i = 1; i < argc; ++i) {
        elapsed = 0;
        std::puts("request");
        rover_driving_move(static_cast<uint16_t>(std::atoi(argv[i])));
    }
}
"""

def capture(exe, requests):
    raw = subprocess.run([str(exe), *map(str, requests)], check=True,
                         capture_output=True, text=True, timeout=4).stdout
    rows = []
    for line in raw.splitlines():
        if line == "request":
            rows.append([])
        else:
            ms, side, us = line.split()
            rows[-1].append([int(ms), side, int(us)])
    return rows

def replay(root):
    cpp = verified(root, "rover_driving.cpp")
    cfg = verified(root, "rover_config.h")
    modes = verified(root, "switch_checker.h")
    # Take the three input constants, mode declaration, drive state and
    # drive function including its helpers. Exclude every device header.
    code = "\n".join([STUB, *cfg[7:10], *modes[4:9], *cpp[9:20], *cpp[35:96], DRIVER])
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        (folder / "trace.cpp").write_text(code, encoding="utf-8")
        subprocess.run(["g++", "-std=c++17", "-Wall", "-Wextra", "-pedantic",
                        "trace.cpp", "-o", "trace"], cwd=folder, check=True, timeout=20)
        def run(seq):
            return capture(folder / "trace", seq)
        def pair(width, at=0):
            return [[at, "L", width], [at, "R", width]]
        pre = [[0, "L", 1400], [100, "L", 1500], [200, "R", 1400], [300, "R", 1500]]
        tests = [
            ([1200], [pre + pair(1200, 400)]),
            ([1200, 1200], [pre + pair(1200, 400), pair(1200)]),
            ([1500], [pair(1500)]),
            ([1700], [pair(1700)]),
            ([1200, 1500, 1200], [pre + pair(1200, 400), pair(1500), pre + pair(1200, 400)]),
            ([1700, 1200], [pair(1700), pair(1200)]),
            ([1499], [pre + pair(1499, 400)]),
        ]
        log = []
        for inputs, expected in tests:
            got = run(inputs)
            if got != expected:
                raise RuntimeError("Unexpected software trace for " + str(inputs))
            log.append({"input_us":inputs, "events_per_call":got})
    return {"kind":"simulation", "columns":["nominal_delay_sum_ms", "side", "requested_width_us"],
            "cases":log}

if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Expected a local Mars-Rover directory.")
    print(json.dumps(replay(Path(sys.argv[1]))))

