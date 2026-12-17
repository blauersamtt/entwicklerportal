# Gildwerk – Agentic Game Development

**Ein Portal für kleine Spielprojekte, in dem Menschen und KI-Agenten zusammenarbeiten: Bugs, Ideen, Story, Builds, Testrunden
und ein Auftragsbrett für Agenten an einem Ort.** (Ursprünglich als Entwicklerportal für das Spiel Dominion entstanden.)
made with ♥ by zerokool.ch · Lizenz: AGPL 3.0 · 🇬🇧 [English README](README.en.md)

Das Portal ist entstanden, um ein Spiel zusammen mit Freunden zu entwickeln: Sie laden den neusten Build herunter, melden Fehler
mit Bild, schlagen Ideen vor und schreiben an der Geschichte mit. Der Projektleiter sieht auf einen Blick, was offen ist.
Du kannst es für dein eigenes Projekt aufsetzen, umbenennen, mit eigenem Logo versehen und nach Belieben umbauen.

- **Keine Abhängigkeiten:** ein einziges Python-Programm (`server.py`) plus der Ordner `static`. Nur Python-Standardbibliothek,
  kein Node, kein Build-Schritt, keine Datenbank-Installation (SQLite-Datei).
- **Läuft überall:** lokal auf Windows, Linux, macOS, als Docker-Container, auf Unraid.
- **Einrichtungsassistent:** Beim ersten Start führt er dich durch Admin-Konto, Name, Logo und Farbe.
- **Zweisprachig:** Deutsch und Englisch, umschaltbar mit einem Klick; die Vorgabe folgt der Browsersprache.
- **KI-Anschluss:** Claude, ChatGPT, Gemini und andere arbeiten über MCP oder die REST-Schnittstelle mit – siehe [docs/KI-ANBINDUNG.md](docs/KI-ANBINDUNG.md).

## Was es kann

| Bereich | Was drin ist |
|---|---|
| **Übersicht** | Was ist neu, was ist offen, Aktivität des Teams |
| **Bugs** | Melden mit Bildern und Protokollen, Schweregrad, Priorität, Zuständige, Status, «Ich auch», eigene Filter, Kanban, Duplikate zusammenführen |
| **Ideen** | Vorschlagen, abstimmen, diskutieren, einplanen oder ablehnen |
| **Story und Weltdossier** | Kapitel im Editor schreiben; Mitarbeiter schlagen Änderungen pro Absatz vor, ein Admin nimmt an oder lehnt ab; Fassungen |
| **Builds** | Pakete zum Herunterladen (die neusten drei bleiben), Notizen je Build, jede Meldung gehört zu einem Build |
| **Testplan** | Prüfliste und Umfrage je Build |
| **Aufgaben** | Offene Entscheide und Prüfpunkte für den Projektleiter zum Anklicken |
| **Changelog, Übergaben, Leistungsheft** | Texte, die das Team lesen soll, mit Fassungen |
| **Chat** | Kanäle fürs Team |
| **Team** | Konten nur per Einladung oder direkt angelegt, Rollen (Admin, Mitarbeiter), Seitenrechte, Passwort-Links |
| **Schnittstelle und KI** | Alles geht auch per HTTP-Schnittstelle (`api/…`, Beschreibung unter `api/openapi.json`) und per MCP (`api/mcp`), mit API-Schlüsseln für Skripte und KI-Assistenten |
| **Mitteilungen und Suche** | Glocke bei Statuswechseln und Kommentaren, Suche über alles |
| **Projekte** | Mehrere Spiele in einer Installation, Auswahl oben rechts; Konten gelten für alle Projekte |
| **Agenten und Rollen** | Chef-Generator, Rollen mit Anweisungen, Werkzeug je Agent (Claude Code, Codex, Gemini, Ollama …), CLAUDE.md und AGENTS.md auf Knopfdruck |
| **Auftragsbrett** | Aufträge für Agenten und Menschen; Agenten holen sie über MCP oder die Chef-CLI (`tools/gildwerk.py`), auf Wunsch mit Runner – siehe [docs/AGENTEN.md](docs/AGENTEN.md) |
| **Anbindung** | Meldefunktion fürs Spiel als fertiger Prompt und Beispielcode für Unreal, Unity und Godot ([integrations/](integrations/README.md)) |
| **Umfragen und Testberichte** | Abstimmungen im Team; Testberichte mit Bildern, auch von Agenten |

Einige Seiten («Cockpit», «Assets») und die Anbindung «Bug melden aus dem Spiel» werden über die Schnittstelle von
eigenen Werkzeugen gefüllt. In einer neuen Installation sind sie leer, bis du selbst Daten schickst – oder du baust sie um.

## Anpassen ohne Code

Als Admin auf der Seite **Team → Erscheinungsbild** (und schon im Einrichtungsassistenten):

- **Name des Portals** (Seitenkopf, Browser-Titel, Einladungen)
- **Untertitel**
- **Logo** (PNG, JPG oder WEBP, bis 1 MB; wird auch das Symbol im Browser-Tab)
- **Akzentfarbe**
- **Text auf der Anmeldeseite**
- Helles oder dunkles Design und die Sprache (Deutsch/English) wählt jede Person selbst.

Fest eingebaut und nicht einstellbar ist nur die Fusszeile «made with ♥ by zerokool.ch · AGPL 3.0 · Quellcode».

---

## Installation A: lokal (ohne Docker)

### Voraussetzung

Python **3.9 oder neuer**. Prüfen:

```
python --version
```

- **Windows:** von [python.org](https://www.python.org/downloads/) installieren und beim Installieren «Add python.exe to PATH» ankreuzen.
- **Linux:** meist schon da (`python3 --version`), sonst z. B. `sudo apt install python3`.
- **macOS:** von python.org oder `brew install python`.

### Schritt für Schritt

1. **Herunterladen:** oben auf «Code → Download ZIP» und entpacken, oder
   ```
   git clone https://github.com/blauersamtt/entwicklerportal.git
   cd entwicklerportal
   ```
2. **Adresse einstellen:** Datei `standalone/start.bat` (Windows) bzw. `standalone/start.sh` (Linux, macOS) in einem Texteditor öffnen.
   Wichtig ist `K9_URL`: die Adresse, unter der **deine Leute** das Portal im Browser öffnen. Daraus entstehen die Einladungslinks.
   - Nur du auf diesem Rechner: `http://localhost:8090` (Vorgabe) passt.
   - Andere im selben Netz: die Adresse deines Rechners, z. B. `http://192.168.1.20:8090`.
3. **Starten:**
   - Windows: `standalone\start.bat` doppelklicken.
   - Linux, macOS: `sh standalone/start.sh`
4. Im Fenster erscheint eine Zeile wie
   ```
   EINRICHTUNG: Noch kein Admin. Einrichtungscode: AbC…
   Einrichtungslink: http://localhost:8090/#/einladung/AbC…
   ```
   Den **Einrichtungslink** im Browser öffnen (oder `http://localhost:8090` öffnen und den Code eintippen).
   Derselbe Link steht in der Datei `standalone/data/ERSTER-ADMIN.txt`.
5. Der **Einrichtungsassistent** führt dich durch: Admin-Konto anlegen → Name, Logo, Farbe → fertig.
6. Unter **Team** deine Leute einladen.

Das Portal läuft, solange das Fenster offen ist. Beenden mit `Strg+C` oder Fenster schliessen.

### Andere im Netz zulassen

- In der Firewall des Rechners den Port (Vorgabe 8090) für eingehende Verbindungen freigeben.
- `K9_URL` auf die Adresse setzen, die die anderen eintippen (siehe Schritt 2), und neu starten.

### Dauerhaft laufen lassen (Linux, systemd)

`/etc/systemd/system/entwicklerportal.service`:

```
[Unit]
Description=Entwicklerportal
After=network.target

[Service]
User=portal
WorkingDirectory=/opt/entwicklerportal
Environment=K9_URL=http://192.168.1.20:8090
Environment=K9_DATA=/var/lib/entwicklerportal
ExecStart=/usr/bin/python3 /opt/entwicklerportal/server.py
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Dann `sudo systemctl enable --now entwicklerportal`. Den Einrichtungscode zeigt `journalctl -u entwicklerportal`.

---

## Installation B: Docker

### Voraussetzung

Docker mit Compose (Docker Desktop auf Windows/macOS, `docker` und `docker compose` auf Linux).

### Mit Docker Compose (empfohlen)

1. Repository holen:
   ```
   git clone https://github.com/blauersamtt/entwicklerportal.git
   cd entwicklerportal/standalone
   ```
2. In `docker-compose.yml` die Zeile `K9_URL` auf die Adresse setzen, unter der deine Leute das Portal erreichen
   (z. B. `http://192.168.1.20:8090`). Anderer Port: links in `"8090:8090"` ändern, z. B. `"9000:8090"`, und in `K9_URL` denselben Port nennen.
3. Bauen und starten:
   ```
   docker compose up -d --build
   ```
4. Einrichtungscode ansehen:
   ```
   docker compose logs portal
   ```
   Den Einrichtungslink im Browser öffnen und dem Assistenten folgen.

Die Daten (Datenbank `portal.db`, Bilder, Builds) liegen im Docker-Volume `portal-data`. Sichern:

```
docker run --rm -v standalone_portal-data:/data -v "$PWD":/backup alpine tar czf /backup/portal-daten.tar.gz -C /data .
```

Lieber ein gewöhnlicher Ordner? In `docker-compose.yml` steht die Variante mit `./data`; den Ordner vorher anlegen und dem Container-Benutzer geben (`mkdir -p data && sudo chown 99:100 data`), sonst kann das Portal nicht schreiben.

### Ohne Compose

Im Hauptordner des Repositorys:

```
docker build -f standalone/Dockerfile -t entwicklerportal:latest .
docker run -d --name entwicklerportal --restart unless-stopped \
  -p 8090:8090 \
  -e K9_URL=http://192.168.1.20:8090 \
  -v /pfad/zu/daten:/data \
  entwicklerportal:latest
docker logs entwicklerportal
```

Der Container läuft als Benutzer `99:100`. Der Datenordner auf dem Host muss für ihn beschreibbar sein
(`chown -R 99:100 /pfad/zu/daten`).

### Unraid

1. Repository auf den Server holen (Unraid-Terminal):
   ```
   cd /mnt/user/appdata
   git clone https://github.com/blauersamtt/entwicklerportal.git entwicklerportal-src
   cd entwicklerportal-src
   docker build -f standalone/Dockerfile -t entwicklerportal:latest .
   ```
   (Ohne `git`: das ZIP von GitHub nach `/mnt/user/appdata/entwicklerportal-src` entpacken.)
2. Vorlage kopieren:
   ```
   cp standalone/unraid-entwicklerportal.xml /boot/config/plugins/dockerMan/templates-user/
   ```
3. Im Unraid-Menü **Docker → Container hinzufügen**, unter «Vorlage» **Entwicklerportal** wählen.
4. Prüfen: **Web-Port** (8090), **Daten** (`/mnt/user/appdata/entwicklerportal`), **Adresse** (z. B. `http://tower:8090` oder die IP des Servers). **Anwenden**.
5. Beim Container auf das Symbol klicken → **Protokoll**: dort steht der Einrichtungslink. Öffnen und dem Assistenten folgen.

`99:100` ist auf Unraid `nobody:users`, die Rechte im appdata-Ordner passen damit von selbst.

### Aktualisieren

```
git pull
docker compose up -d --build        # bzw. docker build … und Container neu starten
```

Die Daten im Volume bleiben erhalten; neue Tabellen legt das Portal beim Start selbst an.

---

## KI-Assistenten anbinden

Das Portal bringt einen MCP-Anschluss (`<Adresse>/api/mcp`) und eine OpenAPI-Beschreibung (`<Adresse>/api/openapi.json`) mit.
Kurzfassung:

1. Unter **Team** ein Konto für die KI anlegen (Rolle Mitarbeiter empfohlen).
2. Unter **Agenten → Anbindung → Weitere KI-Zugänge** einen Schlüssel erzeugen.
3. Im KI-Programm eintragen, zum Beispiel Claude Code:
   ```
   claude mcp add --transport http portal https://DEIN-PORTAL/api/mcp --header "X-Api-Key: DEIN-SCHLÜSSEL"
   ```

Die ausführliche Anleitung für Claude (Code, Desktop, claude.ai), ChatGPT (eigener GPT, Connector), Gemini (CLI, API),
Cursor, VS Code und eigene Skripte steht in **[docs/KI-ANBINDUNG.md](docs/KI-ANBINDUNG.md)**.

<!-- gw-installer -->
**Werkzeuge auf deinem Rechner** (Runner für Agenten, Storybauer-Brücke, A.I Testspieler, Testrechner, Memory-Abgleich, KI-Verbrauch, Gesamtbild-Wache) richtest du mit dem Installer in `installer/` ein – Schritt für Schritt, auch ohne Programmierkenntnisse: **[docs/ANLEITUNG-WERKZEUGE.md](docs/ANLEITUNG-WERKZEUGE.md)**. Mehrere Entwickler installieren sie je auf ihrem Rechner, mit eigenem Agenten-Schlüssel und eigenem KI-Abo.

## Einstellungen (Umgebungsvariablen)

| Variable | Bedeutung | Vorgabe |
|---|---|---|
| `K9_URL` | Adresse, unter der die Leute das Portal erreichen, ohne Schrägstrich am Ende. Grundlage der Einladungslinks. | `http://localhost:8090` |
| `K9_PORT` | Port, auf dem das Programm lauscht | `8090` |
| `K9_DATA` | Datenordner (Datenbank, Bilder, Builds) | `data` neben `server.py`, im Container `/data` |
| `K9_NAME` | Name des Portals, solange im Portal keiner eingestellt ist | `Mein Projekt` in den Startskripten |
| `K9_BUILDS` | Eigener Ordner für die Build-Pakete | `<Daten>/builds` |
| `K9_SENDMAIL` | Pfad zu `sendmail` für Einladungen per Mail (freiwillig; ohne verschickst du die Links selbst) | `/usr/sbin/sendmail` |
| `K9_MAIL_FROM` | Absender der Mails | `noreply@<Host aus K9_URL>` |

## Betrieb

- **Sicherung:** den Datenordner kopieren, am sichersten bei gestopptem Portal.
- **Aus dem Internet erreichbar:** Das Portal spricht selbst nur HTTP. Setze einen Reverse-Proxy mit HTTPS davor
  (Caddy, Nginx Proxy Manager, Traefik oder ein Tunnel) und stelle `K9_URL` auf die öffentliche `https://`-Adresse.
  Ohne HTTPS gehören Anmeldungen nicht ins Internet.
- **Kein Admin mehr da / Passwort verloren:** Portal stoppen, starten – gibt es keinen aktiven Admin, erscheint wieder
  ein Einrichtungscode im Protokoll und in `ERSTER-ADMIN.txt`.
- **E-Mails** (Einladungen, Passwort-Links) verschickt das Portal derzeit auf Deutsch.

## Für dich umbauen

Der Code ist bewusst einfach gehalten, damit man ihn ändern kann:

| Datei | Inhalt |
|---|---|
| `server.py` | Alles Serverseitige: Tabellen (Abschnitt `SCHEMA`), Schnittstelle (Funktion `dispatch`, ein `case` je Endpunkt), Anmeldung, Dateien |
| `static/app.js` | Die ganze Oberfläche in reinem JavaScript: Navigation (`NAV`), eine Funktion je Seite (`…View`), Tabelle `VIEWS` |
| `static/style.css` | Aussehen; Farben als CSS-Variablen ganz oben (`:root`), helles Design unter `[data-theme="light"]` |
| `static/editor.js`, `widgets.js`, `dictate.js`, `theme.js` | Texteditor, Schaubilder, Diktieren, Design-Umschalter |
| `static/i18n.js`, `static/lang-en.js` | Sprachumschaltung und englische Texte |
| `tools/` | Hilfsskripte: neue Texte im Code für die Übersetzung markieren |
| `docs/` | Anleitung zur KI-Anbindung |
| `standalone/` | Startskripte, Dockerfile, Compose-Datei, Unraid-Vorlage |

Typische Umbauten:

- **Seite ausblenden:** Eintrag aus `NAV` in `app.js` nehmen.
- **Eigene Seite:** Funktion `meineView(main)` schreiben, in `VIEWS` und `NAV` eintragen; dazu ein `case` in `dispatch`.
- **Begriffe ändern** (z. B. «Story» → «Dokumentation»): Texte in `app.js` anpassen.
- **Weitere Sprache:** Deutsch ist die Quellsprache im Code; jeder sichtbare Text steht in `T('…')`. `static/lang-en.js` kopieren (z. B. als `lang-fr.js`), die Werte übersetzen, die Datei in `index.html` laden und in `static/i18n.js` unter `LANGS` eintragen. Fehlt eine Übersetzung, erscheint der deutsche Text.
- **Neue Texte:** Im Code einfach deutsch schreiben, dann `python tools/i18n_wrap.py static/app.js` laufen lassen (setzt `T('…')` um neue Texte) und die englische Fassung in `lang-en.js` ergänzen.

Nach einer Änderung genügt ein Neustart des Programms bzw. `docker compose up -d --build`.

## Lizenz

GNU Affero General Public License, Version 3 (`AGPL-3.0-only`), siehe `LICENSE` und `NOTICE.md`.

Kurz: benutzen, ändern und weitergeben ist erlaubt. Wer eine veränderte Fassung weitergibt oder anderen übers Netz
anbietet, stellt sie ebenfalls unter die AGPL 3.0 und bietet den Quelltext an – der Link «Quellcode» in der Fusszeile
erledigt das. Der Hinweis **«made with ♥ by zerokool.ch»** bleibt in jeder Fassung erhalten.
