# Werkzeug: Storybauer-Brücke

**Wofür:** Auf der Seite **Storybauer** entwickelt das Team die Geschichte im Gespräch mit einer KI. Die KI läuft nicht im
Portal, sondern über diese Brücke auf deinem Rechner: Sie meldet dem Portal, welche Modelle bereitstehen, holt wartende
Fragen ab, gibt sie deiner KI (mit dem Stand von Weltdossier, Story, Story-Ideen und Leistungsheft) und liefert die Antwort.

**Wer braucht es:** ein Rechner im Team, dessen KI-Abo für den Storybauer benutzt werden soll. Mehrere Brücken gleichzeitig
sind nicht nötig.

## Voraussetzungen

- Werkzeuge installiert ([Anleitung](../ANLEITUNG-WERKZEUGE.md)).
- KI-Werkzeug installiert und angemeldet (Test: `claude -p "Hallo"`).

## Einrichten

Im Installer bei «Storybauer-Brücke einrichten?» `j`:

| Frage | Beispiel | Bedeutung |
|---|---|---|
| Arbeitsordner | leer | wo der KI-Befehl startet |
| Modelle als kennung=Befehl | `claude=claude -p;lokal=ollama run llama3` | jede Kennung erscheint im Storybauer als wählbares Modell; mehrere mit `;` trennen |

## Starten

`start-bruecke` von Hand oder automatisch beim Anmelden (Installer).

## So siehst du, dass es läuft

1. Seite **Storybauer** öffnen: oben steht die Brücke als erreichbar, deine Modelle sind wählbar.
2. Eine Frage stellen: Nach kurzer Zeit erscheint die Antwort der KI im Gespräch.
3. Im Protokoll `logs/bruecke.log` steht «Frage #… an claude».

## Einstellungen

| Feld | Bedeutung |
|---|---|
| `bruecke.bots` | Liste `kennung=Befehl`, mit `;` getrennt |
| `bruecke.ordner` | Arbeitsordner |

## Fehlerhilfe

| Was du siehst | Was tun |
|---|---|
| Brücke «nicht erreichbar» | Läuft `start-bruecke`? Stimmt das Projekt (Schlüssel aus dem richtigen Projekt)? Die Anzeige braucht bis zu zwei Minuten. |
| Antwort «Code 1: …» im Gespräch | KI-Werkzeug nicht angemeldet oder Kontingent aufgebraucht; im Terminal testen. |
| «--bot erwartet kennung=Befehl» | Einstellung `bruecke.bots` hat die Form `name=befehl`. |
| Antwort bleibt aus | Zeitlimit 15 Minuten; sehr lange Geschichten brauchen ein Modell mit grossem Kontext. |

[Zurück zur Übersicht](../ANLEITUNG-WERKZEUGE.md)
