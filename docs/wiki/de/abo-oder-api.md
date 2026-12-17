---
titel: Abo oder API-Schlüssel?
thema: agenten
reihenfolge: 8
kurz: Wann ein KI-Abo (Claude Code, Codex) reicht und wann ein API-Schlüssel besser ist – z. B. für Gesamtbild und Testspieler.
stichworte: Abo, API, API-Schlüssel, Tokens, Claude Pro, Claude Max, ChatGPT Plus, Anthropic, OpenAI, Kosten, Gesamtbild, Testspieler, Daueraufgabe
---
KI-Agenten brauchen ein KI-Werkzeug. Dafür gibt es zwei Wege, und beide funktionieren mit Gildwerk. Welcher passt, hängt
von der Aufgabe ab. Das Portal selbst bezahlt nie etwas und sieht deine Schlüssel nie.

![Der Hinweis «Abo oder API-Schlüssel?» auf der Agenten-Übersicht](bild:abo-api)

## Die zwei Wege

| | KI-Abo über die Kommandozeile | API-Schlüssel |
|---|---|---|
| Beispiele | Claude Code (`claude -p`), Codex (`codex exec -`) mit Claude Pro/Max oder ChatGPT Plus | Schlüssel von Anthropic oder OpenAI |
| Anmeldung | deine Anmeldung im Werkzeug; der Rechner muss laufen und angemeldet sein | Schlüssel in der Umgebung oder in `~/.gildwerk/config.json` |
| Bezahlt wird | über das Abo (mit dessen Grenzen) | pro Nutzung (Tokens) |
| Gut für | Arbeit am Code, solange du dabei bist | Daueraufgaben ohne dich: [Gesamtbild](gesamtbild), [A.I Testspieler](ki-testspieler), Zusammenfassungen in der Nacht |

> [!TIPP]
> Je nach Abo ist API-Guthaben bereits dabei. Für das Gesamtbild genügt meist ein kleines Modell mit grossem Kontext.

## API-Schlüssel für das Gesamtbild

Die [Gesamtbild-Wache](werkzeug-gesamtbild) spricht die API direkt an, ohne Kommandozeilen-Werkzeug:

```
$env:ANTHROPIC_API_KEY = "<dein Schlüssel>"
python tools/gildwerk_gesamtbild.py --dauernd --api anthropic
```

Für OpenAI: `OPENAI_API_KEY` setzen und `--api openai`. Mit `--modell` wählst du das Modell. Statt der Umgebung kannst du
den Schlüssel in `~/.gildwerk/config.json` eintragen (`anthropic_api_key` oder `openai_api_key`).

- Der Schlüssel bleibt auf deinem Rechner. Das Werkzeug gibt ihn nie aus und schickt ihn nie ans Portal.
- Den Verbrauch (Tokens) meldet das Werkzeug unter **Statistik › KI-Nutzung** (siehe [KI-Nutzung](ki-nutzung)).

> [!WARNUNG]
> Schlüssel nie in ein Repo, eine Aufgabe, einen Chat oder ein Bildschirmfoto schreiben.

## Wo das Portal darauf hinweist

Der aufklappbare Hinweis **Abo oder API-Schlüssel?** steht auf der [Agenten-Übersicht](agenten-uebersicht), auf der
[Anbindung](anbindung), beim [Gesamtbild](gesamtbild) und beim [A.I Testspieler](ki-testspieler).
