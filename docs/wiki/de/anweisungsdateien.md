---
titel: Anweisungsdateien CLAUDE.md und AGENTS.md
thema: agenten
reihenfolge: 4
kurz: Was in CLAUDE.md und AGENTS.md steht, wie sie automatisch oder von Hand in den Spielordner kommen und wie das Portal das erkennt.
stichworte: CLAUDE.md, AGENTS.md, Anweisungsdateien, instructions, gildwerk.py, dauernd, herunterladen, Spielordner, Claude Code, Codex
---
KI-Werkzeuge wie Claude Code oder Codex lesen beim Start eine Anleitungsdatei im Ordner deines Spiels: **CLAUDE.md**
(Claude Code) bzw. **AGENTS.md** (Codex und andere). Das Portal schreibt beide für dich aus Projekt, KI-Team, Rollen,
Grundsätzen und [eigenen Punkten](rollen-generator#eigene-punkte).

![Die zwei Wege im Einrichtungs-Assistenten](bild:assistent-dateien)

## Weg A: automatisch (empfohlen)

Das Gildwerk-Werkzeug auf dem Rechner mit deinem Spiel holt die Dateien und legt sie in den Spielordner. Im Hauptordner
deines Spiel-Repos ausführen:

```
python gildwerk.py instructions
```

Dauerhaft aktuell halten (alle 10 Minuten nachsehen, schreibt nur bei Änderungen; Abstand mit `--minuten`):

```
python gildwerk.py instructions --dauernd
```

Adresse und Schlüssel kommen aus `~/.gildwerk/config.json` (Installer) – siehe [Werkzeuge](werkzeuge) und [Chef-CLI](chef-cli).

## Weg B: von Hand

1. Im Einrichtungs-Assistenten (Schritt 3) oder unter **Agenten › Grundsätze und Anweisungsdateien** beide Dateien herunterladen.
2. In den Hauptordner deines Spiel-Repos legen (dort, wo auch `.git` liegt).
3. **Habe ich in den Spielordner gelegt** klicken.

Ändern sich Team, Rollen oder Regeln, lädst du sie neu herunter. Den Inhalt kannst du vorher unter **Inhalt ansehen (optional)** prüfen.

## Sprache der Agenten-Anweisungen {#sprache}

![Die Sprache im Generator, Schritt 1](bild:anweisungen-sprache)

Die Anweisungen für die Agenten gibt es auf **Deutsch** oder **Englisch**. Die Einstellung gilt für das **ganze Projekt**,
nicht je Benutzer – sonst würden zwei Leute für dasselbe Repo verschiedene Dateien erzeugen. Vorgabe ist die Sprache des
Admins, der das Projekt einrichtet. Ändern kann sie ein Admin im Generator (Schritt 1 **Grundlagen**) oder im
Projekt-Assistenten (Schritt **Anweisungsdateien**).

Die Sprache gilt für alles, was das Portal für Agenten schreibt:

- CLAUDE.md und AGENTS.md (Vorschau, Download, `python gildwerk.py instructions`, Abgleich unter [A.I Memory](ki-memory)),
  samt der Zeile «Antworte und schreibe Berichte auf Deutsch» bzw. «Respond and write your reports in English»,
- die Regeln und Rollen-Anweisungen aus dem [Generator](rollen-generator) und die Regel [«Übergabe»](changelog-uebergaben#handoff),
- Aufträge, die das Portal selbst anlegt (z. B. aus einem Bug, aus der [Asset-Werkstatt](asset-werkstatt), «Weitermachen ab Übergabe», Gesamtbild),
- die Prompts zum Einbauen von Meldefunktion und Spielzeit-Messung und die Prompts der Werkzeuge (Runner, Gesamtbild, Storybauer).

Beim Umstellen übersetzt das Portal die schon gespeicherten, vom Generator erzeugten Texte mit. **Eigene Punkte** und das
**Projektwissen** bleiben, wie sie geschrieben wurden. Weicht eine Zeile von der eingestellten Sprache ab, zeigt die
**Vorschau** einen Hinweis mit diesen Zeilen; anpassen musst du sie selbst. Auch die Aufträge für
[Code-Audits](audits) und den [KI-Testspieler](ki-testspieler) folgen dieser Einstellung; eigene Prüf-Anweisungen
bleiben, wie sie geschrieben wurden.

> [!HINWEIS]
> Die Sprache der Oberfläche (Profilbild › Sprache) ist davon unabhängig: Jeder sieht das Portal in seiner Sprache, die
> Agenten bekommen die Anweisungen in der Sprache des Projekts.

## Parallele Sitzungen {#parallel}

Beide Dateien enthalten einen Abschnitt **«Parallele Sitzungen»**: Regeln, damit mehrere Sitzungen und Agenten gleichzeitig
arbeiten können, ohne sich zu stören, und die Liste der Zuständigkeiten. Beides pflegst du auf der Seite
[Sperren & Zuständigkeiten](sperren).

## Woran das Portal erkennt, dass es erledigt ist

| Weg | Was das Portal speichert |
|---|---|
| Werkzeug (`instructions`) | «vom Werkzeug abgeholt», Zeitpunkt und Konto |
| Download im Browser | «heruntergeladen», Zeitpunkt und Konto |
| Knopf **Habe ich in den Spielordner gelegt** | «von Hand in den Spielordner gelegt», Zeitpunkt und Konto |

> [!HINWEIS]
> Agenten von Mitgliedern und eigene Punkte, die noch auf die Freigabe eines Admins warten, stehen noch nicht in den
> Dateien. Siehe [Agenten](agenten#freigabe-durch-einen-admin).
