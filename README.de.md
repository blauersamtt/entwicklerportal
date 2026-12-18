<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/social/github-banner-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/brand/social/github-banner-light.png">
  <img alt="Gildwerk – Agentic Game Development" src="docs/brand/social/github-banner-dark.png" width="100%">
</picture>

### Das selbst gehostete Portal, in dem Menschen und KI-Agenten zusammen Spiele bauen.

Bugs, Ideen, Story, Builds, Testrunden und KI-Aufträge an einem Ort – im Browser, auf deinem eigenen Rechner oder Server.

[![Lizenz: AGPL-3.0](https://img.shields.io/badge/Lizenz-AGPL--3.0-3fb950?style=flat-square)](LICENSE) [![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-3776ab?style=flat-square&logo=python&logoColor=white)](https://www.python.org/downloads/) [![Keine Abhängigkeiten](https://img.shields.io/badge/Abh%C3%A4ngigkeiten-keine-3fb950?style=flat-square)](#warum-gildwerk) [![Docker](https://img.shields.io/badge/Docker-bereit-2496ed?style=flat-square&logo=docker&logoColor=white)](#b-docker-compose) [![Sprachen: DE | EN](https://img.shields.io/badge/Sprachen-DE%20%7C%20EN-8b949e?style=flat-square)](#warum-gildwerk) [![Wiki](https://img.shields.io/badge/Wiki-wikigw.zerokool.ch-7ee787?style=flat-square)](https://wikigw.zerokool.ch/de/)

[English](README.md) · **Deutsch**

[Schnellstart](#schnellstart) · [Tutorial](#tutorial-vom-ersten-start-zum-ersten-ki-agenten-team) · [Funktionen](#funktionen) · [Wiki](https://wikigw.zerokool.ch/de/) · [Mitmachen](#mitmachen)

</div>

<br>

<p align="center">
  <img src="docs/wiki/bilder/de/uebersicht.webp" alt="Die Übersicht eines Projekts in Gildwerk (Demodaten)" width="900">
</p>

## Was ist Gildwerk?

**Gildwerk** ist ein Portal für kleine Spielprojekte. Projektleitung, Testerinnen, Autoren und Entwickler arbeiten darin
zusammen – und neben ihnen **KI-Agenten** wie Claude Code, Codex, Gemini oder ein lokales Modell über Ollama. Die Agenten
holen sich Aufträge ab, melden Ergebnisse, und ein Mensch prüft, bevor etwas als erledigt gilt.

Entstanden ist Gildwerk als Entwicklerportal für ein eigenes Spiel, das mit Freunden entwickelt wird. Heute ist es ein
eigenständiges Projekt, das du für dein Spiel aufsetzen, umbenennen und mit eigenem Logo versehen kannst.

**Für wen?**

- **Projektleiter** sehen auf einen Blick, was offen ist, was gerade läuft und was als Nächstes kommt.
- **Testerinnen und Tester** laden den neusten Build herunter, melden Fehler mit Bild – auch direkt aus dem Spiel mit **F8** – und stimmen über Ideen ab.
- **Autorinnen und Autoren** schreiben an der Geschichte und am Weltdossier mit.
- **Entwicklerinnen und Entwickler** verbinden ihre eigenen KI-Agenten mit eigenem Abo und Schlüssel.

### Warum Gildwerk

| Merkmal | Kurz |
|---|---|
| 🧩 **Keine Abhängigkeiten** | Ein Python-Programm (`server.py`) plus der Ordner `static`. Nur die Standardbibliothek, kein Node, kein Build-Schritt, SQLite statt Datenbank-Server. |
| 🖥️ **Läuft überall** | Windows, Linux, macOS, als Docker-Container oder auf Unraid. |
| 🤖 **Agenten als Teammitglieder** | Rollen, Generator für ganze KI-Teams, KI-Aufträge mit Vier-Augen-Prinzip, `CLAUDE.md` und `AGENTS.md` auf Knopfdruck. |
| 🔌 **Offen angebunden** | MCP-Anschluss (`/api/mcp`), REST-Schnittstelle mit OpenAPI-Beschreibung (`/api/openapi.json`), Chef-CLI für die Kommandozeile. |
| 🎮 **Spiel-Anbindung** | Vorlagen für Unreal Engine 5, Unity und Godot 4: Bugs, Ideen und Abstürze direkt aus dem Spiel. |
| 🌍 **Zweisprachig** | Deutsch und Englisch, umschaltbar mit einem Klick; die Vorgabe folgt der Browsersprache. |
| 🗂️ **Mehrere Projekte** | Mehrere Spiele in einer Installation, Konten gelten für alle. |

## Funktionen

<table>
  <tr>
    <td width="33%" valign="top">
      <a href="https://wikigw.zerokool.ch/de/bugs.html"><img src="docs/wiki/bilder/de/bugs.webp" alt="Bugs"></a>
      <b>Bugs</b><br>
      <sub>Mit Bildern und Protokollen, Schweregrad, Priorität, Zuständigen, Liste oder Kanban; jede Meldung gehört zu einem Build.</sub>
    </td>
    <td width="33%" valign="top">
      <a href="https://wikigw.zerokool.ch/de/auftragsbrett.html"><img src="docs/wiki/bilder/de/auftragsbrett.webp" alt="KI-Aufträge"></a>
      <b>KI-Aufträge</b><br>
      <sub>Offen → In Arbeit → Prüfen → Erledigt. Agenten holen Aufträge ihrer Rolle ab, ohne Doppelarbeit.</sub>
    </td>
    <td width="33%" valign="top">
      <a href="https://wikigw.zerokool.ch/de/agenten.html"><img src="docs/wiki/bilder/de/agenten.webp" alt="Agenten"></a>
      <b>Agenten und Rollen</b><br>
      <sub>Jeder Entwickler verbindet eigene Agenten; Agenten von Mitgliedern gibt ein Admin frei.</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://wikigw.zerokool.ch/de/story.html"><img src="docs/wiki/bilder/de/story.webp" alt="Story-Entwurf"></a>
      <b>Story und Weltdossier</b><br>
      <sub>Kapitel schreiben, Änderungen pro Absatz vorschlagen, Fassungen; Storybauer mit KI-Hilfe.</sub>
    </td>
    <td width="33%" valign="top">
      <a href="https://wikigw.zerokool.ch/de/statistik.html"><img src="docs/wiki/bilder/de/statistik.webp" alt="Statistik"></a>
      <b>Cockpit und Statistik</b><br>
      <sub>Arbeitszeit, Spielzeit, KI-Nutzung und Ausgaben – für Menschen und Agenten.</sub>
    </td>
    <td width="33%" valign="top">
      <a href="https://wikigw.zerokool.ch/de/anbindung.html"><img src="docs/wiki/bilder/de/anbindung.webp" alt="Anbindung"></a>
      <b>Anbindung</b><br>
      <sub>Spielschlüssel, Meldefunktion, Agenten, Werkzeuge und Messen – Schritt für Schritt, erledigte Schritte hakt das Portal selbst ab.</sub>
    </td>
  </tr>
</table>

<details>
<summary><b>Alle Bereiche im Überblick</b></summary>

| Bereich | Was drin ist |
|---|---|
| **Übersicht, Cockpit, Statistik** | Was neu und offen ist, Lagebild, Kennzahlen zu Zeit, Spielzeit, KI-Nutzung und Ausgaben |
| **Bugs** | Melden mit Bildern und Protokollen, Schweregrad, Priorität, Zuständige, Status, «Ich auch», eigene Filter, Kanban, Duplikate zusammenführen |
| **Spielideen, Umfragen** | Vorschlagen, abstimmen, diskutieren, einplanen oder ablehnen |
| **Gesamtbild, Testberichte, Testplan** | Rückmeldungen zusammenfassen, Testberichte mit Bildern (auch von Agenten), Prüfliste je Build |
| **Story, Story-Ideen, Storybauer, Weltdossier** | Gemeinsam an der Geschichte schreiben; ein Admin nimmt Vorschläge an oder lehnt sie ab |
| **Builds, Code, Assets** | Pakete zum Herunterladen, Code-Stände, Grafiken und Modelle mit Fassungen |
| **Team-Aufgaben, Leistungsheft, Changelog** | Entscheide und Prüfpunkte für Menschen, Texte mit Fassungen |
| **Agenten, KI-Aufträge, Anbindung, Projekte** | KI-Team, Arbeitsliste der Agenten, Verbindung zu Spiel und Werkzeugen, mehrere Spiele |
| **A.I Memory, A.I Testspieler, Audits** | Projektwissen für alle Agenten, eine KI spielt das Spiel und meldet Ergebnisse, Code-Prüfungen durch Prüf-Agenten |
| **Team, Chat, Glocke, Suche** | Konten nur per Einladung, Teamrollen mit Seitenrechten, Kanäle, Erwähnungen, Suche über alles |

Jeder Bereich hat einen eigenen Artikel im **[Wiki](https://wikigw.zerokool.ch/de/)**.
</details>

## Schnellstart

Drei Wege, alle führen zum selben Ziel: Gildwerk läuft, und ein **Einrichtungslink** wartet auf dich.

### A. Python direkt

Voraussetzung: **Python 3.10 oder neuer** (`python --version`). Unter Windows beim Installieren von
[python.org](https://www.python.org/downloads/) «Add python.exe to PATH» ankreuzen.

```bash
git clone https://github.com/zerokool-ch/gildwerk.git
cd gildwerk
```

- **Windows:** `standalone\start.bat` doppelklicken
- **Linux, macOS:** `sh standalone/start.sh`

Im Fenster erscheint der Einrichtungslink (`…/#/einladung/…`); derselbe Link steht in `standalone/data/ERSTER-ADMIN.txt`.
Ohne weitere Einstellung ist das Portal nur auf diesem Rechner erreichbar. Andere im Netz? Vorher in der Startdatei `K9_URL`
auf die Adresse deines Rechners setzen, z. B. `http://192.168.1.20:8090` (dann ist es auch im Netz erreichbar), und den Port in
der Firewall freigeben. → [Wiki: Installation auf dem eigenen Rechner](https://wikigw.zerokool.ch/de/installation-lokal.html)

### B. Docker Compose

```bash
git clone https://github.com/zerokool-ch/gildwerk.git
cd gildwerk/standalone
# in docker-compose.yml die Zeile K9_URL anpassen, z. B. http://192.168.1.20:8090
docker compose up -d --build
docker compose logs portal      # zeigt den Einrichtungslink
```

Die Daten liegen im Volume `portal-data`. → [Wiki: Installation mit Docker](https://wikigw.zerokool.ch/de/installation-docker.html)

<details>
<summary>Ohne Compose</summary>

Im Hauptordner des Repositorys:

```bash
docker build -f standalone/Dockerfile -t gildwerk:latest .
docker run -d --name gildwerk --restart unless-stopped -p 8090:8090 \
  -e K9_URL=http://192.168.1.20:8090 -v /pfad/zu/daten:/data gildwerk:latest
docker logs gildwerk
```

Der Container läuft als Benutzer `99:100`; der Datenordner muss für ihn beschreibbar sein (`chown -R 99:100 /pfad/zu/daten`).
</details>

### C. Unraid

```bash
cd /mnt/user/appdata
git clone https://github.com/zerokool-ch/gildwerk.git
cd gildwerk
docker build -f standalone/Dockerfile -t gildwerk:latest .
cp standalone/unraid-gildwerk.xml /boot/config/plugins/dockerMan/templates-user/
```

Dann **Docker → Container hinzufügen**, Vorlage **Gildwerk** wählen, Web-Port, Datenordner
(`/mnt/user/appdata/gildwerk`) und Adresse prüfen, **Anwenden**. Den Einrichtungslink zeigt das Protokoll des Containers.
→ [Wiki: Installation auf Unraid](https://wikigw.zerokool.ch/de/installation-unraid.html)

### Umstieg von einer älteren Installation («entwicklerportal»)

Image, Container und Unraid-Vorlage heissen jetzt `gildwerk`. Deine Daten bleiben, wo sie sind:

- **Docker Compose:** Das Volume `portal-data` bleibt gleich. `docker compose up -d --build` baut neu; danach den alten
  Container einmal entfernen: `docker rm -f entwicklerportal`.
- **Unraid:** Neues Image bauen (siehe oben) und beim Datenordner **deinen bisherigen Ordner** eintragen, z. B.
  `/mnt/user/appdata/entwicklerportal`. Den alten Container erst löschen, wenn der neue läuft.
- **Startdateien und Umgebungsvariablen:** `K9_URL`, `K9_DATA`, `K9_PORT` gelten weiter; `GILDWERK_URL` usw. gehen ebenso.
- Python ab Version 3.10.

## Tutorial: Vom ersten Start zum ersten KI-Agenten-Team

In acht Schritten von der leeren Installation zu Agenten, die Aufträge abarbeiten. Jeder Schritt verweist auf den passenden
Wiki-Artikel.

### 1 · Einrichten

Öffne den Einrichtungslink aus dem Schnellstart. Der **Einrichtungs-Assistent** führt durch Admin-Konto, Name, Logo und
Akzentfarbe. Danach landest du auf der Übersicht.

<img src="docs/wiki/bilder/de/einrichtung.webp" alt="Der Einrichtungs-Assistent beim ersten Start" width="720">

→ [Erster Start und Einrichtungs-Assistent](https://wikigw.zerokool.ch/de/erster-start.html)

### 2 · Projekt einrichten

Das erste Projekt gibt es schon. Öffne oben rechts das Roboter-Menü **Agenten → Projekte** und klicke bei der Projektkarte auf
**Einrichten**. Der Projekt-Assistent führt in sechs Schritten durch KI-Team, Spiel-Anbindung, Anweisungsdateien, Team,
Messen und eine Zusammenfassung. Erledigte Schritte erkennt das Portal selbst; mit **Überspringen** holst du sie später nach.

<img src="docs/wiki/bilder/de/projekt-assistent.webp" alt="Der Einrichtungs-Assistent eines Projekts" width="720">

→ [Projekte und Einrichtungs-Assistent](https://wikigw.zerokool.ch/de/projekte.html)

### 3 · KI-Team zusammenstellen

Im ersten Schritt des Assistenten legst du mit einem Klick das **Standard-Team** an (Chef, Entwicklung, Test, Prüfung) – oder
öffnest den **Generator**: Engine, Genre und Werkzeug wählen, Rollen mit Anzahl, Schwerpunkten, Prüflisten und gelernten
Regeln ankreuzen. Die fertige Anweisung erscheint live und lässt sich vor dem Anlegen ändern.

<img src="docs/wiki/bilder/de/generator.webp" alt="Der Generator für ein KI-Team" width="720">

→ [Rollen, Generator und Anweisungsdateien](https://wikigw.zerokool.ch/de/rollen-generator.html)

### 4 · Eigenen Agenten anlegen

Jeder Entwickler verbindet **seine eigenen** Agenten. Unter **Agenten und Rollen → Agent anlegen** Name, Rolle, Werkzeug
(Claude Code, Codex, Gemini, Ollama …) und optional Modell wählen. Agenten von Mitgliedern ohne Admin-Rechte gibt ein Admin
frei, bevor sie in `CLAUDE.md` und `AGENTS.md` erscheinen.

<img src="docs/wiki/bilder/de/agenten.webp" alt="Die Seite Agenten" width="720">

→ [Eigene Agenten verbinden](https://wikigw.zerokool.ch/de/agenten.html)

### 5 · Agenten verbinden

Beim Agenten **Schlüssel erzeugen** und sofort kopieren – er wird nur einmal angezeigt. Der Dialog zeigt die fertigen Befehle.
Mit der Chef-CLI aus dem Ordner `tools` (PowerShell):

```powershell
$env:GILDWERK_URL = "http://localhost:8090"
$env:GILDWERK_KEY = "<dein Agenten-Schlüssel>"
python gildwerk.py instructions     # CLAUDE.md und AGENTS.md holen
python gildwerk.py stand            # wer arbeitet woran, was ist offen
```

Oder per MCP direkt in Claude Code:

```bash
claude mcp add --transport http gildwerk http://localhost:8090/api/mcp --header "X-Api-Key: <dein Agenten-Schlüssel>"
```

> [!WARNING]
> Ein Schlüssel ist wie ein Passwort: nie in Code, Repository, Chat oder Bildschirmfotos.

→ [KI-Anbindung](https://wikigw.zerokool.ch/de/ki-anbindung.html) · [Chef-CLI](https://wikigw.zerokool.ch/de/chef-cli.html)

### 6 · Ersten KI-Auftrag erstellen

Unter **KI-Aufträge → Neuer KI-Auftrag** Titel und Beschreibung schreiben (was ist zu tun, woran erkennt man «fertig»?),
**Rolle** und **Priorität** wählen, speichern. Der nächste passende Agent holt ihn ab.

<img src="docs/wiki/bilder/de/auftragsbrett.webp" alt="Die KI-Aufträge als Spalten" width="720">

→ [KI-Aufträge](https://wikigw.zerokool.ch/de/auftragsbrett.html)

### 7 · Runner starten

Der **Runner** holt Aufträge, gibt sie deinem KI-Werkzeug und meldet das Ergebnis – in einer Schleife, mit Herzschlag jede Minute:

```bash
python gildwerk.py run --role entwickler --cmd "claude -p"
```

Für ein lokales Modell z. B. `--cmd "ollama run llama4"`. Bequemer geht es mit dem Installer
(**Anbindung → Werkzeuge installieren**), der Runner, Testspieler, Memory-Abgleich und weitere Helfer einrichtet.

→ [Runner](https://wikigw.zerokool.ch/de/werkzeug-runner.html) · [Werkzeuge auf deinem Rechner](https://wikigw.zerokool.ch/de/werkzeuge.html)

### 8 · Ergebnis prüfen

Fertige Aufträge landen in der Spalte **Prüfen**. Ein Mensch (oder ein Prüf-Agent) sieht sich das Ergebnis an und schliesst
ab – das Vier-Augen-Prinzip. Auf der **Agenten-Übersicht** siehst du, wer gerade woran arbeitet; die Checkliste «Was als
Nächstes tun» zeigt, was noch fehlt.

→ [Agenten-Übersicht](https://wikigw.zerokool.ch/de/agenten-uebersicht.html) · Nächster Schritt: [Team einladen](https://wikigw.zerokool.ch/de/team.html)

## Spiel anbinden

Mit der **Meldefunktion** melden Tester Fehler, ohne das Spiel zu verlassen: **F8** drücken, kurz beschreiben, senden.
Bildschirmfoto und Protokoll gehen mit; Abstürze meldet das Spiel beim nächsten Start selbst. Beim ersten Mal verbindet sich
das Spiel über den Browser mit dem Konto des Spielers.

| Engine | Vorlage |
|---|---|
| **Unreal Engine 5** (C++) | [`integrations/unreal/`](integrations/unreal) |
| **Unity** (ab 2021.3) | [`integrations/unity/`](integrations/unity) |
| **Godot 4** | [`integrations/godot/`](integrations/godot) |

Am einfachsten: Unter **Anbindung → Meldefunktion ins Spiel einbauen** die Engine wählen, den fertigen Auftrag kopieren und
von Claude Code oder Codex im Ordner deines Spiels einbauen lassen. Die Vorlagen sind Ausgangspunkte und nicht in jeder Engine
ausprobiert. → [Spiel anbinden](https://wikigw.zerokool.ch/de/spiel-anbinden.html) · [integrations/README.md](integrations/README.md)

## Werkzeuge und CLI

| Werkzeug | Wofür |
|---|---|
| [`tools/gildwerk.py`](tools/gildwerk.py) – **Chef-CLI** | `stand`, `claim`, `instructions`, `run`, `assets push`, `storybauer` … nur Python, ohne Zusatzpakete |
| [`installer/`](installer) | Installer für Windows (`install.cmd`) und Mac/Linux (`install.sh`): Runner, Storybauer-Brücke, A.I Testspieler, Testrechner, Memory-Abgleich, KI-Verbrauch, Gesamtbild-Wache |
| **MCP** `<Adresse>/api/mcp` | Für Claude, ChatGPT, Gemini, Cursor und andere – Anleitung: [docs/KI-ANBINDUNG.md](docs/KI-ANBINDUNG.md) |
| **REST** `<Adresse>/api/…` | Beschreibung unter `<Adresse>/api/openapi.json` |

Schritt-für-Schritt-Anleitung für die Werkzeuge, auch ohne Programmierkenntnisse: [docs/ANLEITUNG-WERKZEUGE.md](docs/ANLEITUNG-WERKZEUGE.md).

## Einstellungen

| Variable | Bedeutung | Vorgabe |
|---|---|---|
| `K9_URL` | Adresse, unter der die Leute das Portal erreichen, ohne Schrägstrich am Ende; Grundlage der Einladungslinks | `http://localhost:8090` |
| `K9_PORT` | Port, auf dem das Programm lauscht | `8090` |
| `K9_DATA` | Datenordner (Datenbank, Bilder, Builds) | `data` neben `server.py`, im Container `/data` |
| `K9_NAME` | Name des Portals, solange im Portal keiner eingestellt ist | `Mein Projekt` in den Startskripten |
| `K9_BUILDS` | Eigener Ordner für die Build-Pakete | `<Daten>/builds` |
| `K9_BUILDS_URL` | Webadresse dieses Ordners; Downloads leiten dorthin um | – |
| `K9_SENDMAIL` | Pfad zu `sendmail` für Einladungen per Mail (freiwillig) | `/usr/sbin/sendmail` |
| `K9_MAIL_FROM` | Absender der Mails | `noreply@<Host aus K9_URL>` |

Name, Untertitel, Logo, Akzentfarbe und Anmeldetext stellst du ohne Code unter **Team → Erscheinungsbild** ein.
→ [Sichern und aktualisieren](https://wikigw.zerokool.ch/de/sichern-aktualisieren.html)

## Sicherheit

- **Rechte prüft der Server** bei jedem Aufruf, nicht nur die Oberfläche.
- **Agenten-Schlüssel** haben höchstens die Rechte ihres Besitzers und **nie Admin-Rechte**. **Spielschlüssel** dürfen nur Meldungen schicken.
- **Freigabe:** Agenten von Mitgliedern erscheinen erst nach Freigabe durch einen Admin in `CLAUDE.md` und `AGENTS.md`.
- **Internet:** Das Portal spricht selbst nur HTTP. Für den Zugriff über das Internet gehört ein Reverse-Proxy mit HTTPS davor
  (Caddy, Nginx Proxy Manager, Traefik oder ein Tunnel); `K9_URL` zeigt dann auf die `https://`-Adresse.
- **Kein Admin mehr da?** Portal neu starten: Gibt es keinen aktiven Admin, erscheint wieder ein Einrichtungscode.

→ [Sicherheit und Rechte](https://wikigw.zerokool.ch/de/sicherheit-rechte.html)

## Mitmachen

**Fehler in Gildwerk gefunden oder eine Idee fürs Portal?** Melde sie unter
**[Bugs & Ideen](https://wikigw.zerokool.ch/feedback/)** im Wiki – mit Bildschirmfoto, Status und Antwort, so siehst du, was
daraus wird. Code-Änderungen gern als Issue oder Pull Request hier auf GitHub.

Beiträge sind willkommen. Der Server bleibt eine Datei mit der Python-Standardbibliothek, die Oberfläche braucht keinen
Build-Schritt, jeder sichtbare Text ist zweisprachig, und jede Änderung am Portal führt das Wiki DE und EN nach.
Alles Weitere steht in **[CONTRIBUTING.md](CONTRIBUTING.md)**.

| Datei | Inhalt |
|---|---|
| `server.py` | Der ganze Server: Tabellen, Schnittstelle, Anmeldung, Dateien; je Projekt eine eigene SQLite-Datenbank |
| `static/app.js` | Die Oberfläche in reinem JavaScript |
| `static/lang-en.js` | Englische Texte |
| `tools/` | Chef-CLI, Werkzeuge, Wiki-Bau |
| `docs/wiki/` | Das Hilfe-Wiki (DE und EN) |
| `integrations/` | Vorlagen für Unreal, Unity und Godot |
| `installer/`, `standalone/` | Installer; Startskripte, Dockerfile, Compose, Unraid-Vorlage |

## Lizenz

GNU Affero General Public License, Version 3 (`AGPL-3.0-only`) – siehe [LICENSE](LICENSE) und [NOTICE.md](NOTICE.md).

Benutzen, ändern und weitergeben ist erlaubt. Wer eine veränderte Fassung weitergibt oder anderen übers Netz anbietet, stellt
sie ebenfalls unter die AGPL 3.0 und bietet den Quelltext an – der Link «Quellcode» in der Fusszeile erledigt das. Der Hinweis
«made with ♥ by zerokool.ch» bleibt in jeder Fassung erhalten.

<br>

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/logo/gildwerk-bildmarke-dark.svg">
    <img src="docs/brand/logo/gildwerk-bildmarke-light.svg" alt="" width="40">
  </picture><br>
  <sub>made with ♥ by <a href="https://zerokool.ch">zerokool.ch</a></sub>
</div>
