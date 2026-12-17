# Werkzeug: Testrechner live

**Wofür:** Startet einen Testlauf (z. B. dein Spiel mit Test- oder Leistungsoptionen) und zeigt ihn live auf der Seite
**Testrechner**: Status, Dauer, Bilder pro Sekunde, Einheiten, Hänger und gezählte Fehler. Am Ende meldet es «fertig»,
«fehler» oder «abgebrochen».

**Wer braucht es:** wer Leistungs- oder Dauertests fährt. Es braucht einen Agenten-Schlüssel eines Kontos mit der Seite **Testrechner** (kein Admin nötig).

## Voraussetzungen

- Werkzeuge installiert ([Anleitung](../ANLEITUNG-WERKZEUGE.md)).
- Dein Spiel (oder Testprogramm) schreibt Messpunkte in seine Ausgabe oder eine Protokolldatei, eine Zeile je Messpunkt, z. B.:

```
PERF t=30 fps=58.5 einheiten=120 haenger=0
```

Erkannt werden `t` (Sekunden seit Start), `fps`, `einheiten` bzw. `units`, `haenger` bzw. `stalls`, auch als JSON-Zeile
`{"t": 30, "fps": 58.5}`. Eine eigene Form geht mit `--muster` (Regex mit benannten Gruppen). Gezählt werden ausserdem
Zeilen mit «fatal», «error» und «warning».

## Einrichten

Im Installer bei «Testrechner live einrichten?» `j`:

| Frage | Beispiel |
|---|---|
| Ordner, in dem der Test läuft | `D:\Builds\MeinSpiel` |
| Befehl, der einen Testlauf startet | `MeinSpiel.exe -benchmark -quit=300` |
| Protokolldatei mit Messpunkten | leer (dann die Ausgabe des Befehls) oder `D:\Builds\MeinSpiel\Saved\Logs\spiel.log` |

## Starten

Jeder Start ist ein Lauf: `start-testrechner`. Probe ohne Meldung ans Portal:
`start-testrechner -- --dry-run`. Weitere Möglichkeiten (direkt mit Python):

```
python ~/.gildwerk/werkzeuge/gildwerk_testrechner.py lauf --cmd "MeinSpiel.exe -benchmark" --name nacht1 --soll 300
python ~/.gildwerk/werkzeuge/gildwerk_testrechner.py liste
python ~/.gildwerk/werkzeuge/gildwerk_testrechner.py auswerten spiel.log
```

Eigene Skripte können auch einzeln melden: `melden --name nacht1 --status laeuft` und `probe --name nacht1 --t 30 --fps 60`.

## So siehst du, dass es läuft

1. Seite **Testrechner** öffnen: der Lauf steht oben mit Status «läuft».
2. Alle zehn Sekunden kommen neue Messpunkte dazu (Kurve der Bilder pro Sekunde).
3. Am Ende steht «fertig» (Code 0 und keine «fatal»-Zeile) oder «fehler», mit Dauer und Fehlerzahlen.

## Einstellungen

| Feld | Bedeutung |
|---|---|
| `testrechner.cmd` | Befehl des Testlaufs |
| `testrechner.ordner` | Arbeitsordner |
| `testrechner.log` | Protokolldatei mitlesen statt der Ausgabe |
| `testrechner.muster` | eigene Form der Messpunkte (Regex) |
| `testrechner.soll` | geplante Dauer in Sekunden (Fortschrittsanzeige) |
| `testrechner.zeit` | spätestens nach so vielen Sekunden abbrechen |
| `testrechner.paket`, `testrechner.build` | Angaben zum getesteten Paket |

## Fehlerhilfe

| Was du siehst | Was tun |
|---|---|
| Lauf erscheint nicht im Portal | Hat das Konto die Seite Testrechner? `start-pruefen` ausführen. Mit `--dry-run` wird absichtlich nichts gemeldet. |
| «Portal: Meldungen für diesen Lauf abgeschaltet» | Verbindung ging verloren; der Test läuft trotzdem zu Ende, das Ergebnis steht im Fenster. |
| Keine Messpunkte | Schreibt das Spiel Zeilen mit `fps=`? Mit `auswerten <datei>` prüfen. Liegt die Protokolldatei am angegebenen Ort? |
| «--name: Buchstaben, Ziffern …» | Name des Laufs ohne Leer- und Sonderzeichen. |

[Zurück zur Übersicht](../ANLEITUNG-WERKZEUGE.md)
