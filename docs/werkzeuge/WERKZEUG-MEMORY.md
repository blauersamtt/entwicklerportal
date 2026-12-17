# Werkzeug: Memory-Abgleich

**Wofür:** Agenten merken sich Dinge in Dateien: CLAUDE.md und AGENTS.md im Repo, das Gedächtnis von Claude Code
(`~/.claude/projects/<Repo>/memory`) und weitere Ordner. Der Abgleich hält diese Dateien mit der Seite **A.I Memory** im
Portal gleich – in beide Richtungen. So wissen alle Agenten im Team dasselbe, und Menschen können das Gedächtnis im Portal
lesen und korrigieren.

**Wer braucht es:** jeder Entwickler mit Agenten. Es braucht einen Agenten-Schlüssel eines Kontos mit der Seite **Memory** (kein Admin nötig).

## Wie abgeglichen wird

- Nur auf dem Rechner geändert: geht ins Portal.
- Nur im Portal geändert: wird auf dem Rechner geschrieben; die alte Datei kommt vorher nach `~/.gildwerk/memory-sicherung/`.
- Auf beiden Seiten geändert: der Rechner gewinnt, das Portal hebt seine Fassung auf.
- Im Portal neu angelegte Dateien entstehen auf dem Rechner.

## Einrichten

Im Installer bei «Memory-Abgleich einrichten?» `j` und den **Ordner deines Spiel-Repos** angeben.

## Starten

Automatisch beim Anmelden (gleicht jede Minute ab) oder `start-memory`. Nur anzeigen, welche Dateien dazugehören:
`python ~/.gildwerk/werkzeuge/gildwerk_memory.py --repo <Ordner> --zeigen`.

## So siehst du, dass es läuft

1. Seite **A.I Memory** öffnen: deine Dateien stehen dort (Ordner «Repo», «Claude»).
2. Im Portal eine Datei ändern: spätestens nach einer Minute steht die Änderung in der Datei auf deinem Rechner.
3. Im Protokoll `logs/memory.log` stehen die übernommenen Dateien.

## Einstellungen

| Feld | Bedeutung |
|---|---|
| `memory.repo` | Ordner des Spiel-Repos |
| `memory.ordner_extra` | weitere Ordner als `NAME=ORDNER`, mit `;` getrennt, z. B. `Cursor=.cursor/rules` |
| `memory.ohne_claude` | `1` = das Gedächtnis von Claude Code nicht abgleichen |

## Fehlerhilfe

| Was du siehst | Was tun |
|---|---|
| Ordner «Claude» fehlt | Claude Code hat für diesen Repo-Ordner noch kein Gedächtnis angelegt; das kommt von selbst. |
| Meine Änderung im Portal wurde überschrieben | Die Datei wurde gleichzeitig auf dem Rechner geändert; die Portal-Fassung steht in der Geschichte der Datei. |
| Alte Fassung zurückholen | `~/.gildwerk/memory-sicherung/` (auf dem Rechner) oder die Geschichte im Portal. |
| «Fehler 403» | Dem Konto fehlt die Seite Memory (Team › Rollen & Rechte) oder es ist ein Spielschlüssel. `python gildwerk.py pruefen` zeigt es. |

[Zurück zur Übersicht](../ANLEITUNG-WERKZEUGE.md)
