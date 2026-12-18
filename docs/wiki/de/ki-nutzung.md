---
titel: Statistik: KI-Nutzung
thema: projekt
reihenfolge: 8
kurz: Wie viel Claude, Codex/OpenAI, Gemini und andere KIs gearbeitet haben – Zeit, Aufrufe, Tokens und Kosten.
stichworte: KI-Nutzung, KI-Verbrauch, Claude, Codex, OpenAI, Gemini, Ollama, Tokens, Aufrufe, Modell, Abo, API, Kosten, Agent, report_usage
---
Der Reiter **KI-Nutzung** der [Statistik](statistik) zählt, was die KIs im Projekt gearbeitet haben – je **Anbieter**,
**Modell**, **Werkzeug**, **Person**, **Agent** und **Teamrolle**.

## Was gezählt wird

- **Tokens** (Eingabe, Ausgabe, Cache) und **Aufrufe** (Anfragen an die KI).
- **KI-Arbeitszeit**: wie lange Agenten und KI-Werkzeuge gearbeitet haben.
- **Promptzeit**: wie lange eine Person der KI Anweisungen geschrieben hat (Kategorie «prompten»). Zusammen mit der
  KI-Arbeitszeit ergibt das die Karte **An KI delegiert** in der [Statistik](statistik).
- **Rechenwert**: was die Tokens zum Listenpreis gekostet hätten. Im Abo bezahlst du das nicht.
- **Bezahlt für KI** (nur mit Recht «Finanzen»): Kosten mit Abrechnung **API** und KI-Ausgaben von Hand.
- **Kontingente der Abos**: wie viel vom 5-Stunden- und Wochenfenster noch übrig ist (Codex meldet das selbst).

## So kommen die Zahlen ins Portal

| Weg | Für wen |
|---|---|
| Werkzeug [KI-Verbrauch](werkzeug-ki-verbrauch) | jeder Entwickler auf seinem Rechner, mit dem **eigenen** Schlüssel; liest Claude Code und Codex |
| `POST agents/usage` | Agenten mit ihrem Agenten-Schlüssel (Tokens, Aufrufe, Minuten, Modell) |
| [Runner](werkzeug-runner) | meldet die Arbeitszeit je Auftrag selbst |
| MCP-Werkzeug `report_usage` | KI-Assistenten über die [KI-Anbindung](ki-anbindung) |
| `POST stats/ki` | eigene Skripte; jedes Konto meldet nur für sich selbst |

Jede Meldung trägt Anbieter, Modell und Dauer. Fehlen sie, nimmt das Portal sie aus den Angaben des Agenten
(Werkzeug und Modell in seinen Einstellungen).

## Agenten {#agenten}

Der Reiter **Agenten** zeigt dieselben Zahlen je Agent und je Entwickler. Tokens ohne Agent stammen aus den KI-Werkzeugen
der Personen selbst.

## Wer was sieht

Admins und Konten, die die Statistik bearbeiten dürfen, sehen alle. Alle anderen sehen nur die eigene Nutzung und die ihrer
Agenten. Beträge sehen nur Admins und Konten mit dem Zusatzrecht **Finanzen** (siehe [Ausgaben und Budget](ausgaben-budget)).

> [!HINWEIS]
> Abo oder API? Beim Werkzeug KI-Verbrauch mit `--abrechnung abo` oder `--abrechnung api` angeben. Nur Kosten mit
> Abrechnung «API» zählen automatisch als Ausgabe.
