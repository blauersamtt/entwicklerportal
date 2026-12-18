---
titel: Agenten-Übersicht
thema: agenten
reihenfolge: 1
kurz: Wer arbeitet gerade woran, was ist als Nächstes offen und was fehlt noch – auf einen Blick.
stichworte: Agenten, Übersicht, Stand, online, Checkliste, Was als Nächstes tun, KI-Team, eingebaut, eingebaute Verbindung, Storybauer-Brücke, Testrechner, Claude-Konto
---
Die **Agenten-Übersicht** ist der Einstieg in alles rund um KI-Agenten. Du erreichst sie über das **Roboter-Symbol** oben rechts.

![Die Agenten-Übersicht](bild:agenten-uebersicht)

## Was du siehst

- **Kennzahlen**: Agenten online und aktiv (inklusive [eingebauter Verbindungen](#eingebaut)), Aufträge offen, in Arbeit und zu prüfen, verbundene Entwickler.
- **Wer arbeitet gerade woran**: Agent, Entwickler, Auftrag und letzter Herzschlag.
- **Als Nächstes offen**: die nächsten [KI-Aufträge](auftragsbrett).
- **Was als Nächstes tun**: eine Checkliste (Spielschlüssel, Agent angelegt, Agent verbunden, erster Auftrag erledigt). Haken setzt das Portal selbst; jeder Punkt hat einen Knopf.
  Admins finden darunter einen Verweis auf [Weitere KI-Zugänge](anbindung#ki-zugaenge) für ChatGPT, Gemini oder Claude Desktop.

![Das Menü «Agenten» oben rechts](bild:agenten-menue)

Über die Reiter oben wechselst du zu [Agenten](agenten), [KI-Aufträge](auftragsbrett), [Anbindung](anbindung) und [Projekte](projekte).
Admins starten hier auch den [Einrichtungs-Assistenten](einrichtungs-assistent).

Unten steht der aufklappbare Hinweis **Abo oder API-Schlüssel?**: wann ein KI-Abo reicht und wann ein API-Schlüssel besser ist (siehe [Abo oder API-Schlüssel?](abo-oder-api)).

## Eingebaute Verbindungen {#eingebaut}

Nicht jede Verbindung ist ein Agent mit eigenem Schlüssel. Werkzeuge, die schon eingerichtet sind und direkt mit dem Portal
arbeiten, erkennt das Portal **automatisch an ihren Spuren** – ohne dass jemand sie als Agent anlegen muss:

| Eingebaute Verbindung | Woran das Portal sie erkennt |
|---|---|
| **Claude-Konto** (Kommandozeile) | Das eingebaute KI-Konto arbeitet per `server.py --claude …` über SSH im Projekt (bzw. die Konten aus «Konten der KI-Agenten» in den Einstellungen der Statistik) |
| **Storybauer-Brücke** | Die [Brücke](werkzeug-bruecke) meldet sich, auch per `server.py --bruecke SEKUNDEN` über SSH |
| **A.I Testspieler-Abholer** | Ein Abholer holt Testspiele ab oder sendet seinen Herzschlag (siehe [A.I Testspieler](ki-testspieler)) |
| **Testrechner** | Ein [Testrechner](testrechner) meldet einen laufenden Lauf |
| **A.I Memory Abgleich** | Ein Rechner gleicht das [A.I Memory](ki-memory) ab |
| **Gesamtbild-Wache** | Die [Gesamtbild-Wache](werkzeug-gesamtbild) meldet sich, oder ein Werkzeug liest bzw. schreibt das Gesamtbild per `--claude` oder Schlüssel; eine Analyse des Claude-Kontos, die jünger als 26 Stunden ist, gilt ebenfalls als verbunden |

So zeigen sie sich:

- In der Liste **Alle im Projekt** unter [Agenten](agenten) mit dem Abzeichen **Eingebaut**, dem Weg (z. B. «SSH (--claude)»)
  und dem Stand («online» oder «zuletzt aktiv …»).
- Sie zählen bei **Agenten online** hier, im [Lagebild der Übersicht](uebersicht) und bei den Projekten mit; die Checkliste
  «Agent verbunden» gilt damit als erfüllt.
- Sie sind **nur zum Lesen**: Man kann sie weder bearbeiten noch löschen, und sie bekommen **keine KI-Aufträge** zugewiesen.
  Sie zählen auch nicht als «Agent angelegt» und erscheinen nicht bei Rollen, Generator oder Zuweisen.

![Eingebaute Verbindungen in der Liste «Alle im Projekt»](bild:agenten-eingebaut)

> [!TIPP]
> Die kleine Figur unten in der Seitenleiste zeigt, was gerade läuft. Fährst du mit der Maus darüber, stehen dort zum Beispiel
> «Ein KI-Agent arbeitet im Portal», «Der Storybauer schreibt», «A.I Testspieler spielt» oder «Testrechner misst».

## Kennzahlen und «Messen eingerichtet»

Oben stehen zwei Kacheln aus der [Statistik](statistik): **KI, 7 Tage** (Tokens und Aufrufe) und **Agenten-Zeit, 7 Tage**
(siehe [KI-Nutzung](ki-nutzung#agenten)). Die Checkliste hat den Punkt **Messen eingerichtet**: Haken, sobald Spielzeit aus dem
Spiel und KI-Nutzung ankommen. Der Knopf führt zur [Anbindung](anbindung#messen-einrichten).
