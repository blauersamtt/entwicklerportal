#!/usr/bin/env python3
"""Gildwerk telemetry: reference client for any engine (HTTP + JSON, standard library only).

Measures play time per session and reports it to a Gildwerk portal, the same way the Unreal, Unity and Godot modules do:

  start   when the game starts            POST <PORTAL>/api/game/session  {"state": "start", ...}
  beat    every 60 seconds while running  POST <PORTAL>/api/game/session  {"state": "beat", ...}
  end     when the game quits cleanly     POST <PORTAL>/api/game/session  {"state": "end", ...}
  crash   at the next start, if the last session did not end cleanly (marker file)
  events  optional counters               POST <PORTAL>/api/game/events   {"session": ..., "events": [{"name": "level_start", "value": 1}]}

Fields of game/session: session (random id), seconds (played, without pause/background), open_seconds (game open),
build, version, platform, engine, errors (count), matches (count), player (shown name, optional), test (true = trial run).

Key: the key the player got when linking the game (F8 > connect); for internal test builds the restricted game key of the
project is fine. Never put any other key into a game. Without network, reports are kept in a queue file and sent later.
Privacy: Telemetry(..., enabled=False) or set_enabled(False) sends nothing and deletes the queue.

  python gildwerk_telemetry.py --url http://localhost:8080 --key <GAME_KEY> --seconds 70 --test
"""
import argparse
import json
import os
import platform as _platform
import threading
import time
import urllib.error
import urllib.request
import uuid

QUEUE_MAX = 200


class Telemetry:
    def __init__(self, url, key, build="", version="", platform=None, engine="generic", player="", folder=".", enabled=True,
                 test=False, beat_seconds=60, project=""):
        self.url, self.key, self.project = url.rstrip("/"), key, project
        self.info = {"build": build[:80], "version": version[:40], "platform": (platform or _platform.system().lower())[:24], "engine": engine[:20]}
        self.player, self.test, self.beat_seconds = player[:60], bool(test), beat_seconds
        self.folder = folder
        self.enabled = bool(enabled)
        self.session = ""
        self.started = self.played = 0.0
        self.paused = False
        self._last = 0.0
        self.errors = self.matches = 0
        self._stop = threading.Event()
        self._lock = threading.Lock()

    # ---------- files: queue (offline buffer) and marker (crash detection)
    def _path(self, name):
        return os.path.join(self.folder, name)

    def _queue_add(self, path, body):
        try:
            with open(self._path("gildwerk_queue.jsonl"), "a", encoding="utf-8") as f:
                f.write(json.dumps({"path": path, "body": body}) + "\n")
            with open(self._path("gildwerk_queue.jsonl"), encoding="utf-8") as f:
                lines = f.readlines()
            if len(lines) > QUEUE_MAX:
                with open(self._path("gildwerk_queue.jsonl"), "w", encoding="utf-8") as f:
                    f.writelines(lines[-QUEUE_MAX:])
        except OSError:
            pass

    def _queue_flush(self):
        p = self._path("gildwerk_queue.jsonl")
        if not os.path.isfile(p):
            return
        try:
            with open(p, encoding="utf-8") as f:
                items = [json.loads(x) for x in f if x.strip()]
        except (OSError, ValueError):
            items = []
        left = []
        for it in items:
            if left or not self._post(it["path"], it["body"]):
                left.append(it)
        try:
            if left:
                with open(p, "w", encoding="utf-8") as f:
                    f.writelines(json.dumps(x) + "\n" for x in left)
            else:
                os.remove(p)
        except OSError:
            pass

    def _marker(self, data=None):
        p = self._path("gildwerk_session.json")
        try:
            if data is None:
                if os.path.isfile(p):
                    os.remove(p)
                return None
            with open(p, "w", encoding="utf-8") as f:
                json.dump(data, f)
        except OSError:
            pass
        return None

    # ---------- HTTP
    def _post(self, path, body):
        """True = delivered or rejected for good (4xx); False = try again later (no network, 5xx)."""
        req = urllib.request.Request(self.url + "/api/" + path, method="POST", data=json.dumps(body).encode("utf-8"))
        req.add_header("Content-Type", "application/json")
        req.add_header("X-Api-Key", self.key)
        if self.project:
            req.add_header("X-K9-Project", self.project)
        try:
            with urllib.request.urlopen(req, timeout=10) as r:
                r.read()
            return True
        except urllib.error.HTTPError as e:
            return 400 <= e.code < 500 and e.code != 429
        except (urllib.error.URLError, OSError):
            return False

    def _send(self, path, body):
        if not self.enabled or not self.key:
            return False
        if self._post(path, body):
            self._queue_flush()
            return True
        self._queue_add(path, body)
        return False

    # ---------- public
    def _tick(self):
        t = time.monotonic()
        if not self.paused:
            self.played += t - self._last
        self._last = t

    def body(self, state):
        with self._lock:
            self._tick()
            b = dict(self.info, session=self.session, state=state, seconds=int(self.played), open_seconds=int(time.monotonic() - self.started),
                     errors=self.errors, matches=self.matches, test=self.test)
        if self.player:
            b["player"] = self.player
        return b

    def start(self, background=True):
        """Start a session. Reports a crash of the previous session first, if its marker is still there."""
        old = None
        try:
            with open(self._path("gildwerk_session.json"), encoding="utf-8") as f:
                old = json.load(f)
        except (OSError, ValueError):
            pass
        if old and old.get("session"):
            self._send("game/session", dict(old, state="crash"))
        self.session = uuid.uuid4().hex
        self.started = self._last = time.monotonic()
        self.played = 0.0
        self._send("game/session", self.body("start"))
        self._marker(self.body("beat"))
        if background:
            threading.Thread(target=self._loop, daemon=True).start()

    def _loop(self):
        while not self._stop.wait(self.beat_seconds):
            self.beat()

    def beat(self):
        b = self.body("beat")
        self._marker(b)
        return self._send("game/session", b)

    def set_paused(self, paused):
        """Pause menu or game in background: time counts as open, not as played."""
        with self._lock:
            self._tick()
            self.paused = bool(paused)

    def error(self):
        self.errors += 1

    def match_done(self):
        self.matches += 1

    def event(self, name, value=1):
        return self._send("game/events", {"session": self.session, "events": [{"name": str(name)[:40], "value": float(value)}]})

    def end(self):
        self._stop.set()
        ok = self._send("game/session", self.body("end"))
        self._marker(None)
        return ok

    def set_enabled(self, on):
        """Privacy switch of the player. Off = nothing is sent, the queue is deleted."""
        self.enabled = bool(on)
        if not on:
            for name in ("gildwerk_queue.jsonl", "gildwerk_session.json"):
                try:
                    os.remove(self._path(name))
                except OSError:
                    pass


def main():
    ap = argparse.ArgumentParser(description="Send one Gildwerk telemetry session (start, beats, end).")
    ap.add_argument("--url", required=True)
    ap.add_argument("--key", default=os.environ.get("GILDWERK_GAME_KEY", ""))
    ap.add_argument("--project", default="")
    ap.add_argument("--seconds", type=float, default=5)
    ap.add_argument("--build", default="Probe")
    ap.add_argument("--version", default="")
    ap.add_argument("--platform", default=None)
    ap.add_argument("--folder", default=".")
    ap.add_argument("--event", action="append", default=[])
    ap.add_argument("--crash", action="store_true", help="leave without end (the next start reports a crash)")
    ap.add_argument("--test", action="store_true")
    a = ap.parse_args()
    t = Telemetry(a.url, a.key, build=a.build, version=a.version, platform=a.platform, folder=a.folder, test=a.test, project=a.project)
    t.start(background=False)
    t.played = t.started = 0  # simulated time for the demo
    t.started, t._last = time.monotonic() - a.seconds, time.monotonic() - a.seconds
    t.beat()
    for e in a.event:
        t.event(e)
    if not a.crash:
        t.end()
    print("session", t.session)


if __name__ == "__main__":
    main()
