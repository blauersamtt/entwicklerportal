#!/usr/bin/env python3
"""Nimmt ein kurzes Vorfuehr-Video (ca. 30 s, 1920x1080, 30 fps, H.264, ohne Ton) des Portals im Betrieb auf – nur mit Demodaten.

  python tools/wiki_video.py <ausgabeordner> [--lang de|en] [--keep]

Ablauf: startet ein eigenes, frisches Demo-Portal (leerer Datenordner im Temp, Port 8280-8289), fuellt es mit
tools/wiki_demo.py und zusaetzlichen Video-Daten (Spielzeit der letzten 30 Tage, Agenten mit Herzschlag), steuert
Microsoft Edge oder Chrome headless ueber das DevTools-Protokoll (Port ab 9480), nimmt die Bilder mit Page.startScreencast
auf und baut daraus mit ffmpeg <ausgabeordner>/gildwerk-demo-<sprache>.mp4. Danach werden Portal und Browser beendet
und der Datenordner geloescht (mit --keep bleibt er stehen).

Im Video: Titelkarte, Uebersicht, ein Absturz kommt aus dem Spiel, daraus wird ein KI-Auftrag, ein Agent holt ihn
(Karte wandert von «Offen» nach «In Arbeit» und «Pruefen»), Agenten-Team, Teamrollen, Spielzeit-Statistik, Schlusskarte.
Mauszeiger, Einblendtexte und Uebergaenge sind ins Bild gezeichnet (eigene Ebene ueber der Seite).

Sicherheit: nur Demodaten; Passwoerter und Agenten-Schluessel bleiben im Speicher, werden nie ausgegeben und im Bild
unkenntlich gemacht, falls sie irgendwo auftauchen. ffmpeg muss installiert sein (PATH oder winget Gyan.FFmpeg).
"""
import argparse
import base64
import glob
import json
import os
import random
import re
import shutil
import socket
import sqlite3
import struct
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get("GW_REPO") or os.path.dirname(HERE)
if not os.path.isfile(os.path.join(ROOT, "server.py")):
    ROOT = r"C:\Users\nstam\Documents\Entwicklerportal"
sys.path.insert(0, os.path.join(ROOT, "tools"))
from wiki_demo import Client  # noqa: E402  (kleiner API-Client mit Sitzungs-Cookie)

W, H, FPS = 1920, 1080, 30

# ---------------------------------------------------------------- Texte (DE mit Schweizer Rechtschreibung, EN)
TXT = {
    "de": {
        "leit": "Wo Team und Agenten gemeinsam Spiele bauen.",
        "c_home": ("Übersicht", "Team, Spiel und KI-Agenten auf einen Blick"),
        "c_bug": ("Live aus dem Spiel", "Tom drückt F8 – der Absturz landet sofort im Portal"),
        "c_job": ("Auftragsbrett", "Aus dem Bug wird ein Auftrag für die KI-Agenten"),
        "c_claim": ("Agent übernimmt", "«Jonas-Coder» holt sich den Auftrag und meldet seinen Herzschlag"),
        "c_check": ("Mensch entscheidet", "Fertig? Das Ergebnis wartet auf die Prüfung im Team"),
        "c_agents": ("Agenten-Team", "Jedes Teammitglied bringt eigene Agenten mit – freigegeben vom Admin"),
        "c_roles": ("Teamrollen", "Wer was sieht und bearbeitet: Entwicklung, Story, Grafik, QA …"),
        "c_stats": ("Statistik", "Spielzeit, Sitzungen und Abstürze – direkt aus dem Spiel gemeldet"),
        "end1": "Selbst gehostet. Open Source.",
        "end2": "Bugs, Ideen, Story, Builds und KI-Agenten an einem Ort.",
        "bug": ("Absturz beim Speichern im Hafen", "Das Spiel friert ein, sobald ich im Hafen speichere."),
        "result": "Speichern prüft jetzt Fehler und schreibt zuerst in eine Zwischendatei. Test: Hafen laden, dreimal speichern.",
        "note": "Behebe Absturz beim Speichern",
    },
    "en": {
        "leit": "Where teams and agents build games together.",
        "c_home": ("Overview", "Team, game and AI agents at a glance"),
        "c_bug": ("Live from the game", "Tom presses F8 – the crash lands in the portal right away"),
        "c_job": ("Job board", "The bug becomes a job for the AI agents"),
        "c_claim": ("Agent takes over", "“Jonas-Coder” claims the job and sends its heartbeat"),
        "c_check": ("People decide", "Done? The result waits for the team's review"),
        "c_agents": ("Agent team", "Every team member brings their own agents – approved by the admin"),
        "c_roles": ("Team roles", "Who sees and edits what: development, story, art, QA …"),
        "c_stats": ("Statistics", "Playtime, sessions and crashes – reported straight from the game"),
        "end1": "Self-hosted. Open source.",
        "end2": "Bugs, ideas, story, builds and AI agents in one place.",
        "bug": ("Crash when saving in the harbour", "The game freezes as soon as I save in the harbour."),
        "result": "Saving now checks for errors and writes to a temporary file first. Test: load the harbour, save three times.",
        "note": "Fixing the crash when saving",
    },
}

# ---------------------------------------------------------------- Ebene ueber der Seite: Zeiger, Einblendtexte, Karten, Uebergaenge
OVERLAY = r"""
(() => {
  if (window.__gw || !/^https?:/.test(location.protocol)) return;
  const G = window.__gw = { x: 1500, y: 700 };
  const css = `
  #gwv-root{position:fixed;inset:0;pointer-events:none;z-index:2147483600;font-family:"Segoe UI",system-ui,sans-serif}
  #gwv-fade{position:absolute;inset:0;background:#05080c;opacity:0;transition:opacity .5s ease}
  #gwv-card{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;opacity:0;
    background:radial-gradient(1100px 620px at 50% 42%,#11202b 0%,#070b10 62%,#05080c 100%);transition:opacity .6s ease;color:#eaf0f6;text-align:center}
  #gwv-card.on{opacity:1}
  #gwv-card .logo{width:520px;opacity:0;transform:translateY(18px) scale(.96);transition:opacity .9s ease,transform 1.1s cubic-bezier(.2,.8,.2,1)}
  #gwv-card.on .logo{opacity:1;transform:none}
  #gwv-card .logo.small{width:300px}
  #gwv-card .t1{font:600 46px "Bahnschrift","Segoe UI",sans-serif;letter-spacing:.04em;opacity:0;transform:translateY(12px);transition:all .8s ease .35s}
  #gwv-card .t2{font:400 26px "Segoe UI",sans-serif;color:#9fb2c4;opacity:0;transform:translateY(12px);transition:all .8s ease .55s}
  #gwv-card .t3{font:500 24px "Bahnschrift","Segoe UI",sans-serif;letter-spacing:.06em;color:#7dff9a;opacity:0;transition:all .8s ease .75s;display:flex;gap:42px}
  #gwv-card .t4{font:400 20px "Segoe UI",sans-serif;color:#6b7d8e;opacity:0;transition:all .8s ease .95s}
  #gwv-card .t4 b{color:#ff4d6d;font-weight:400}
  #gwv-card.on .t1,#gwv-card.on .t2,#gwv-card.on .t3,#gwv-card.on .t4{opacity:1;transform:none}
  #gwv-cap{position:absolute;left:50%;bottom:54px;transform:translate(-50%,16px);opacity:0;transition:opacity .45s ease,transform .45s ease;
    background:rgba(8,13,19,.92);border:1px solid #233445;border-left:4px solid #7dff9a;border-radius:12px;padding:16px 30px 18px;
    box-shadow:0 18px 60px rgba(0,0,0,.55),0 0 0 1px rgba(125,255,154,.06);max-width:1300px;white-space:nowrap}
  #gwv-cap.on{opacity:1;transform:translate(-50%,0)}
  #gwv-cap.top{bottom:auto;top:28px;transform:translate(-50%,-16px)}
  #gwv-cap.top.on{transform:translate(-50%,0)}
  #gwv-still{position:absolute;inset:0;width:100%;height:100%;opacity:1}
  #gwv-cap small{display:block;font:600 15px "Bahnschrift","Segoe UI",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#7dff9a;margin-bottom:4px}
  #gwv-cap span{font:500 30px "Segoe UI",sans-serif;color:#eaf0f6}
  #gwv-cur{position:absolute;left:0;top:0;width:34px;height:34px;transform:translate(1500px,700px);filter:drop-shadow(0 3px 6px rgba(0,0,0,.6));opacity:0;transition:opacity .4s}
  #gwv-cur.on{opacity:1}
  .gwv-ring{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border:3px solid #7dff9a;border-radius:50%;animation:gwvring .65s ease-out forwards}
  @keyframes gwvring{from{transform:scale(.3);opacity:1}to{transform:scale(3.2);opacity:0}}
  .gwv-box{position:absolute;border:2px solid #7dff9a;border-radius:12px;box-shadow:0 0 0 4px rgba(125,255,154,.16),0 0 34px rgba(125,255,154,.45);
    opacity:0;transition:opacity .35s ease,left .6s cubic-bezier(.2,.8,.2,1),top .6s cubic-bezier(.2,.8,.2,1),width .6s,height .6s;animation:gwvpulse 1.4s ease-in-out infinite}
  .gwv-box.on{opacity:1}
  @keyframes gwvpulse{50%{box-shadow:0 0 0 7px rgba(125,255,154,.10),0 0 46px rgba(125,255,154,.6)}}
  .gwv-new{animation:gwvnew 1.6s ease-out}
  @keyframes gwvnew{0%{background:rgba(125,255,154,.35)}100%{background:transparent}}
  `;
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function boot() {
    if (document.getElementById('gwv-root')) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const root = document.createElement('div'); root.id = 'gwv-root';
    root.innerHTML = '<div id="gwv-fade"></div><div id="gwv-card"></div><div id="gwv-cap"><small></small><span></span></div>' +
      '<svg id="gwv-cur" viewBox="0 0 24 24"><path d="M3 2 L3 19 L7.6 14.8 L10.6 21.6 L13.6 20.3 L10.7 13.7 L17 13.4 Z" fill="#eaf0f6" stroke="#05080c" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    document.body.appendChild(root);
    G.root = root;
    // Schluessel nie im Bild: Texte wie gwa_xxxx / gw_xxxx unkenntlich machen (Sicherheitsnetz).
    const scrub = (n) => { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { if (/\bgwa?_[A-Za-z0-9_-]{3,}/.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/\bgwa?_[A-Za-z0-9_-]{3,}/g, 'gw_••••••'); } };
    new MutationObserver((ms) => ms.forEach((m) => { m.addedNodes.forEach((n) => { if (n.nodeType === 1 || n.nodeType === 3) scrub(n.nodeType === 3 ? n.parentNode || document.body : n); }); if (m.type === 'characterData' && m.target.parentNode) scrub(m.target.parentNode); }))
      .observe(document.body, { childList: true, subtree: true, characterData: true });
    scrub(document.body);
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  const $ = (id) => document.getElementById(id);
  G.cursor = (on) => $('gwv-cur').classList.toggle('on', !!on);
  G.place = (x, y) => { G.x = x; G.y = y; $('gwv-cur').style.transform = `translate(${x}px,${y}px)`; };
  G.move = (x, y, ms = 900) => new Promise((res) => {
    const x0 = G.x, y0 = G.y, t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = ease(k); G.place(x0 + (x - x0) * e, y0 + (y - y0) * e); k < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step);
  });
  G.el = (q) => {
    if (typeof q !== 'string') return q;
    if (q.startsWith('text:')) { const re = new RegExp(q.slice(5)); return [...document.querySelectorAll('a,button,summary,td,th,h2,h3,.tile,.card')].find((e) => re.test(e.textContent.trim()) && e.getClientRects().length); }
    return [...document.querySelectorAll(q)].find((e) => e.getClientRects().length) || null;
  };
  G.moveTo = async (q, ms = 900, fx = .5, fy = .5) => { const e = G.el(q); if (!e) return false; const r = e.getBoundingClientRect(); await G.move(r.left + r.width * fx, r.top + r.height * fy, ms); return true; };
  G.ring = () => { const d = document.createElement('div'); d.className = 'gwv-ring'; d.style.left = G.x + 'px'; d.style.top = G.y + 'px'; G.root.appendChild(d); setTimeout(() => d.remove(), 800); };
  G.click = async (q, ms = 900) => { const e = G.el(q); if (!e) return false; await G.moveTo(e, ms, .3, .5); await wait(120); G.ring(); await wait(160); e.click(); return true; };
  G.cap = async (eyebrow, text, top) => {
    const c = $('gwv-cap');
    if (c.classList.contains('on')) { c.classList.remove('on'); await wait(380); }
    c.classList.toggle('top', !!top);  // <gw-runde5:video> oben, wenn unten ein Diagramm steht
    c.querySelector('small').textContent = eyebrow; c.querySelector('span').textContent = text;
    requestAnimationFrame(() => c.classList.add('on'));
  };
  G.capOff = () => $('gwv-cap').classList.remove('on');
  G.fade = (op, ms = 500) => { const f = $('gwv-fade'); f.style.transition = `opacity ${ms}ms ease`; f.style.opacity = op; return wait(ms); };
  G.card = (html, on) => { const c = $('gwv-card'); if (html != null) c.innerHTML = html; requestAnimationFrame(() => requestAnimationFrame(() => c.classList.toggle('on', !!on))); };
  G.box = (q, pad = 8) => {
    const e = G.el(q); if (!e) return false;
    const r = e.getBoundingClientRect();
    let b = G.root.querySelector('.gwv-box:not(.gone)');
    if (!b) { b = document.createElement('div'); b.className = 'gwv-box'; G.root.appendChild(b); b.style.left = (r.left - pad) + 'px'; b.style.top = (r.top - pad) + 'px'; b.style.width = (r.width + 2 * pad) + 'px'; b.style.height = (r.height + 2 * pad) + 'px'; }
    b.style.left = (r.left - pad) + 'px'; b.style.top = (r.top - pad) + 'px'; b.style.width = (r.width + 2 * pad) + 'px'; b.style.height = (r.height + 2 * pad) + 'px';
    requestAnimationFrame(() => b.classList.add('on'));
    return true;
  };
  G.boxOff = () => { const b = G.root.querySelector('.gwv-box:not(.gone)'); if (b) { b.classList.add('gone'); b.classList.remove('on'); setTimeout(() => b.remove(), 400); } };
  G.scroll = (y, ms = 1200) => new Promise((res) => {
    const y0 = window.scrollY, t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / ms); window.scrollTo(0, y0 + (y - y0) * ease(k)); k < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step);
  });
  G.scrollTo = (q, off = 140, ms = 1200) => { const e = G.el(q); if (!e) return Promise.resolve(false); return G.scroll(window.scrollY + e.getBoundingClientRect().top - off, ms); };
  // Seite neu zeichnen lassen (Router hoert auf hashchange) und Karten des Auftragsbretts sanft an ihren neuen Platz gleiten lassen.
  G.rerender = async (sel = 'a.gw-job', ms = 900) => {
    const old = new Map([...document.querySelectorAll(sel)].map((e) => [e.getAttribute('href'), e.getBoundingClientRect()]));
    const probe = document.querySelector('main h1, .main h1, h1');
    const y = window.scrollY;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    for (let i = 0; i < 80; i++) { await wait(50); const n = document.querySelector(sel) || document.querySelector('h1'); if (n && (!probe || !document.contains(probe))) break; }
    await wait(60);
    window.scrollTo(0, y);
    const moved = [];
    document.querySelectorAll(sel).forEach((e) => {
      const r0 = old.get(e.getAttribute('href')), r = e.getBoundingClientRect();
      if (!r0) { e.classList.add('gwv-new'); return; }
      const dx = r0.left - r.left, dy = r0.top - r.top;
      if (Math.abs(dx) + Math.abs(dy) < 2) return;
      moved.push(e);
      e.style.transition = 'none'; e.style.transform = `translate(${dx}px,${dy}px)`; e.style.position = 'relative'; e.style.zIndex = 50;
      e.style.boxShadow = '0 20px 50px rgba(0,0,0,.6), 0 0 0 2px #7dff9a';
    });
    document.body.offsetHeight;
    moved.forEach((e) => { e.style.transition = `transform ${ms}ms cubic-bezier(.2,.8,.2,1), box-shadow 1.2s ease ${ms}ms`; e.style.transform = ''; });
    await wait(ms + 50);
    moved.forEach((e) => { e.style.boxShadow = ''; });
    return moved.length;
  };
  G.wait = wait;
  // Seitenwechsel: kurz abdunkeln, neue Seite laden, warten bis sie gezeichnet ist, wieder aufhellen.
  G.go = async (hash, extra = 350, still) => {
    // <gw-runde5:video> Mit «still» (letztes Bild der Aufnahme) wird ueberblendet statt abgedunkelt: kein schwarzes Bild mehr.
    let img = null;
    if (still) {
      img = document.createElement('img'); img.id = 'gwv-still'; img.src = still;
      await new Promise((r) => { img.onload = r; img.onerror = r; setTimeout(r, 400); });
      G.root.insertBefore(img, G.root.firstChild);
      $('gwv-cap').classList.remove('on'); G.root.querySelectorAll('.gwv-box').forEach((b) => b.remove());
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    } else {
      await G.fade(1, 260);
    }
    const old = document.querySelector('h1');
    location.hash = hash;
    for (let i = 0; i < 100; i++) { await wait(50); const n = document.querySelector('h1'); if (n && n !== old && (!old || !document.contains(old))) break; }
    await wait(extra);
    window.scrollTo(0, 0);
    if (img) {
      img.style.transition = 'opacity 420ms ease'; img.style.opacity = 0;
      setTimeout(() => img.remove(), 500);
    } else {
      G.fade(0, 320);
    }
    await wait(120);
  };
  G.row = (re) => [...document.querySelectorAll('tr')].find((x) => new RegExp(re).test(x.textContent));
})();
"""


# ---------------------------------------------------------------- DevTools-Protokoll mit Lesefaden (fuer den Screencast)
class CDP:
    def __init__(self, url, on_frame):
        m = re.match(r"ws://([^:/]+):(\d+)(/.*)", url)
        self.s = socket.create_connection((m.group(1), int(m.group(2))))
        key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall(("GET %s HTTP/1.1\r\nHost: %s:%s\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: %s\r\n"
                        "Sec-WebSocket-Version: 13\r\n\r\n" % (m.group(3), m.group(1), m.group(2), key)).encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.s.recv(4096)
        self.rest = buf.split(b"\r\n\r\n", 1)[1]
        self.id, self.lock, self.wait, self.res = 0, threading.Lock(), {}, {}
        self.on_frame, self.alive = on_frame, True
        threading.Thread(target=self._reader, daemon=True).start()

    def _recv(self, n):
        while len(self.rest) < n:
            d = self.s.recv(1 << 20)
            if not d:
                raise EOFError
            self.rest += d
        out, self.rest = self.rest[:n], self.rest[n:]
        return out

    def _msg(self):
        data = b""
        while True:
            b1, b2 = self._recv(2)
            ln = b2 & 127
            if ln == 126:
                ln = struct.unpack(">H", self._recv(2))[0]
            elif ln == 127:
                ln = struct.unpack(">Q", self._recv(8))[0]
            data += self._recv(ln)
            if b1 & 0x80:
                return json.loads(data)

    def _reader(self):
        try:
            while self.alive:
                r = self._msg()
                if "id" in r:
                    self.res[r["id"]] = r
                    ev = self.wait.pop(r["id"], None)
                    if ev:
                        ev.set()
                elif r.get("method") == "Page.screencastFrame":
                    p = r["params"]
                    self.on_frame(p["data"], p["metadata"].get("timestamp") or time.time())
                    self.send("Page.screencastFrameAck", False, sessionId=p["sessionId"])
        except (EOFError, OSError, ValueError):
            self.alive = False

    def send(self, method, wait=True, **params):
        with self.lock:
            self.id += 1
            i = self.id
            ev = threading.Event()
            if wait:
                self.wait[i] = ev
            p = json.dumps({"id": i, "method": method, "params": params}).encode()
            mask = os.urandom(4)
            ln = len(p)
            hdr = bytes([0x81]) + (bytes([0x80 | ln]) if ln < 126 else bytes([0x80 | 126]) + struct.pack(">H", ln) if ln < 65536
                                   else bytes([0x80 | 127]) + struct.pack(">Q", ln))
            self.s.sendall(hdr + mask + bytes(c ^ mask[k % 4] for k, c in enumerate(p)))
        if not wait:
            return None
        if not ev.wait(60):
            raise RuntimeError("Keine Antwort auf " + method)
        r = self.res.pop(i)
        if "error" in r:
            raise RuntimeError("%s: %s" % (method, r["error"]))
        return r.get("result", {})

    def js(self, expr, timeout_ok=True):
        r = self.send("Runtime.evaluate", expression=expr, awaitPromise=True, returnByValue=True)
        if r.get("exceptionDetails"):
            print("  JS-Fehler:", (r["exceptionDetails"].get("exception") or {}).get("description", "")[:200])
        return (r.get("result") or {}).get("value")


# ---------------------------------------------------------------- Hilfen
def free_port(lo, hi):
    for p in range(lo, hi + 1):
        try:
            socket.create_connection(("127.0.0.1", p), timeout=0.3).close()
        except OSError:
            return p
    sys.exit("Kein freier Port zwischen %d und %d." % (lo, hi))


def find_browser():
    for p in (os.environ.get("GW_BROWSER") or "", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Google\Chrome\Application\chrome.exe",
              "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"):
        if p and os.path.isfile(p):
            return p
    for n in ("microsoft-edge", "google-chrome", "chromium", "chromium-browser"):
        if shutil.which(n):
            return shutil.which(n)
    sys.exit("Kein Edge/Chrome gefunden. Pfad in der Umgebung GW_BROWSER angeben.")


def find_ffmpeg():
    f = os.environ.get("FFMPEG") or shutil.which("ffmpeg")
    if not f:
        hits = glob.glob(os.path.join(os.environ.get("LOCALAPPDATA", ""), "Microsoft", "WinGet", "Packages", "Gyan.FFmpeg*", "*", "bin", "ffmpeg.exe"))
        f = hits[0] if hits else None
    if not f:
        sys.exit("ffmpeg fehlt (z. B. winget install Gyan.FFmpeg).")
    return f


def kill_tree(proc):
    if proc and proc.poll() is None:
        if os.name == "nt":
            subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"], capture_output=True)
        else:
            proc.terminate()
        try:
            proc.wait(5)
        except subprocess.TimeoutExpired:
            proc.kill()


def key_call(base, key, method, path, body=None):
    """Aufruf mit Agenten-Schluessel (nur im Speicher)."""
    req = urllib.request.Request(base + "/api/" + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"X-Api-Key": key, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        print("  ! Agent %s %s -> %s %s" % (method, path, e.code, e.read().decode("utf-8", "replace")[:160]))
        return None


def login_as(base, adm, users, name):
    """Demo-Konto: neues Zufallspasswort setzen (bleibt im Speicher) und anmelden."""
    import secrets
    pw = secrets.token_urlsafe(16)
    adm.call("POST", "users/%d/password" % users[name]["id"], {"password": pw})
    c = Client(base)
    c.call("POST", "login", {"username": name, "password": pw})
    return c


# ---------------------------------------------------------------- Zusaetzliche Demodaten fuer das Video
def video_seed(base, data, adm, lang):
    rnd = random.Random(7)
    users = {u["username"]: u for u in (adm.call("GET", "users") or {}).get("users", [])}
    today = datetime.now(timezone.utc).date()
    # Erfasste Zeit der letzten 35 Tage (Wochenende ruhiger), dazu Arbeitszeit der Agenten.
    entries = []
    plan = (("jonas", "entwickler", "entwickeln", 150, 330), ("lena", "mitarbeiter", "story", 60, 200), ("tom", "mitarbeiter", "testen", 45, 150),
            ("sara", "mitarbeiter", "assets", 60, 220), ("mia", "entwickler", "besprechen", 30, 120))
    for d in range(35, 0, -1):
        day = today - timedelta(days=d)
        calm = day.weekday() >= 5
        for who, actor, cat, lo, hi in plan:
            if who not in users or (calm and rnd.random() < .6):
                continue
            m = rnd.randint(lo, hi) * (0.4 if calm else 1)
            entries.append({"kind": "zeit", "actor": actor, "user_id": users[who]["id"], "minutes": round(m), "category": cat, "day": day.isoformat(),
                            "ext_key": "video:%s:%s" % (who, day), "note": "Demo", "source": "import"})
        if not calm and "jonas" in users:
            entries.append({"kind": "zeit", "actor": "agent", "user_id": users["jonas"]["id"], "who": "Jonas-Coder", "minutes": rnd.randint(40, 160),
                            "category": "entwickeln", "day": day.isoformat(), "ext_key": "video:agent:%s" % day, "note": "Demo", "source": "import"})
    adm.call("POST", "stats/import", {"entries": entries})
    # Spielsitzungen der letzten 30 Tage (direkt in die Demo-Datenbank, sonst haette alles das Datum von heute).
    db = sqlite3.connect(os.path.join(data, "portal.db"), timeout=20)
    uid = users.get("tom", next(iter(users.values())))["id"]
    players = ("Tom", "Sara", "Lena", "Jonas", "Gast 1", "Gast 2", "Gast 3")
    n = 0
    for d in range(30, -1, -1):
        day = today - timedelta(days=d)
        for k in range(rnd.randint(1, 3) + (30 - d) // 8):
            secs = rnd.randint(600, 2400) + (30 - d) * 40
            start = datetime(day.year, day.month, day.day, rnd.randint(9, 20), rnd.randint(0, 59), tzinfo=timezone.utc)
            end = start + timedelta(seconds=secs)
            crash = 1 if rnd.random() < .08 else 0
            fmt = "%Y-%m-%dT%H:%M:%SZ"
            n += 1
            db.execute("INSERT OR IGNORE INTO game_sessions (session, user_id, player, build, version, platform, engine, day, started_at, last_at, ended_at, "
                       "seconds, open_seconds, matches, state, crashes, errors, events, beats, test) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0)",
                       ("video-%d" % n, uid, rnd.choice(players), "0.6-beta" if d < 12 else "0.5", "0.6" if d < 12 else "0.5",
                        rnd.choice(("windows", "windows", "linux", "steamdeck")), "godot", day.isoformat(), start.strftime(fmt), end.strftime(fmt),
                        end.strftime(fmt), secs, secs + 60, rnd.randint(0, 3), "absturz" if crash else "beendet", crash, rnd.randint(0, 2), rnd.randint(4, 40), secs // 60))
    db.commit()
    db.close()
    # Agenten freigeben, Schluessel fuer ihre Besitzer erzeugen (nur im Speicher).
    ags = (adm.call("GET", "agents") or {}).get("agents", [])
    for a in ags:
        adm.call("POST", "agents/%d/approve" % a["id"], {"approved": True})
    owners = {}
    keys = {}
    for a in ags:
        own = [u for u in users.values() if u["id"] == a["owner_id"]]
        if not own:
            continue
        name = own[0]["username"]
        if name not in owners:
            owners[name] = login_as(base, adm, users, name)
        r = owners[name].call("POST", "agents/%d/key" % a["id"], {})
        if r and r.get("key"):
            keys[a["name"]] = r["key"]
    tom = login_as(base, adm, users, "tom") if "tom" in users else adm
    return keys, tom


# ---------------------------------------------------------------- Aufnahme
def record(args):
    t = TXT[args.lang]
    out = os.path.abspath(args.out)
    os.makedirs(out, exist_ok=True)
    work = tempfile.mkdtemp(prefix="gw-video-")
    data, frames = os.path.join(work, "data"), os.path.join(work, "frames")
    os.makedirs(data)
    os.makedirs(frames)
    port = free_port(*args.ports)
    base = "http://127.0.0.1:%d" % port
    env = dict(os.environ, K9_DATA=data, K9_PORT=str(port), K9_URL=base)
    server = browser = None
    beat_stop = threading.Event()
    try:
        server = subprocess.Popen([sys.executable, os.path.join(ROOT, "server.py")], env=env, cwd=ROOT,
                                  stdout=open(os.path.join(work, "server.log"), "w"), stderr=subprocess.STDOUT)
        for _ in range(100):
            if os.path.isfile(os.path.join(data, "ERSTER-ADMIN.txt")):
                try:
                    urllib.request.urlopen(base + "/", timeout=1).read()
                    break
                except OSError:
                    pass
            time.sleep(0.2)
        print("Demo-Portal auf %s (Daten im Temp-Ordner)." % base)
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "wiki_demo.py"), "--url", base, "--data", data, "--lang", args.lang], check=True, cwd=ROOT,
                       stdout=subprocess.DEVNULL)
        pw = re.search(r"Passwort:\s*(\S+)", open(os.path.join(data, "ANMELDUNG.txt"), encoding="utf-8").read()).group(1)
        adm = Client(base)
        adm.call("POST", "login", {"username": "mia", "password": pw})
        keys, tom = video_seed(base, data, adm, args.lang)
        print("Video-Daten fertig (%d Agenten-Schluessel im Speicher)." % len(keys))

        def beats():  # Agenten melden sich regelmaessig (online)
            while not beat_stop.is_set():
                for k in keys.values():
                    key_call(base, k, "POST", "agents/heartbeat", {})
                beat_stop.wait(20)
        threading.Thread(target=beats, daemon=True).start()

        # ---- Browser
        dport = free_port(*args.browser_ports)
        prof = os.path.join(work, "profil")
        browser = subprocess.Popen([find_browser(), "--headless=new", "--remote-debugging-port=%d" % dport, "--user-data-dir=" + prof,
                                    "--no-first-run", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=%d,%d" % (W, H),
                                    "--disable-features=Translate", "--mute-audio", "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        pg = []
        for _ in range(80):
            try:
                pg = [x for x in json.load(urllib.request.urlopen("http://127.0.0.1:%d/json" % dport)) if x["type"] == "page"]
                if pg:
                    break
            except OSError:
                pass
            time.sleep(0.25)
        shots = []
        lock = threading.Lock()

        def on_frame(b64, ts):
            with lock:
                i = len(shots)
                p = os.path.join(frames, "f%06d.jpg" % i)
                with open(p, "wb") as f:
                    f.write(base64.b64decode(b64))
                shots.append((p, ts))
        cdp = CDP(pg[0]["webSocketDebuggerUrl"], on_frame)
        cdp.send("Page.enable")
        cdp.send("Runtime.enable")
        cdp.send("Network.enable")
        cdp.send("Emulation.setDeviceMetricsOverride", width=W, height=H, deviceScaleFactor=1, mobile=False)
        cdp.send("Page.addScriptToEvaluateOnNewDocument", source=OVERLAY)
        for c in adm.jar:
            cdp.send("Network.setCookie", name=c.name, value=c.value, domain="127.0.0.1", path="/")
        cdp.send("Network.setCookie", name="gw_p", value="main", domain="127.0.0.1", path="/")
        cdp.send("Page.navigate", url=base + "/")
        time.sleep(1.5)
        cdp.js("localStorage.setItem('k9theme','dark');localStorage.setItem('gw-lang',%s);localStorage.setItem('gw-project','main');1" % json.dumps(args.lang))
        cdp.send("Page.navigate", url="about:blank")  # sonst nur Sprung im Dokument: Sprache und Design wuerden nicht neu geladen
        time.sleep(0.3)
        cdp.send("Page.navigate", url=base + "/#/")
        time.sleep(3.5)
        logo = open(os.path.join(ROOT, "docs", "brand", "logo", "gildwerk-gestapelt-unterzeile-dark.svg"), encoding="utf-8").read()
        logo = re.sub(r"<\?xml.*?\?>|<!--.*?-->", "", logo, flags=re.S).replace("<svg ", '<svg class="logo" ', 1)
        J = lambda s: json.dumps(s, ensure_ascii=False)  # noqa: E731
        cdp.js("__gw.fade(1,0);__gw.card(%s,false);1" % J(logo + '<div class="t2">%s</div>' % t["leit"]))
        time.sleep(0.6)
        cdp.js("__gw.fade(0,0);1")

        # ---- Aufnahme starten
        cdp.send("Page.startScreencast", format="jpeg", quality=92, maxWidth=W, maxHeight=H, everyNthFrame=1)
        t0 = time.time()
        C = lambda k, top=False: cdp.js("__gw.cap(%s,%s,%s);1" % (J(t[k][0]), J(t[k][1]), "true" if top else "false"))  # noqa: E731

        def go(hash_, extra=350):  # <gw-runde5:video> Seitenwechsel mit Ueberblendung vom letzten aufgenommenen Bild
            with lock:
                last = shots[-1][0] if shots else None
            still = ("data:image/jpeg;base64," + base64.b64encode(open(last, "rb").read()).decode()) if last else ""
            cdp.js("__gw.go(%s,%d,%s)" % (J(hash_), extra, J(still) if still else "null"))
        # 1) Titelkarte
        cdp.js("__gw.card(null,true);1")
        time.sleep(2.3)
        cdp.js("__gw.card(null,false);__gw.place(1500,640);__gw.cursor(true);1")
        time.sleep(0.4)
        # 2) Uebersicht: Kennzahlen, aktive Agenten
        C("c_home")
        cdp.js("__gw.moveTo('.tile',900,.4,.5)")
        agents_tile = J("text:^\\d+\\s*(aktive Agenten|active agents)")
        cdp.js("__gw.box(%s);__gw.moveTo(%s,900,.5,.55)" % (agents_tile, agents_tile))
        time.sleep(0.8)
        cdp.js("__gw.boxOff();1")
        # 3) Bug aus dem Spiel
        cdp.js("__gw.click('a[href=\"#/bugs\"]',800)")
        time.sleep(0.7)
        C("c_bug")
        cdp.js("__gw.move(1150,560,600)")
        rep = tom.call("POST", "game/report", {"kind": "crash", "title": t["bug"][0], "description": t["bug"][1], "build": "0.6-beta",
                                                "signature": "video-save-crash", "system": "Windows 11\nGodot 4.5\nRTX 3060"})
        bug_id = (rep or {}).get("id")
        row = J(re.escape(t["bug"][0]))
        cdp.js("__gw.rerender('tr',500)")
        cdp.js("(()=>{const r=__gw.row(%s);if(r){r.classList.add('gwv-new');__gw.box(r,2);return __gw.moveTo(r,800,.3,.5)}})()" % row)
        time.sleep(1.4)
        cdp.js("__gw.boxOff();__gw.capOff();1")
        # 4) Auftragsbrett: Auftrag aus dem Bug, Agent holt ihn, legt ihn zur Pruefung vor
        job = adm.call("POST", "jobs/from", {"kind": "bug", "id": bug_id, "role": "entwickler"}) or {}
        jid = job.get("id")
        go("#/auftraege")
        card = J("a[href=\"#/auftraege/%s\"]" % jid)
        C("c_job")
        cdp.js("__gw.box(%s,6);__gw.moveTo(%s,800,.5,.5)" % (card, card))
        time.sleep(0.9)
        cdp.js("__gw.boxOff();1")
        coder = keys.get("Jonas-Coder")
        claimed = key_call(base, coder, "POST", "jobs/claim", {"role": "entwickler", "worker": "Jonas-Coder"}) if coder else None
        if coder:
            key_call(base, coder, "POST", "agents/heartbeat", {"job": jid, "note": t["note"]})
        C("c_claim")
        cdp.js("__gw.rerender('a.gw-job',1000)")
        cdp.js("__gw.box(%s,6);__gw.moveTo(%s,600,.5,.5)" % (card, card))
        time.sleep(1.6)
        cdp.js("__gw.boxOff();1")
        if coder and claimed and claimed.get("job"):
            key_call(base, coder, "POST", "agents/usage", {"minutes": 18, "requests": 1, "ext_key": "video-job-%s" % jid, "note": "Auftrag #%s" % jid})
            key_call(base, coder, "POST", "jobs/%s/done" % jid, {"status": "pruefen", "result": "[Jonas-Coder] " + t["result"]})
        C("c_check")
        cdp.js("__gw.rerender('a.gw-job',1000)")
        cdp.js("__gw.box(%s,6);__gw.moveTo(%s,600,.5,.5)" % (card, card))
        time.sleep(1.5)
        cdp.js("__gw.boxOff();__gw.capOff();1")
        # 5) Agenten-Team (alle online)
        go("#/agenten", 450)
        cdp.js("__gw.scrollTo(%s,220,600)" % J("text:^(Alle im Projekt|Everyone in the project)"))
        C("c_agents")
        cdp.js("(()=>{const r=__gw.row('Jonas-Coder');if(r){__gw.box(r,4);return __gw.moveTo(r,800,.62,.5)}})()")
        time.sleep(1.2)
        cdp.js("__gw.boxOff();__gw.capOff();1")
        # 6) Teamrollen
        go("#/team/rollen")
        C("c_roles")
        cdp.js("Promise.all([__gw.scroll(240,1300),__gw.moveTo(%s,1100,.5,.5)])" % J("text:^Story & Narrative$"))
        time.sleep(0.9)
        cdp.js("__gw.capOff();1")
        # 7) Statistik: Spielzeit
        go("#/statistik/spiel", 600)
        C("c_stats", True)
        chart = J("text:^(Spielzeit je Tag|Play ?time per day)")
        cdp.js("__gw.moveTo('.tile',700,.5,.5)")
        cdp.js("__gw.scrollTo(%s,200,1100)" % chart)
        cdp.js("(()=>{const e=__gw.el(%s);const c=e&&(e.closest('.card')||e);if(c){__gw.box(c,6);return __gw.moveTo(c,800,.7,.6)}})()" % chart)
        time.sleep(1.0)
        # 8) Schlusskarte
        end = (logo.replace('class="logo"', 'class="logo small"') + '<div class="t1">Gildwerk – %s</div><div class="t2">%s</div>'
               '<div class="t3"><span>github.com/blauersamtt/gildwerk</span><span>wikigw.zerokool.ch</span></div>'
               '<div class="t4">made with <b>♥</b> by zerokool.ch</div>') % (t["end1"], t["end2"])
        cdp.js("__gw.boxOff();__gw.capOff();__gw.cursor(false);__gw.card(%s,true);1" % J(end))
        time.sleep(3.4)
        t_end = time.time()
        cdp.send("Page.stopScreencast")
        time.sleep(0.5)
        print("Aufnahme: %.1f s, %d Bilder." % (t_end - t0, len(shots)))
        beat_stop.set()
        try:
            cdp.send("Browser.close", wait=False)
        except Exception:
            pass

        # ---- Video bauen (Bilder mit ihren Zeitstempeln, auf 30 fps verteilt)
        with lock:
            seq = [s for s in shots if s[1] >= t0 - 1]
        lst = os.path.join(work, "frames.txt")
        with open(lst, "w", encoding="utf-8") as f:
            for i, (p, ts) in enumerate(seq):
                nxt = seq[i + 1][1] if i + 1 < len(seq) else t_end
                f.write("file '%s'\nduration %.4f\n" % (p.replace("\\", "/"), max(0.001, nxt - ts)))
            f.write("file '%s'\n" % seq[-1][0].replace("\\", "/"))
        start = max(0.0, seq[0][1] - seq[0][1])
        name = os.path.join(out, "gildwerk-demo-%s.mp4" % args.lang)
        subprocess.run([find_ffmpeg(), "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-ss", "%.2f" % (start + 0.35),
                        "-vf", "fps=%d,scale=%d:%d:flags=lanczos,format=yuv420p,fade=t=out:st=%.2f:d=0.5" % (FPS, W, H, (t_end - seq[0][1]) - 0.35 - 0.55),
                        "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-profile:v", "high", "-movflags", "+faststart", "-an", name], check=True)
        print("Fertig:", name)
        return name
    finally:
        beat_stop.set()
        kill_tree(browser)
        kill_tree(server)
        time.sleep(0.5)
        if args.keep:
            print("Arbeitsordner bleibt:", work)
        else:
            shutil.rmtree(work, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("out", help="Ausgabeordner fuer gildwerk-demo-<sprache>.mp4")
    ap.add_argument("--lang", default="de", choices=("de", "en"))
    ap.add_argument("--keep", action="store_true", help="Arbeitsordner (Demo-Daten, Einzelbilder) nicht loeschen")
    rng = lambda s: tuple(int(x) for x in s.split("-", 1))  # noqa: E731
    ap.add_argument("--ports", type=rng, default=(8280, 8289), help="Portbereich des Demo-Portals (Vorgabe 8280-8289)")
    ap.add_argument("--browser-ports", type=rng, default=(9480, 9489), help="Portbereich des Browsers (Vorgabe 9480-9489)")
    record(ap.parse_args())


if __name__ == "__main__":
    main()
