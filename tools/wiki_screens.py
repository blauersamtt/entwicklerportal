#!/usr/bin/env python3
"""Macht die Bildschirmfotos fuer das Wiki neu (nur Python-Standardbibliothek, Microsoft Edge oder Chrome headless).

  python tools/wiki_screens.py --url http://127.0.0.1:8120 --user mia --pass-file ANMELDUNG.txt [--project kartenduell]
         [--lang de,en] [--only cockpit,bugs] [--theme dark] [--out docs/wiki/bilder]

Wichtig: Nur gegen ein DEMO-Portal laufen lassen (Demodaten, keine echten Namen, Schluessel oder Tokens), denn die Bilder
werden oeffentlich. EN-Bilder gegen ein eigenes Demo-Portal mit englischen Inhalten machen
(tools/wiki_demo.py --lang en), DE-Bilder gegen das deutsche. Das Passwort kommt aus der Umgebung GW_PASS oder aus --pass-file (Zeile «Passwort: ...») und wird nie
ausgegeben. Ergebnis: docs/wiki/bilder/<sprache>/<name>.webp (1440 Pixel breit, dunkles Design; Handy-Bilder 390 breit).
Danach das Wiki neu bauen: python tools/wiki_build.py
"""
import argparse
import base64
import http.cookiejar
import json
import os
import re
import shutil
import socket
import struct
import subprocess
import sys
import tempfile
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Name, Adresse im Portal (nach #/), Hoehe, JavaScript nach dem Laden (optional; darf ein Promise liefern).
# Neue Seite im Portal? Hier eine Zeile ergaenzen und im Wiki-Artikel ![...](bild:name) einsetzen.
# <gw-runde3:helpers> Abschnitt ins Bild holen; Generator oeffnen und etwas tun; Schritt im Assistenten waehlen.
SCROLL = "(async()=>{await new Promise(r=>setTimeout(r,800));const e=document.querySelector(%s);if(e){e.scrollIntoView({block:'start'});window.scrollBy(0,-80);window.__gwKeep=1;}await new Promise(r=>setTimeout(r,400));return !!e})()"
GEN = ("(async()=>{const b=[...document.querySelectorAll('button')].find(x=>/^(Generator öffnen|Open generator|Team zusammenstellen|Assemble the team)$/.test(x.textContent.trim()));"
       "if(b)b.click();await new Promise(r=>setTimeout(r,1500));%s await new Promise(r=>setTimeout(r,500));return 1})()")
WIZ = ("(async()=>{await new Promise(r=>setTimeout(r,800));const b=[...document.querySelectorAll('.gwh-wiz-bar button')][%d];if(b)b.click();"
       "await new Promise(r=>setTimeout(r,1500));window.scrollTo(0,0);return !!b})()")
CHATWIN = ("(async()=>{localStorage.removeItem('gw-chatwin');const w=ms=>new Promise(r=>setTimeout(r,ms));const l=document.querySelector('.cw-launch');if(l)l.click();await w(1200);const b=[...document.querySelectorAll('.cw .chat-ch')].find(x=>/Lena/.test(x.textContent));if(b)b.click();await w(1200);%s if(document.activeElement)document.activeElement.blur();const c=document.querySelector('.cw');localStorage.removeItem('gw-chatwin');return !!c})()")  # <gw-chat2>
# </gw-runde3:helpers>
# <gw-live:helpers> Aufgabe in der Liste waehlen (Titel passt zum Muster), danach weiteres JavaScript; Kontenliste mit Auswahl.
TASK = ("(async()=>{await new Promise(r=>setTimeout(r,800));const b=[...document.querySelectorAll('.tk-row')].find(x=>%s.test(x.textContent));if(b)b.click();"
        "await new Promise(r=>setTimeout(r,600));window.scrollTo(0,0);%s return !!b})()")
KONTEN = ("(async()=>{await new Promise(r=>setTimeout(r,900));const m=document.querySelector('.mt');if(!m)return false;m.scrollIntoView({block:'start'});window.scrollBy(0,-90);window.__gwKeep=1;"
          "for(let i=0;i<2;i++){const c=[...m.querySelectorAll('.mt-row:not(.sel) input[type=checkbox]')].filter(x=>!x.closest('.mt-row').querySelector('.mt-tag'));if(c[0])c[0].click();await new Promise(r=>setTimeout(r,200));}"
          "await new Promise(r=>setTimeout(r,300));const s=[...m.querySelectorAll('.mt-bulk button')].find(x=>/^(Sperren|Block)$/.test(x.textContent.trim()));if(s)s.click();"
          "await new Promise(r=>setTimeout(r,300));const rows=[...m.querySelectorAll('.mt-row:not(.sel) .mt-dots')];const d=rows[rows.length-1];if(d)d.click();"
          "await new Promise(r=>setTimeout(r,500));return true})()")
# </gw-live:helpers>
CLICK = "(async()=>{const b=[...document.querySelectorAll('button,a')].find(x=>%s.test(x.textContent.trim()));if(b)b.click();await new Promise(r=>setTimeout(r,900));return 1})()"
SHOTS = [
    ("uebersicht", "", 900, None),
    ("cockpit", "cockpit", 900, None),
    ("statistik", "statistik", 1100, None),
    ("braingraph", "braingraph", 900, "(async()=>{await new Promise(r=>setTimeout(r,7000));return 1})()"),
    ("leistungsheft", "leistungsheft", 900, None),
    ("aufgaben", "aufgaben", 1450, TASK % ("/Kamera|camera/i", "")),  # <gw-live:shots> Aufgabe mit Bildern und Bug-Karte
    ("aufgaben-bildbetrachter", "aufgaben", 900, TASK % ("/Kamera|camera/i", "const f=document.querySelector('.tk-pic');if(f)f.click();await new Promise(r=>setTimeout(r,900));")),
    ("aufgaben-mehrfach", "aufgaben", 1750, TASK % ("/Wetter|weather/i", "[...document.querySelectorAll('.tk-opt')].slice(0,2).forEach(b=>b.click());await new Promise(r=>setTimeout(r,300));const o=document.querySelector('.tk-opt');if(o)o.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,300));")),
    ("bugs", "bugs", 900, None),
    ("bug-melden", "bugs/neu", 1000, None),
    ("bug-detail", "bugs/1", 1000, None),
    ("ideen", "ideen", 900, None),
    ("gesamtbild", "gesamtbild", 1000, None),
    ("umfragen", "umfragen", 900, None),
    ("testberichte", "testberichte", 900, None),
    ("testplan", "test", 900, None),
    ("testrechner", "testrechner", 900, None),
    ("sperren", "sperren", 1000, None),
    ("kitest", "kitest", 1000, None),
    ("story", "story", 900, None),
    ("story-ideen", "story/ideen", 900, None),
    ("storybauer", "storybauer", 900, None),
    ("weltdossier", "welt", 900, None),
    ("builds", "builds", 900, None),
    ("code", "code", 900, None),
    ("audits", "code/audits", 900, None),
    ("assets", "assets", 1000, None),
    ("changelog", "changelog", 900, None),
    ("uebergaben", "uebergaben", 900, None),
    ("memory", "memory", 900, None),
    ("team", "team", 900, None),
    ("team-konten", "team", 900, KONTEN),  # <gw-live:shots> Suche, Filter, Mehrfachauswahl mit Vorschau und Zeilenmenü
    ("teamrollen", "team/rollen", 1000, None),
    ("verbinden", "verbinden/00112233445566778899aabbccddeeff", 900, None),
    ("verbinden-starter", "verbinden/00112233445566778899aabbccddeeff/starter", 900, None),  # <gw-live:shots>
    ("konto", "konto", 1100, None),
    ("chat", "chat", 900, None),
    ("chat-erwaehnung", "chat", 900, "(async()=>{const f=document.querySelector('.chat textarea, .chat [contenteditable], textarea');if(f){f.focus();document.execCommand('insertText',false,'@');f.dispatchEvent(new InputEvent('input',{bubbles:true}));}await new Promise(r=>setTimeout(r,1200));return 1})()"),
    ("chat-fenster", "bugs", 900, CHATWIN % ""),  # <gw-chat2:shots> Chatfenster über einer anderen Seite; Anruf mit stillem Ersatz-Mikrofon
    ("anruf", "bugs", 900, CHATWIN % "navigator.mediaDevices.getUserMedia=async()=>new AudioContext().createMediaStreamDestination().stream;const r=document.querySelector('.cw .chat-callb button');if(r)r.click();await w(1500);"),
    ("glocke", "", 900, "(async()=>{const b=document.querySelector('.tb-bell button');if(b)b.click();await new Promise(r=>setTimeout(r,800));return 1})()"),
    ("agenten-uebersicht", "agenten/uebersicht", 1000, None),
    ("agenten-eingebaut", "agenten", 900, SCROLL % "'.gwh-tablewrap'"),  # <gw-live:shots> eingebaute Verbindungen in der Liste
    ("agenten", "agenten", 1000, None),
    ("agenten-menue", "agenten/uebersicht", 900, "(async()=>{const b=document.querySelector('.tb-agbtn');if(b)b.click();await new Promise(r=>setTimeout(r,900));return 1})()"),
    ("agent-freigabe", "agenten", 900, "(async()=>{await new Promise(r=>setTimeout(r,600));const e=document.querySelector('.gw-sec2-pend');if(e){const c=e.closest('.card,.gw-card,tr,li')||e;c.scrollIntoView({block:'center'});window.__gwKeep=1;e.style.outline='2px solid #7dff9a';e.style.outlineOffset='4px';e.style.borderRadius='6px';}await new Promise(r=>setTimeout(r,500));return !!e})()"),
    ("rollen", "agenten/rollen", 1000, None),
    ("generator", "agenten/rollen", 1100, GEN % "const r=document.querySelector('.r3-role[data-role=entwickler] .r3-tg');if(r)r.click();const s=document.querySelector('#r3-gen-2');if(s)s.scrollIntoView();"),  # <gw-runde3:gen>
    ("auftragsbrett", "auftraege", 900, None),
    ("anbindung", "anbindung", 1100, None),
    ("ki-zugaenge", "anbindung/ki", 1100, "(async()=>{await new Promise(r=>setTimeout(r,1200));const e=document.getElementById('ki-zugaenge');if(e){e.open=true;const d=e.querySelector('.kz-all');if(d)d.open=true;e.scrollIntoView({block:'start'});window.scrollBy(0,-70);window.__gwKeep=1;}await new Promise(r=>setTimeout(r,600));return !!e})()"),  # <gw-kizugang:shot>
    ("projekte", "projekte", 900, None),
    ("projekt-assistent", "projekte/start", 1000, None),
    ("erscheinungsbild", "team", 1200, "(async()=>{const d=[...document.querySelectorAll('details')].find(x=>/Erscheinungsbild|Appearance/.test(x.textContent));if(d){d.open=true;d.scrollIntoView();}await new Promise(r=>setTimeout(r,600));return 1})()"),
    ("suche", "", 900, "(async()=>{const b=document.querySelector('.tb-r button[aria-label]');document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true}));await new Promise(r=>setTimeout(r,500));const i=document.querySelector('dialog.search input');if(i){i.value=document.documentElement.lang==='en'?'map':'Karte';i.dispatchEvent(new Event('input'));}await new Promise(r=>setTimeout(r,900));return 1})()"),
    # <gw-runde3:shots> Runde 3: Rollen & Rechte, Verbinden-Pflicht, Generator, Assistenten. 6. Feld = Projekt (optional).
    ("kitest-verbinden", "kitest", 1000, None, 1440, "neues-spiel"),
    ("gesamtbild-verbinden", "gesamtbild", 1100, None, 1440, "neues-spiel"),
    ("gesamtbild-zeitplan", "gesamtbild", 900, SCROLL % "'.r3-plan'"),
    ("abo-api", "agenten/uebersicht", 1000, "(async()=>{await new Promise(r=>setTimeout(r,800));const d=document.querySelector('details.r3-abo');if(d){d.open=true;d.scrollIntoView({block:'start'});window.scrollBy(0,-80);window.__gwKeep=1;}await new Promise(r=>setTimeout(r,400));return !!d})()"),
    ("generator-regeln", "agenten/rollen", 1000, GEN % "document.querySelector('#r3-gen-3')&&document.querySelector('#r3-gen-3').scrollIntoView();"),
    ("assistent-dateien", "projekte/start", 1000, WIZ % 2, 1440, "neues-spiel"),
    ("anweisungen-sprache", "agenten/rollen", 760, GEN % "const s=document.querySelector('#r3-gen-1');if(s)s.scrollIntoView();"),  # <gw-runde4:lang>
    ("assistent-einladen", "projekte/start", 1100, WIZ % 3, 1440, "neues-spiel"),
    ("assistent-messen", "projekte/start", 1100, WIZ % 4, 1440, "neues-spiel"),
    ("assistent-zusammenfassung", "projekte/start", 1100, WIZ % 5, 1440, "neues-spiel"),
    ("portal-assistent", "einrichten", 1000, WIZ % 1),
    # <gw-runde5:shot> Erreichbarkeit (nur dieser Rechner / im Netz) im Portal-Assistenten
    ("portal-erreichbarkeit", "einrichten", 900, "(async()=>{await new Promise(r=>setTimeout(r,800));const b=[...document.querySelectorAll('.gwh-wiz-bar button')][1];if(b)b.click();"
     "await new Promise(r=>setTimeout(r,1500));const e=document.querySelector('.gw-r5-host');if(e){e.scrollIntoView({block:'start'});window.scrollBy(0,-80);window.__gwKeep=1;}"
     "await new Promise(r=>setTimeout(r,400));return !!e})()"),
    # </gw-runde3:shots>
    # <gw-runde4:shots> Eigenen Agenten verbinden (Assistent über das Profilbild), Erweiterungen, Asset-Werkstatt
    ("agent-verbinden", "", 1000, "(async()=>{await new Promise(r=>setTimeout(r,800));const a=document.querySelector('a.tb-me');if(a)a.click();await new Promise(r=>setTimeout(r,400));"
     "const b=[...document.querySelectorAll('#r4me a,#r4me button')].find(x=>/Meinen Agenten verbinden|Connect my agent/.test(x.textContent));if(b)b.click();"
     "await new Promise(r=>setTimeout(r,800));const t=document.querySelector('.r4-tool');if(t)t.click();await new Promise(r=>setTimeout(r,400));return !!b})()"),
    ("erweiterungen", "anbindung", 1000, SCROLL % "'#erweiterungen'"),
    ("asset-werkstatt", "assets/werkstatt", 1000, None),
    ("asset-werkstatt-detail", "assets/werkstatt", 1100, "(async()=>{await new Promise(r=>setTimeout(r,800));const a=[...document.querySelectorAll('a[href^=\"#/assets/werkstatt/\"]')].find(x=>/Anker|anchor/i.test(x.textContent))"
     "||document.querySelector('a[href^=\"#/assets/werkstatt/\"]');if(a)location.hash=a.getAttribute('href');await new Promise(r=>setTimeout(r,1500));window.scrollTo(0,0);return !!a})()"),
    # </gw-runde4:shots>
    ("handy-start", "", 844, None, 390),
    ("handy-mehr", "", 844, "(async()=>{const b=[...document.querySelectorAll('.mob-tabs a, .mob-tabs button, nav button')].find(x=>/Mehr|More/.test(x.textContent));if(b)b.click();await new Promise(r=>setTimeout(r,800));return 1})()", 390),
]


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


def password(args):
    if os.environ.get("GW_PASS"):
        return os.environ["GW_PASS"]
    if args.pass_file:
        m = re.search(r"Passwort:\s*(\S+)", open(args.pass_file, encoding="utf-8").read())
        if m:
            return m.group(1)
    sys.exit("Passwort fehlt: Umgebung GW_PASS setzen oder --pass-file angeben.")


def login(base, user, pw):
    jar = http.cookiejar.CookieJar()
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
    req = urllib.request.Request(base + "/api/login", data=json.dumps({"username": user, "password": pw}).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "X-K9": "1"})
    op.open(req).read()
    return [(c.name, c.value) for c in jar]


class WS:
    """Sehr kleiner WebSocket-Client fuer das DevTools-Protokoll."""

    def __init__(self, url):
        m = re.match(r"ws://([^:/]+):(\d+)(/.*)", url)
        self.s = socket.create_connection((m.group(1), int(m.group(2))))
        key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall(("GET %s HTTP/1.1\r\nHost: %s:%s\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: %s\r\n"
                        "Sec-WebSocket-Version: 13\r\n\r\n" % (m.group(3), m.group(1), m.group(2), key)).encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.s.recv(4096)
        self.rest = buf.split(b"\r\n\r\n", 1)[1]
        self.id = 0
        self.events = []

    def _recv(self, n):
        while len(self.rest) < n:
            d = self.s.recv(1 << 20)
            if not d:
                raise EOFError
            self.rest += d
        out, self.rest = self.rest[:n], self.rest[n:]
        return out

    def recv(self):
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

    def send(self, method, **params):
        self.id += 1
        p = json.dumps({"id": self.id, "method": method, "params": params}).encode()
        mask = os.urandom(4)
        ln = len(p)
        hdr = bytes([0x81]) + (bytes([0x80 | ln]) if ln < 126 else bytes([0x80 | 126]) + struct.pack(">H", ln) if ln < 65536
                               else bytes([0x80 | 127]) + struct.pack(">Q", ln))
        self.s.sendall(hdr + mask + bytes(c ^ mask[i % 4] for i, c in enumerate(p)))
        while True:
            r = self.recv()
            if r.get("id") == self.id:
                if "error" in r:
                    raise RuntimeError(r["error"])
                return r.get("result", {})
            self.events.append(r)


def shoot_setup(ws, args, lang, out):
    """Bild des Einrichtungs-Assistenten: auf einem eigenen, frischen Portal (andere Adresse, keine Anmeldung)."""
    m = re.match(r"(https?://[^/#]+)", args.setup_url)
    ws.send("Emulation.setDeviceMetricsOverride", width=1440, height=900, deviceScaleFactor=1, mobile=False)
    ws.send("Page.navigate", url=m.group(1) + "/")
    time.sleep(1.2)
    ws.send("Runtime.evaluate", expression="localStorage.setItem('k9theme',%s);localStorage.setItem('gw-lang',%s);1" % (json.dumps(args.theme), json.dumps(lang)))
    ws.send("Page.navigate", url="about:blank")
    time.sleep(0.3)
    ws.send("Page.navigate", url=args.setup_url)
    time.sleep(3.0)
    shot = ws.send("Page.captureScreenshot", format=args.format, quality=82) if args.format == "webp" else ws.send("Page.captureScreenshot", format="png")
    path = os.path.join(out, "einrichtung." + args.format)
    with open(path, "wb") as f:
        f.write(base64.b64decode(shot["data"]))
    print("%-3s %-22s %6d Bytes" % (lang, "einrichtung", os.path.getsize(path)))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--url", required=True)
    ap.add_argument("--user", required=True)
    ap.add_argument("--pass-file")
    ap.add_argument("--project", default="main")
    ap.add_argument("--lang", default="de,en")
    ap.add_argument("--theme", default="dark", choices=("dark", "light"))
    ap.add_argument("--only", default="")
    ap.add_argument("--out", default=os.path.join(ROOT, "docs", "wiki", "bilder"))
    ap.add_argument("--port", type=int, default=9333)
    ap.add_argument("--format", default="webp", choices=("webp", "png"))
    ap.add_argument("--setup-url", default="", help="Einrichtungslink eines FRISCHEN Wegwerf-Portals fuer das Bild «einrichtung»")
    args = ap.parse_args()
    base = args.url.rstrip("/")
    cookies = login(base, args.user, password(args))
    only = {x for x in args.only.split(",") if x}
    prof = tempfile.mkdtemp(prefix="gw-shots-")
    try:  # belegter Port = noch laufender Browser: dann nicht versehentlich an diesen anhaengen
        socket.create_connection(("127.0.0.1", args.port), timeout=0.5).close()
        sys.exit("Port %d ist belegt (laeuft noch ein Browser?). Anderen --port waehlen." % args.port)
    except OSError:
        pass
    proc = subprocess.Popen([find_browser(), "--headless=new", "--remote-debugging-port=%d" % args.port, "--user-data-dir=" + prof,
                             "--no-first-run", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "about:blank"],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    bad = 0
    try:
        pg = []
        for _ in range(80):
            try:
                pg = [t for t in json.load(urllib.request.urlopen("http://127.0.0.1:%d/json" % args.port)) if t["type"] == "page"]
                if pg:
                    break
            except OSError:
                pass
            time.sleep(0.25)
        ws = WS(pg[0]["webSocketDebuggerUrl"])
        ws.send("Page.enable"); ws.send("Runtime.enable"); ws.send("Network.enable")
        # Ruhige Darstellung: keine Titel-Animation oder Uebergaenge auf den Bildern.
        ws.send("Emulation.setEmulatedMedia", features=[{"name": "prefers-reduced-motion", "value": "reduce"}])
        host = re.match(r"https?://([^:/]+)", base).group(1)
        for n, v in cookies:
            ws.send("Network.setCookie", name=n, value=v, domain=host, path="/")
        ws.send("Network.setCookie", name="gw_p", value=args.project, domain=host, path="/")
        for lang in [x for x in args.lang.split(",") if x]:
            out = os.path.join(args.out, lang)
            os.makedirs(out, exist_ok=True)
            ws.send("Emulation.setDeviceMetricsOverride", width=1440, height=900, deviceScaleFactor=1, mobile=False)
            ws.send("Page.navigate", url=base + "/")
            time.sleep(1.2)
            ws.send("Runtime.evaluate", expression="localStorage.setItem('k9theme',%s);localStorage.setItem('gw-lang',%s);localStorage.setItem('gw-project',%s);1" % (
                json.dumps(args.theme), json.dumps(lang), json.dumps(args.project)))
            if args.setup_url and (not only or "einrichtung" in only):
                shoot_setup(ws, args, lang, out)
            cur = args.project
            for spec in SHOTS:
                name, hsh, height, js = spec[:4]
                width = spec[4] if len(spec) > 4 else 1440
                if only and name not in only:
                    continue
                proj = spec[5] if len(spec) > 5 else args.project  # <gw-runde3:proj> Bild aus einem anderen Projekt
                if proj != cur:
                    ws.send("Network.setCookie", name="gw_p", value=proj, domain=host, path="/")
                    ws.send("Page.navigate", url=base + "/")
                    time.sleep(1.0)
                    ws.send("Runtime.evaluate", expression="localStorage.setItem('gw-project',%s);1" % json.dumps(proj))
                    cur = proj
                mobile = width < 768
                ws.send("Emulation.setDeviceMetricsOverride", width=width, height=height, deviceScaleFactor=1 if not mobile else 2, mobile=mobile)
                ws.send("Page.navigate", url="about:blank")
                time.sleep(0.3)
                ws.events.clear()
                ws.send("Page.navigate", url=base + "/#/" + hsh)
                time.sleep(3.0)
                if js:
                    ws.send("Runtime.evaluate", expression=js, awaitPromise=True)
                    time.sleep(0.8)
                ws.send("Runtime.evaluate", expression="if(!window.__gwKeep)window.scrollTo(0,0);document.querySelectorAll('.toast').forEach(x=>x.remove());1")
                errs = [e["params"]["exceptionDetails"].get("exception", {}).get("description", "")[:160] for e in ws.events
                        if e.get("method") == "Runtime.exceptionThrown"]
                shot = ws.send("Page.captureScreenshot", format=args.format, quality=82) if args.format == "webp" else ws.send("Page.captureScreenshot", format="png")
                path = os.path.join(out, name + "." + args.format)
                with open(path, "wb") as f:
                    f.write(base64.b64decode(shot["data"]))
                print("%-3s %-22s %6d Bytes %s" % (lang, name, os.path.getsize(path), ("JS-Fehler: %s" % errs) if errs else ""))
                bad += bool(errs)
    finally:
        try:  # Browser schliessen, auch seine Kindprozesse (Edge/Chrome starten mehrere)
            ws.send("Browser.close")
        except Exception:
            pass
        if os.name == "nt":
            subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"], capture_output=True)
        proc.terminate()
        try:
            proc.wait(5)
        except subprocess.TimeoutExpired:
            proc.kill()
        time.sleep(0.5)
        shutil.rmtree(prof, ignore_errors=True)
    print("Fertig. %d Bilder mit JS-Fehlern. Jetzt: python tools/wiki_build.py" % bad)


if __name__ == "__main__":
    main()
