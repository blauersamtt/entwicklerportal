# Gildwerk – Spielzeit messen (Telemetrie)

Die Bausteine in diesem Ordner messen, wie lange das Spiel läuft und gespielt wird, und melden es dem Portal. Daraus entstehen
im Portal **Statistik › Spiel** (Sitzungen, Spielzeit, Spieler, Builds, Plattformen, Abstürze, Ereignisse), die Kacheln auf
Cockpit und Übersicht sowie die Spielzeit je Person in **Statistik › Team & Rollen**.

| Engine | Datei | Einbau |
|---|---|---|
| Unreal Engine 5 | `unreal/GildwerkTelemetry.h` und `.cpp` | Subsystem (startet selbst). `Build.cs`: Module `HTTP`, `Json`, `JsonUtilities`. Funktionen auch in Blueprints. Einstellungen in `Config/DefaultGame.ini` unter `[Gildwerk]`. |
| Unity 2019.4+ | `unity/GildwerkTelemetry.cs` | Komponente auf ein Objekt der ersten Szene legen. Schlichtes C# 5. |
| Godot 4 | `godot/gildwerk_telemetry.gd` | Als Autoload «GildwerkTelemetry» eintragen. |
| Andere Engine | `generic/gildwerk_telemetry.py` | Beispiel in Python (nur Standardbibliothek); dieselben Aufrufe gehen mit jedem HTTP-Client. |

Die Bausteine sind nicht in einer Engine kompiliert. Am einfachsten lässt man sie per Auftrag einbauen (Portal › Anbindung ›
Messen einrichten zeigt den fertigen Auftrag); das KI-Werkzeug kompiliert dann im eigenen Projekt und behebt, was nicht passt.

## Was gemeldet wird

| Zeitpunkt | Aufruf | Zustand |
|---|---|---|
| Spielstart | `POST <PORTAL>/api/game/session` | `state: "start"` |
| jede Minute | `POST <PORTAL>/api/game/session` | `state: "beat"` (Herzschlag) |
| sauberes Beenden | `POST <PORTAL>/api/game/session` | `state: "end"` |
| nächster Start nach einem Absturz | `POST <PORTAL>/api/game/session` | `state: "crash"` für die alte Sitzung (Merkdatei war noch da) |
| freiwillig | `POST <PORTAL>/api/game/events` | `{"session": …, "events": [{"name": "level_start", "value": 1}]}` |

Felder von `game/session`: `session` (zufällige Kennung je Sitzung), `seconds` (gespielt, ohne Pause und Hintergrund),
`open_seconds` (Spiel offen), `build`, `version`, `platform`, `engine`, `errors` (Anzahl Fehler), `matches` (Anzahl Partien),
`player` (Anzeigename, freiwillig), `test` (`true` = Probe, zählt nicht in der Statistik). Kopfzeile `X-Api-Key`, bei mehreren
Projekten `X-K9-Project`. Ereignisse: höchstens 50 je Aufruf, Name 1–40 Zeichen aus Buchstaben, Ziffern und `_ . : -`.

Ohne Netz legen die Bausteine die Meldungen in eine Warteschlange (höchstens 200 Einträge) und senden sie beim nächsten
erfolgreichen Aufruf. Antwortet das Portal mit 4xx, wird die Meldung verworfen (falsche Daten werden nicht besser).

## Schlüssel

1. **Normalfall:** Der Spieler verbindet das Spiel einmal (F8 › Mit Portal verbinden). Der Baustein nimmt denselben Schlüssel,
   den `GildwerkReport` gespeichert hat. Die Spielzeit zählt dann für diese Person.
2. **Interne Testbuilds:** Der eingeschränkte **Spielschlüssel** des Projekts (Portal › Anbindung › Spielschlüssel) darf in der
   Konfiguration stehen. Er kann nur melden, nichts lesen und nichts ändern.

Keinen anderen Schlüssel ins Spiel schreiben – keinen Admin-, Agenten- oder persönlichen Schlüssel.

## Datenschutz

Jeder Baustein hat einen Schalter (`SetTelemetryEnabled` / `SetEnabled` / `set_enabled`). Aus = nichts senden, Warteschlange
löschen. Für öffentliche Builds den Schalter ins Optionsmenü legen und die Spieler vorher fragen (`TelemetryDefault=False`).
Das Portal selbst kann die Telemetrie je Projekt abschalten (Statistik › Spiel, nur Admins); dann speichert es nichts mehr.
Gemeldet werden keine Bildschirmfotos, keine Eingaben und keine Systemdaten ausser Plattform, Build und Version.

## Ausprobieren

```
python generic/gildwerk_telemetry.py --url <PORTAL_URL> --key <SPIELSCHLUESSEL> --seconds 90 --test
```

Danach im Portal: Statistik › Spiel, «Probe-Sitzungen zeigen» einschalten.
