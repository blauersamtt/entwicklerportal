# Werkzeug: Gesamtbild-Wache

**Wofür:** Auf der Seite **Gesamtbild** drückt ein Admin «Neu analysieren» – oder der **Zeitplan** der Seite ist fällig. Das legt einen Auftrag «Gesamtbild erstellen»
aufs Auftragsbrett. Die Wache bemerkt ihn innerhalb einer Minute, sammelt alles aus dem Portal (Bugs, Ideen, Aufgaben,
Aufträge, Leistungsheft, Weltdossier, Story, Testberichte), gibt es deiner KI und speichert das Lagebild: was in Arbeit
ist, was offen ist, was vergessen ging, was sich widerspricht und was doppelt ist.

**Wer braucht es:** ein Rechner im Team genügt. Es braucht einen Agenten-Schlüssel eines Kontos mit der Seite **Gesamtbild** (kein Admin nötig; nur den Zeitplan stellt ein Admin im Portal ein). Eine Analyse kostet je nach Modell
und Grösse des Projekts etwas Kontingent; die Wache arbeitet nur, wenn jemand sie anfordert.

## Einrichten

Im Installer bei «Gesamtbild-Wache einrichten?» `j`, KI-Befehl z. B. `claude -p`. Die KI muss nichts im Repo ändern;
ein Modell mit grossem Kontext ist gut.

## Zwei Wege: Abo oder API-Schlüssel

| Weg | Befehl |
|---|---|
| KI-Abo über die Kommandozeile | `python gildwerk_gesamtbild.py --dauernd --cmd "claude -p"` (Codex: `--cmd "codex exec -"`) |
| API-Schlüssel Anthropic | `ANTHROPIC_API_KEY` setzen, dann `python gildwerk_gesamtbild.py --dauernd --api anthropic` |
| API-Schlüssel OpenAI | `OPENAI_API_KEY` setzen, dann `python gildwerk_gesamtbild.py --dauernd --api openai` |

- `--modell` wählt das Modell (Vorgabe: `claude-sonnet-5-5` bzw. `gpt-5.5`).
- Statt der Umgebung geht auch `anthropic_api_key` bzw. `openai_api_key` in `~/.gildwerk/config.json`. Das Werkzeug gibt den
  Schlüssel nie aus und schickt ihn nie ans Portal.
- Im API-Weg meldet die Wache den Verbrauch (Tokens) unter **Statistik › KI-Nutzung**.
- Welcher Weg wofür passt: Wiki-Artikel «Abo oder API-Schlüssel?».

## Verbunden und Zeitplan

Die Wache meldet sich jede Minute beim Portal. Erst dann gilt das Gesamtbild als **verbunden** und «Neu analysieren» ist
frei. Den **Zeitplan** (nur auf Knopfdruck, alle N Stunden, täglich oder werktags um …) stellt ein Admin auf der Seite
Gesamtbild ein; ist er fällig, legt das Portal den Auftrag selbst an und die Wache erledigt ihn.

## Starten

Automatisch beim Anmelden (Installer) oder `start-gesamtbild`. Sofort eine Analyse anfordern und erstellen:
`start-gesamtbild -- --jetzt`. Nur ansehen, was die KI bekäme (keine KI, nichts ändern):

```
python ~/.gildwerk/werkzeuge/gildwerk_gesamtbild.py --dry-run --prompt-datei anfrage.txt
```

## So siehst du, dass es läuft

1. Seite **Gesamtbild**: «Neu analysieren» drücken. Der Knopf zeigt «Angefordert …».
2. Im Auftragsbrett steht der Auftrag «Gesamtbild erstellen» kurz «in Arbeit» mit deinem Namen.
3. Nach der Analyse zeigt die Seite das neue Lagebild; der Auftrag ist «erledigt».

## Einstellungen

| Feld | Bedeutung |
|---|---|
| `gesamtbild.cmd` | KI-Befehl |
| `gesamtbild.ordner` | Arbeitsordner |

## Fehlerhilfe

| Was du siehst | Was tun |
|---|---|
| Nichts passiert nach «Neu analysieren» | Läuft die Wache? Schlüssel aus diesem Projekt, Konto mit der Seite Gesamtbild? Protokoll `logs/gesamtbild.log` lesen. |
| Auftrag steht auf «prüfen», kein Lagebild | Die KI hat kein lesbares JSON geliefert. Die Seite versucht es beim nächsten Öffnen selbst zu lesen; sonst neu anfordern. |
| «KI-Befehl fehlgeschlagen», Auftrag «abgebrochen» | KI-Werkzeug nicht angemeldet oder Kontingent aufgebraucht (Meldung steht im Auftrag). Beheben, dann auf der Seite neu anfordern. Die Wache versucht es absichtlich nicht von selbst erneut, damit kein Kontingent verloren geht. |
| Antwort abgeschnitten | Sehr grosses Projekt: Modell mit grösserem Kontext wählen. |
| «API-Schlüssel fehlt» | `ANTHROPIC_API_KEY` bzw. `OPENAI_API_KEY` setzen oder in `config.json` eintragen. |
| «Fehler 401/403» im API-Weg | Schlüssel ungültig oder ohne Rechte; neuen Schlüssel beim Anbieter erzeugen. |
| «Fehler 429» im API-Weg | Zu viele Anfragen oder Guthaben aufgebraucht; später erneut versuchen. |
| Seite zeigt «nicht verbunden» | Läuft die Wache mit `--dauernd`? Sie meldet sich jede Minute. |

[Zurück zur Übersicht](../ANLEITUNG-WERKZEUGE.md)
