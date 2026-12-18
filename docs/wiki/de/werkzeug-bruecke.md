---
titel: Werkzeug: Storybauer-Brücke
thema: werkzeuge
reihenfolge: 3
kurz: Die Brücke beantwortet Fragen aus dem Storybauer mit der KI auf deinem Rechner.
stichworte: Brücke, Storybauer, KI, Abo, Warteschlange
quelle: ../../werkzeuge/WERKZEUG-BRUECKE.md
---
{{quelle}}

> [!TIPP]
> Wie du das Werkzeug installierst, steht unter [Werkzeuge auf deinem Rechner](werkzeuge).

## Ohne Werkzeug: Brücke per SSH {#ssh}

Läuft das Portal auf einem Server, den du per SSH erreichst, kann die Brücke auch ohne dieses Werkzeug direkt dort fragen:
`python server.py --bruecke SEKUNDEN [--project KURZNAME]`, die Liste der KIs als JSON auf der Standardeingabe
(`{"models": [{"id": "claude"}]}`). Der Aufruf wartet bis zu SEKUNDEN (höchstens 50) auf eine Frage an eine dieser KIs und gibt sie
als JSON zurück (wie `POST storybauer/bridge/poll`). Ohne `--project` gilt das erste Projekt. Die Antwort geht wie gewohnt über
`server.py --claude POST storybauer/bridge/answer`. Solange die Brücke sich meldet, erscheint sie als
[eingebaute Verbindung](agenten-uebersicht#eingebaut) «Storybauer-Brücke».
