# Werkzeug: A.I Testspieler (Abholer)

**Wofür:** Auf der Seite **A.I Testspieler** legt ein Admin fest, was eine KI im Spiel tun soll (Ziel in eigenen Worten),
mit welchen Spiel-Einstellungen und was aufgezeichnet wird. Der Abholer auf dem Testrechner holt freigegebene Aufträge ab,
startet für jeden Durchlauf deinen **Spieler-Befehl** und meldet Ergebnis und Auffälligkeiten zurück. Aus einer
Auffälligkeit wird auf Knopfdruck ein Bug.

**Wer braucht es:** der Rechner, auf dem das Spiel für Tests läuft. Es braucht einen Agenten-Schlüssel eines Kontos mit der Seite **A.I Testspieler** (kein Admin nötig).

## Voraussetzungen

- Werkzeuge installiert ([Anleitung](../ANLEITUNG-WERKZEUGE.md)).
- Ein **Spieler-Befehl**: ein Programm deines Spiels bzw. deines Teams, das einen Durchlauf spielt. Gildwerk liefert den Rahmen, nicht den Spieler – er hängt von deinem Spiel ab.

Was der Spieler-Befehl bekommt und liefern soll (Einzelheiten: `python gildwerk_kitest.py --help`):

- Eingabe: den Auftrag als JSON (Titel, Ziel, Spiel-Einstellungen, was aufzeichnen, Nummer des Durchlaufs), zusätzlich als Datei in der Umgebungsvariable `GILDWERK_KITEST`.
- Ausgabe am Ende: ein JSON-Objekt wie `{"ergebnis": "gewonnen", "sekunden": 412, "auffaelligkeiten": ["Tür lässt sich zweimal öffnen"]}`.
- `ergebnis` ist einer von: gewonnen, erfolg, verloren, unentschieden, abgebrochen, abgestuerzt.

## Einrichten

Im Installer bei «A.I Testspieler-Abholer einrichten?» `j`:

| Frage | Beispiel |
|---|---|
| Ordner deines Spiel-Repos | `D:\MeinSpiel` |
| Spieler-Befehl | `python werkzeuge/ki_spieler.py` |

## Starten

Automatisch beim Anmelden (empfohlen, der Zeitplan der Seite braucht einen laufenden Abholer) oder `start-testspieler`.

Mit `--dauernd` meldet sich der Abholer jede Minute beim Portal. Erst dann steht auf der Seite **verbunden** und Aufträge
lassen sich anlegen und freigeben. Ohne Meldung seit zehn Minuten gilt er als nicht verbunden.

## So siehst du, dass es läuft

1. Seite **A.I Testspieler**: einen Auftrag anlegen und **freigeben**.
2. Innerhalb einer Minute wechselt er auf «läuft», der Name deines Rechners steht dabei.
3. Nach jedem Durchlauf erscheinen Ergebnis und Auffälligkeiten.
4. Aufträge im Terminal ansehen: `python ~/.gildwerk/werkzeuge/gildwerk_kitest.py --liste`.

## Einstellungen

| Feld | Bedeutung |
|---|---|
| `testspieler.cmd` | Spieler-Befehl je Durchlauf |
| `testspieler.ordner` | Arbeitsordner |

## Fehlerhilfe

| Was du siehst | Was tun |
|---|---|
| Auftrag bleibt «freigegeben» | Läuft der Abholer? Liegt der Auftrag im Zeitfenster? Hat das Konto die Seite A.I Testspieler? |
| Ergebnis «abgestuerzt» | Der Spieler-Befehl endete mit einem Fehler; die letzten Zeilen stehen als Notiz im Durchlauf. |
| Ergebnis «abgebrochen», keine Werte | Der Spieler-Befehl hat kein JSON ausgegeben. Letzte Ausgabezeile muss das JSON-Objekt sein. |
| «Fehler 403» | Der Schlüssel gehört keinem Admin. |

[Zurück zur Übersicht](../ANLEITUNG-WERKZEUGE.md)
