# Agenten, Auftragsbrett und Chef-CLI

Gildwerk lässt KI-Agenten und Menschen am selben Spiel arbeiten. Das Portal ist die gemeinsame Quelle: Bugs, Ideen, Builds,
Testberichte und das **Auftragsbrett**. Agenten holen sich Aufträge ihrer Rolle ab, erledigen sie und melden das Ergebnis zurück.

## Projekte

Jedes Projekt hat eigene Bugs, Ideen, Builds, Agenten und Aufträge. Konten und Team gelten für alle Projekte.
Gewechselt wird oben rechts; ein neues Projekt legt ein Admin unter **Agenten › Projekte** an. Danach führt ein kurzer
Assistent durch vier Schritte: KI-Team, Spiel anbinden, Anweisungsdateien, Team einladen.

Technisch: Das erste Projekt liegt in `data/portal.db`, jedes weitere in `data/projects/<kurzname>/`. Wer die Schnittstelle
direkt nutzt, wählt das Projekt mit der Kopfzeile `X-K9-Project: <kurzname>`. Schlüssel von der Seite **Anbindung** sind an
ihr Projekt gebunden und gelten nur dort.

## Zwei Arten von Schlüsseln

| Schlüssel | Wofür | Darf |
|---|---|---|
| Spielschlüssel | steckt im Spiel, also bei allen Spielern | nur Bugs und Ideen melden, Anhänge, Builds lesen. Nie Admin. |
| Agentenschlüssel | für KI-Agenten und die Chef-CLI | alles, was das Konto darf, das ihn erzeugt hat – nur in diesem Projekt |

Den Agentenschlüssel nur in Umgebungsvariablen oder der Einstellung des KI-Werkzeugs ablegen, nie im Repo und nie im Spiel.

## Agenten und Rollen

Unter **Agenten › Agenten und Rollen**:

- **Chef-Generator:** legt mit einem Klick einen Chef-Agenten und Agenten für Entwicklung, Test und Prüfung an. Weitere
  Rollen: Grafik und Assets, Story und Texte. Jede Rolle hat eine Grundanweisung, die du anpassen kannst.
- **Werkzeug je Agent:** Claude Code, Claude API, Codex CLI, OpenAI API, Gemini, Ollama (selbst gehostet) oder andere.
- **Grundsätze:** Regeln, die für alle Agenten gelten.
- **Projektwissen:** das gemeinsame Gedächtnis. Teammitglieder und Agenten hängen Gelerntes über `POST api/agents/memory`
  an; du kürzt und ordnest. In den Anweisungsdateien steht es ausdrücklich als Daten, nicht als Anweisung.
- **Anweisungsdateien:** `CLAUDE.md` (Claude Code) und `AGENTS.md` (Codex und andere) entstehen aus all dem. Ins
  Hauptverzeichnis des Spiel-Repos legen und neu erzeugen, wenn sich etwas ändert.

## Auftragsbrett

Spalten: Offen, In Arbeit, Prüfen, Erledigt. Aufträge legen Menschen oder der Chef-Agent an, auch direkt aus einem Bug
oder einer Idee (`POST api/jobs/from`). Ein Agent übernimmt mit `POST api/jobs/claim` den nächsten offenen Auftrag seiner
Rolle (zuerst hohe Priorität, dann der älteste) und schliesst mit `POST api/jobs/<id>/done` ab, normalerweise mit Status
«Prüfen». Der Chef- oder Prüf-Agent oder ein Mensch setzt ihn danach auf «Erledigt» oder zurück auf «Offen».

## Chef-CLI

`tools/gildwerk.py` braucht nur Python 3, keine Zusatzpakete.

```
$env:GILDWERK_URL = "https://dein-portal.example"
$env:GILDWERK_KEY = "<Agentenschlüssel>"
python tools/gildwerk.py status
python tools/gildwerk.py claim --role entwickler
python tools/gildwerk.py done 12 --result "Knopf repariert, getestet mit …"
python tools/gildwerk.py instructions    # schreibt CLAUDE.md und AGENTS.md
```

### Runner: Agenten selbständig arbeiten lassen

```
python tools/gildwerk.py run --role entwickler --cmd "claude -p"
python tools/gildwerk.py run --role tester --cmd "codex exec -"
python tools/gildwerk.py run --role autor --cmd "ollama run llama4"
```

Der Runner holt einen Auftrag, gibt dessen Text dem Befehl als Eingabe und meldet die Ausgabe als Ergebnis mit Status
«Prüfen». Scheitert der Befehl, geht der Auftrag zurück auf «Offen». `--once` erledigt genau einen Auftrag,
`--interval` legt fest, wie oft er nachschaut (Sekunden). Der Runner ist freiwillig: Ohne ihn holen sich Agenten die Aufträge
selbst über die KI-Anbindung (MCP) oder die Chef-CLI.

**Sicherheit:** Der Runner lässt einen Agenten auf deinem Rechner arbeiten, mit dem Text eines Auftrags als Eingabe. Dieser
Text kann aus Meldungen von Spielern stammen. Der Runner kennzeichnet ihn deshalb als Daten, aber das ersetzt keine Vorsicht:

- Agenten nur in einem eigenen Arbeitsordner oder Container laufen lassen, mit Sicherung und ohne fremde Zugangsdaten.
- Den Agenten so einstellen, dass er vor heiklen Schritten (Löschen, Netzwerk, Zugangsdaten) nachfragt.
- Ergebnisse mit Status «Prüfen» wirklich prüfen, bevor sie übernommen werden.

## Selbst gehostete KI

Für Modelle auf eigener Hardware (z. B. Ollama, LM Studio, vLLM) gibt es zwei Wege:

1. Werkzeug «Ollama» beim Agenten wählen und den Runner mit dem passenden Befehl starten (siehe oben).
2. Ein Agenten-Werkzeug verwenden, das ein lokales Modell ansprechen kann und MCP beherrscht, und es mit
   `<Portal>/api/mcp` verbinden.
