# Gildwerk – Spielzeit messen (Telemetrie)

Die Bausteine in diesem Ordner messen, wie lange das Spiel läuft und gespielt wird, und melden es dem Portal. Daraus entstehen
im Portal **Statistik › Spiel** (Sitzungen, Spielzeit, Spieler, Builds, Plattformen, Abstürze, Ereignisse), die Kacheln auf
Cockpit und Übersicht sowie die Spielzeit je Person in **Statistik › Team & Rollen**.

| Engine | Datei | Einbau |
|---|---|---|
| Unreal Engine 5 | `unreal/GildwerkTelemetry.h` und `.cpp` | Subsystem (startet selbst). `Build.cs`: Module `HTTP`, `Json`, `JsonUtilities`, `Slate`, `SlateCore` (mit `GildwerkReport` zusätzlich `InputCore`, `ImageCore`; Beispiel in `unreal/GildwerkExample.Build.cs.txt`). Funktionen auch in Blueprints. Einstellungen in `Config/DefaultGame.ini` unter `[Gildwerk]`, die Adresse **in Anführungszeichen**: `PortalUrl="https://…"`. Die Version kommt aus Projekteinstellungen › Description › Project Version. |
| Unity 2019.4+ | `unity/GildwerkTelemetry.cs` | Komponente auf ein Objekt der ersten Szene legen. Schlichtes C# 5. |
| Godot 4 | `godot/gildwerk_telemetry.gd` | Als Autoload «GildwerkTelemetry» eintragen. Jeder Weg zum Beenden zählt als sauberes Ende, auch `get_tree().quit()`. |
| Andere Engine | `generic/gildwerk_telemetry.py` | Beispiel in Python (nur Standardbibliothek); dieselben Aufrufe gehen mit jedem HTTP-Client. |

Geprüft (Dezember 2026): Unreal 5.8 und 5.9 (Editor mit `-game` und gepacktes Development-Spiel aus 5.8), Godot 4.8,
Unity 6000.7 (Windows-Player) und das Python-Beispiel.
Am einfachsten lässt man die Bausteine per Auftrag einbauen (Portal › Anbindung › Messen einrichten zeigt den fertigen
Auftrag); das KI-Werkzeug kompiliert dann im eigenen Projekt und behebt, was nicht passt.

> **Unreal:** `PortalUrl` muss in Anführungszeichen stehen. Ohne liest Unreal `//` als Kommentar und behält nur `https:`.
> Die Bausteine lesen die Zeile dann selbst aus `DefaultGame.ini` und warnen im Protokoll (`LogGildwerkTelemetry`,
> `LogGildwerk`), aber andere Werkzeuge sehen den falschen Wert.

## Was gemeldet wird

| Zeitpunkt | Aufruf | Zustand |
|---|---|---|
| Spielstart | `POST <PORTAL>/api/game/session` | `state: "start"` |
| jede Minute | `POST <PORTAL>/api/game/session` | `state: "beat"` (Herzschlag) |
| sauberes Beenden | `POST <PORTAL>/api/game/session` | `state: "end"` |
| nächster Start nach einem Absturz | `POST <PORTAL>/api/game/session` | `state: "crash"` für die alte Sitzung (Merkdatei war noch da) |
| freiwillig | `POST <PORTAL>/api/game/events` | `{"session": …, "events": [{"name": "level_start", "value": 1}]}` |

Felder von `game/session`: `session` (zufällige Kennung je Sitzung), `seconds` (gespielt, ohne Pause und Hintergrund),
`open_seconds` (Spiel offen), `build`, `version` (Version des Spiels, nicht der Engine), `platform`, `engine`, `errors`
(Anzahl Fehler), `matches` (Anzahl Partien), `player` (Anzeigename, freiwillig), `test` (`true` = Probe, zählt nicht in der
Statistik). Kopfzeile `X-Api-Key`, bei mehreren Projekten `X-K9-Project`. Ereignisse: höchstens 50 je Aufruf, Name 1–40
Zeichen aus Buchstaben, Ziffern und `_ . : -`.

Neu und freiwillig (ältere Spiele funktionieren unverändert):

- `started` bei `game/session`: Beginn der Sitzung in UTC, z. B. `"2026-12-17T09:30:00Z"`. Wird eine Meldung erst später
  aus der Warteschlange geschickt, zählt die Sitzung trotzdem am richtigen Tag. Ohne Angabe gilt wie bisher «jetzt minus
  `open_seconds`». Alternativ `age_s`: so viele Sekunden lag die Meldung in der Warteschlange. Das Portal nimmt nur
  plausible Werte an (höchstens 30 Tage zurück, nicht in der Zukunft).
- `id` je Ereignis bei `game/events` (6–64 Zeichen aus Buchstaben, Ziffern und `_ . : -`, z. B. eine UUID): zweimal
  gesendet (etwa nach einer Zeitüberschreitung) zählt es nur einmal. Die Antwort nennt `duplicates`.

Alle Bausteine (Unreal, Unity, Godot und das Python-Beispiel `generic/gildwerk_telemetry.py`) schicken beides. Wer eine
ältere Fassung eines Bausteins im Spiel hat, kann sie einfach durch die neue ersetzen; sonst ändert sich nichts.

## Zeitmessung

Die Bausteine messen mit der Uhr des Rechners, nicht mit Bildern oder Spielzeit-Faktoren: Bildrate, Zeitlupe
(`timeScale`, `time_scale`, Time Dilation) und Ladebildschirme verfälschen nichts. **Gespielt** zählt nur, solange das Fenster
aktiv ist und das Spiel nicht pausiert ist (Unreal: `SetPaused` oder pausierte Welt; Unity: `Time.timeScale = 0` oder
`SetPaused`; Godot: `get_tree().paused` oder `set_paused`). **Offen** zählt die ganze Zeit. Lücken über 5 Minuten (Ruhezustand,
Debugger) zählen gar nicht. Ein Absturz meldet die Zeit bis zum letzten Herzschlag.

## Beenden und ohne Netz

Die Meldungen gehen der Reihe nach hinaus, eine nach der anderen; eine Meldung überholt nie eine ältere. Ohne Netz warten sie
(höchstens 200) und gehen alle 15 Sekunden erneut auf die Reise; sobald eine Meldung nicht ankommt, liegen sie auch in einer Datei
(Unreal `Saved/Gildwerk/queue.jsonl`, Unity und Godot `gildwerk_queue.jsonl` im Benutzerordner des Spiels).

Beim Beenden legt der Baustein die End-Meldung und alles Wartende **zuerst in die Datei** und versucht dann höchstens
2 Sekunden lang zu senden. Was ankommt, verschwindet wieder aus der Datei; der Rest geht beim nächsten Start hinaus. Die
Sitzung wird dann richtig als beendet geschlossen, nicht als laufend oder abgestürzt.

Antwortet das Portal mit 4xx, wird die Meldung verworfen (falsche Daten werden nicht besser). Bei 429 und 5xx wird es später
erneut versucht.

Godot: Der Baustein erkennt jedes saubere Beenden selbst (Fenster schliessen, `get_tree().quit()`, das Doku-Muster
`get_tree().root.propagate_notification(NOTIFICATION_WM_CLOSE_REQUEST)`). Er ändert `auto_accept_quit` nicht mehr; ein eigener
«Wirklich beenden?»-Dialog funktioniert also weiter.

## Schlüssel

1. **Normalfall:** Der Spieler verbindet das Spiel einmal (F8 › Mit Portal verbinden). Der Baustein nimmt denselben Schlüssel,
   den `GildwerkReport` gespeichert hat. Die Spielzeit zählt dann für diese Person.
2. **Interne Testbuilds:** Der eingeschränkte **Spielschlüssel** des Projekts (Portal › Anbindung › Spielschlüssel) darf in der
   Konfiguration stehen. Er kann nur melden, nichts lesen und nichts ändern.

Keinen anderen Schlüssel ins Spiel schreiben – keinen Admin-, Agenten- oder persönlichen Schlüssel.

Ohne Schlüssel sendet der Baustein nichts und schreibt keine Warteschlange auf die Platte. Die Meldungen der laufenden Sitzung
warten im Speicher: Verbindet sich der Spieler während des Spiels (F8) oder kommt der Schlüssel später, gehen Start, Ereignisse
und Herzschläge in der richtigen Reihenfolge hinaus.

## Datenschutz

Jeder Baustein hat einen Schalter (`SetTelemetryEnabled` / `SetEnabled` / `set_enabled`). Aus = ab sofort nichts mehr senden,
Warteschlange und Merkdatei löschen. Die laufende Sitzung bekommt dann keine End-Meldung und bleibt im Portal «läuft».
Ein = sofort eine neue Sitzung. Für öffentliche Builds den Schalter ins Optionsmenü legen und die Spieler vorher fragen
(`TelemetryDefault=False`). Das Portal selbst kann die Telemetrie je Projekt abschalten (Statistik › Spiel, nur Admins); dann
speichert es nichts mehr. Gemeldet werden keine Bildschirmfotos, keine Eingaben und keine Systemdaten ausser Plattform, Build
und Version.

## Gut zu wissen

- Kommt eine Meldung erst später an (ohne Netz), behält die Sitzung ihr echtes Startdatum (`started`). Nur ältere Fassungen
  der Bausteine ohne `started` landen am Tag der Ankunft.
- Braucht eine Anfrage länger als 10 Sekunden (z. B. beim Laden), kann sie doppelt ankommen. Für Sitzungen schadet das nicht;
  Ereignisse zählen dank ihrer `id` trotzdem nur einmal.

## Ausprobieren

```
python generic/gildwerk_telemetry.py --url <PORTAL_URL> --key <SPIELSCHLUESSEL> --seconds 90 --test
```

Danach im Portal: Statistik › Spiel, «Probe-Sitzungen zeigen» einschalten.
