---
titel: Testrechner
thema: rueckmeldungen
reihenfolge: 7
kurz: Automatische Testläufe live verfolgen – Bilder pro Sekunde, Fehler, Fortschritt und Verlauf.
stichworte: Testrechner, Testlauf, FPS, Bilder pro Sekunde, Leistung, Performance, automatisch, live
---
Ein **Testrechner** ist ein Computer, der das Spiel automatisch startet und dabei misst: Bilder pro Sekunde, Einheiten,
Hänger und Fehler. Die Seite zeigt den Lauf **live** (alle 10 Sekunden neu). Denselben Stand findest du auch in der
[Statistik](statistik) im Reiter **Testrechner** neben «Agenten».

![Ein Testlauf live](bild:testrechner)

## Was du siehst

- **Status** (läuft, fertig, Fehler, abgebrochen) und **Fortschritt** gegenüber der geplanten Dauer.
- **Bilder pro Sekunde**: aktuell, Mittel und tiefster Wert, dazu eine **Verlaufskurve**.
- **Fehler** nach Art, eigene Kennzahlen und das Ergebnis.
- **Frühere Läufe** zum Vergleichen. Ein laufender Lauf steht zuoberst.

Die Läufe stehen nur auf dieser Seite, nicht mehr im [Cockpit](cockpit) oder in der [Statistik](statistik).
Solange ein Lauf läuft, zeigt die Figur in der Seitenleiste «Testrechner misst», und der Testrechner zählt als
[eingebaute Verbindung](agenten-uebersicht#eingebaut).

## Einen Testrechner einrichten

Der Testrechner meldet sich über das Werkzeug [Testrechner](werkzeug-testrechner). Es startet einen beliebigen Befehl (z. B.
das Spiel im Testmodus), liest Messpunkte aus der Ausgabe und schickt sie ans Portal. Die Seite selbst erklärt unter
«So meldet ein Testrechner», welche Angaben möglich sind.

> [!HINWEIS]
> Melden darf jeder Schlüssel eines Kontos mit Schreibrecht auf die Seite «Testrechner» – auch der Schlüssel des eigenen
> Agenten. Prüfen: `python gildwerk_config.py pruefen` zeigt je Werkzeug, ob es mit dem Schlüssel geht. Testrechner löschen
> dürfen nur Admins. Spielschlüssel haben keinen Zugriff.

> [!HINWEIS]
> **Im Menü:** Entwicklung › Testen [+] › Testrechner.
