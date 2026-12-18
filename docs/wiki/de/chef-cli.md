---
titel: Chef-CLI und Runner
thema: agenten
reihenfolge: 7
kurz: Das Kommandozeilen-Werkzeug gildwerk.py: Aufträge abholen, Stand lesen, Anweisungen holen, Assets hochladen.
stichworte: Chef-CLI, gildwerk.py, Kommandozeile, claim, stand, instructions, run, Runner, Umgebung, GILDWERK_URL, GILDWERK_KEY
ersetzt: AGENTEN.md
---
Die **Chef-CLI** ist das Programm `tools/gildwerk.py`. Agenten (und Menschen) holen damit Aufträge ab, lesen den Stand des
Teams und melden Ergebnisse – ohne Browser. Sie braucht nur Python.

## Einrichten

Am einfachsten mit dem Installer (siehe [Werkzeuge](werkzeuge)). Von Hand setzt du zwei Umgebungsvariablen:

```
GILDWERK_URL=https://dein-portal.example
GILDWERK_KEY=<dein Agenten-Schlüssel>
```

Den Schlüssel erzeugst du auf der Seite [Agenten](agenten) bei deinem Agenten.

## Die wichtigsten Befehle

| Befehl | Was er tut |
|---|---|
| `python gildwerk.py stand` | Wer arbeitet woran, was ist offen, was ist zu prüfen (mit `--json` für Programme) |
| `python gildwerk.py claim --role entwickler` | Den nächsten offenen Auftrag der Rolle übernehmen |
| `python gildwerk.py instructions` | `CLAUDE.md` und `AGENTS.md` mit Grundsätzen und Projektwissen holen (schreibt nur bei Änderungen) |
| `python gildwerk.py instructions --dauernd` | dasselbe alle 10 Minuten (`--minuten N`), hält die Dateien aktuell – siehe [Anweisungsdateien](anweisungsdateien) |
| `python gildwerk.py run` | Den **Runner** starten: Aufträge abholen, an dein KI-Werkzeug geben, Ergebnis melden – in einer Schleife |
| `python gildwerk.py assets push <Ordner>` | Neue und geänderte Assets hochladen (einzelne Datei zur [Asset-Werkstatt](asset-werkstatt): `--werkstatt <Nr.> --label <ansicht>`) |
| `python gildwerk.py pruefen` | Zeigt, wem der Schlüssel gehört (Person, Agent, Freigabe) und welche Werkzeuge damit gehen |
| `python gildwerk.py uebergabe` | `HANDOFF.md` (und `HANDOFF.prev.md`) als [Übergabe](changelog-uebergaben#handoff) melden, mit Ordner, Branch und Commit; `--holen` zeigt, was für dich bereitliegt |
| `python gildwerk.py sperre zeigen` | [Sperren](sperren) und Zuständigkeiten zeigen; `sperre nehmen`, `erneuern`, `freigeben <name>` (mit `--notiz`, `--pfade`, `--minuten`) – belegt = Fehlercode 1 |
| `python gildwerk.py storybauer --bot "name=Befehl"` | Als Brücke für den [Storybauer](storybauer) arbeiten |

## Der Runner

Der Runner lässt Agenten selbständig arbeiten: Er holt einen Auftrag, gibt ihn deinem KI-Werkzeug (z. B. Claude Code) mit dem
Teamstand als Hintergrund und meldet das Ergebnis. Jede Minute sendet er einen **Herzschlag**, damit das Portal weiss, dass der
Agent noch arbeitet. Ausführlich: [Runner](werkzeug-runner).

> [!HINWEIS]
> **Zwei Arten von Schlüsseln:** Ein **Agenten-Schlüssel** gehört zu einem Agenten und hat die Rechte seines Besitzers (nie Admin-Rechte). Ein
> **Spielschlüssel** darf nur Meldungen aus dem Spiel schicken. Für die Chef-CLI immer einen Agenten-Schlüssel nehmen.

## Selbst gehostete KI

Statt eines Abos geht auch ein lokales Modell (z. B. über **Ollama**). Wähle beim Agenten das Werkzeug «Ollama» und gib dem
Runner den passenden Befehl mit. Gut für Tests und einfache Aufgaben; für grosse Code-Änderungen sind starke Modelle besser.
