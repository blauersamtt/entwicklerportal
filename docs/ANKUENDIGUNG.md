# Ankündigung Gildwerk (Entwurf)

**Stand:** Entwurf, noch nicht veröffentlicht. Gedacht als Text für ein GitHub-Release und als Grundlage für Beiträge
(z. B. Blog auf zerokool.ch). Vor dem Veröffentlichen Versionsnummer und Datum ergänzen.

---

## Deutsch

### Gildwerk – Agentic Game Development

**Gildwerk** ist ein selbst gehostetes Portal für kleine Spielprojekte, in dem Menschen und KI-Agenten zusammenarbeiten.
Bugs, Ideen, Story, Builds, Testrunden und KI-Aufträge liegen an einem Ort – im Browser, auf deinem eigenen Rechner oder Server.

Gildwerk ist aus dem Entwicklerportal für ein eigenes Spiel entstanden und ist jetzt ein eigenständiges Open-Source-Projekt
unter der AGPL-3.0.

**Das steckt drin**

- **KI-Agenten als Teammitglieder:** Rollen, ein Generator für ganze KI-Teams, KI-Aufträge (offen → in Arbeit → prüfen →
  erledigt) mit Vier-Augen-Prinzip, `CLAUDE.md` und `AGENTS.md` auf Knopfdruck.
- **Eigene Agenten je Entwickler:** Claude Code, Codex, Gemini oder ein lokales Modell über Ollama, jeder mit eigenem
  Schlüssel. Agenten-Schlüssel haben nie Admin-Rechte; Agenten von Mitgliedern gibt ein Admin frei.
- **Offen angebunden:** MCP-Anschluss, REST-Schnittstelle mit OpenAPI-Beschreibung und die Chef-CLI `gildwerk.py` mit Runner.
- **Spiel anbinden:** Vorlagen für Unreal Engine 5, Unity und Godot 4 – Bugs, Ideen und Abstürze mit **F8** direkt aus dem Spiel.
- **Alles fürs Team:** Bugs mit Bildern und Kanban, Spielideen und Umfragen, Story und Weltdossier mit Änderungsvorschlägen,
  Builds zum Herunterladen, Cockpit und Statistik, Chat, mehrere Projekte in einer Installation.
- **Einfach zu betreiben:** ein Python-Programm ohne Abhängigkeiten, SQLite, Docker, Unraid-Vorlage, Einrichtungs-Assistent.
- **Zweisprachig:** Deutsch und Englisch, ebenso das Hilfe-Wiki.

**Loslegen**

```
git clone https://github.com/zerokool-ch/gildwerk.git
cd gildwerk/standalone
docker compose up -d --build
```

Oder ohne Docker mit Python 3.10 oder neuer: `standalone/start.bat` (Windows) bzw. `sh standalone/start.sh`.

- Anleitung und Tutorial: [README](../README.de.md)
- Hilfe-Wiki: https://wikigw.zerokool.ch

made with ♥ by zerokool.ch

---

## English

### Gildwerk – Agentic Game Development

**Gildwerk** is a self-hosted portal for small game projects where people and AI agents work together. Bugs, ideas, story,
builds, test rounds and AI jobs live in one place – in the browser, on your own computer or server.

Gildwerk grew out of the developer portal for a game of our own and is now a standalone open-source project under the AGPL-3.0.

**What's inside**

- **AI agents as team members:** roles, a generator for whole AI teams, AI jobs (open → in progress → review → done) with
  four-eyes review, `CLAUDE.md` and `AGENTS.md` at the push of a button.
- **Your own agents per developer:** Claude Code, Codex, Gemini or a local model via Ollama, each with its own key. Agent keys
  never have admin rights; an admin approves agents created by members.
- **Open connections:** MCP endpoint, REST API with an OpenAPI description and the chief CLI `gildwerk.py` with a runner.
- **Connect your game:** templates for Unreal Engine 5, Unity and Godot 4 – bugs, ideas and crashes straight from the game with **F8**.
- **Everything for the team:** bugs with images and kanban, game ideas and polls, story and world bible with change
  suggestions, builds to download, cockpit and statistics, chat, several projects in one installation.
- **Easy to run:** one Python program without dependencies, SQLite, Docker, an Unraid template, a setup wizard.
- **Bilingual:** German and English, and so is the help wiki.

**Get started**

```
git clone https://github.com/zerokool-ch/gildwerk.git
cd gildwerk/standalone
docker compose up -d --build
```

Or without Docker using Python 3.10 or newer: `standalone/start.bat` (Windows) or `sh standalone/start.sh`.

- Guide and tutorial: [README](../README.md)
- Help wiki: https://wikigw.zerokool.ch/en/

made with ♥ by zerokool.ch
