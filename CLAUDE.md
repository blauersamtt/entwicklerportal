# Gildwerk – Hinweise für KI-Agenten

Gildwerk ist ein selbst gehostetes Portal für kleine Spielprojekte (Bugs, Ideen, Story, Builds, KI-Agenten).
Sprache im Projekt: Deutsch mit Schweizer Rechtschreibung (immer «ss», nie das scharfe S); jede sichtbare Oberfläche zusätzlich Englisch.

## Aufbau

| Ort | Inhalt |
|---|---|
| `server.py` | Der ganze Server in einer Datei: nur Python-Standardbibliothek, SQLite, je Projekt eine eigene Datenbank. Schnittstelle unter `/api/…` (`match key: case …`), Rechte mit `need_admin`, `need_page` usw. |
| `static/app.js` | Die Oberfläche (eine IIFE, Elemente mit `h()`, jeder sichtbare Text mit `T('…')`). Seiten: `VIEWS`, Seitenleiste: `NAV`, `NAV_MORE`, `GW_AGENTS`, `GW_TABS`. |
| `static/lang-en.js` | Englische Texte: deutscher Text → Englisch. Neue Schlüssel nur ergänzen, keine doppelten. |
| `static/style.css` | Gestaltung; nur vorhandene CSS-Variablen verwenden (`--accent` usw.). |
| `tools/` | Chef-CLI `gildwerk.py` und Werkzeuge für die Rechner der Entwickler; `wiki_*.py` für das Wiki. |
| `docs/` | Anleitungen; `docs/wiki/` ist das öffentliche Hilfe-Wiki (DE und EN). |
| `integrations/` | Vorlagen für Unreal, Unity und Godot (Meldefunktion F8). |
| `installer/`, `standalone/` | Installer der Werkzeuge; Start-Skripte, Dockerfile, Compose, Unraid-Vorlage. |

## Prüfen

```
python -c "import ast; ast.parse(open('server.py', encoding='utf-8').read())"
node --check static/app.js
node -e "global.window={}; require('./static/lang-en.js')"
python tools/wiki_check.py
python tools/wiki_build.py
```

Zum Ausprobieren ein Portal mit eigenem Datenordner starten: `K9_DATA=<leerer Ordner> K9_PORT=8099 K9_URL=http://127.0.0.1:8099 python server.py`
(Einrichtungslink steht in `<Ordner>/ERSTER-ADMIN.txt`). Nie mit echten Daten testen.

## Regel: Wiki immer nachführen

**Jede Änderung am Portal (neu, entfernt, geändert) aktualisiert im selben Arbeitsgang die betroffenen Wiki-Artikel
DE+EN und Bilder; Wiki mit `tools/wiki_build.py` bauen.**

- Artikel: `docs/wiki/de/<name>.md` und `docs/wiki/en/<name>.md` (gleicher Dateiname). Aufbau und Sonderzeichen: Artikel `wiki-pflegen`.
- Neue Portal-Seite: Eintrag in `GW_WIKI_MAP` in `static/app.js` (Seite → Artikel), sonst meldet `tools/wiki_check.py` einen Fehler.
- Neue oder geänderte Ansicht: Bild in `tools/wiki_screens.py` (Liste `SHOTS`) ergänzen und neu machen – nur mit Demodaten (`tools/wiki_demo.py`), nie echte Namen, Schlüssel oder Tokens.
- Neue `VERSION`: zuoberst in `docs/wiki/de/neuigkeiten.md` und `docs/wiki/en/neuigkeiten.md` einen Abschnitt ergänzen, in einfachen Worten (sonst meldet `wiki_check.py` einen Fehler).
- `python tools/wiki_check.py` muss ohne Fehler durchlaufen.
- Das Wiki wird nur auf ausdrücklichen Auftrag hochgeladen (Inhalt von `dist/wiki/` in den Ordner der Wiki-Adresse).

## Sonst

- Keine Zugangsdaten, Schlüssel oder Tokens in Dateien, Commits oder Bildschirmfotos.
- Lizenz AGPL-3.0; Fusszeile «made with ♥ by zerokool.ch».
