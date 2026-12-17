---
titel: Spielzeit messen
thema: spiel
reihenfolge: 3
kurz: Ein Baustein im Spiel meldet Sitzungen, Spielzeit, Builds, Plattformen und Abstürze an die Statistik.
stichworte: Spielzeit, Telemetrie, Sitzung, Herzschlag, Absturz, Build, Plattform, Unreal, Unity, Godot, Spielschlüssel, Datenschutz, Ereignisse
---
Wie lange wird dein Spiel getestet und gespielt? Das Portal kann es nicht von aussen sehen – das Spiel meldet es selbst.
Dafür bauen die Entwickler einen kleinen **Baustein** ins Spiel ein. Die Zahlen erscheinen unter **Statistik › Spiel**,
im [Cockpit](cockpit) und auf der [Übersicht](uebersicht).

## Einrichten

1. Seite [Anbindung](anbindung) öffnen, Schritt **Messen einrichten** aufklappen (oder im
   [Einrichtungs-Assistenten](projekte#einrichtungs-assistent) den Schritt «Messen einrichten»).
2. Ein Admin erzeugt den **Spielschlüssel** (falls es noch keinen gibt).
3. Engine wählen (Unreal, Unity, Godot oder eigene Engine) und den fertigen **Auftrag** deinem KI-Werkzeug geben.
   Es baut den Baustein ein und kompiliert.
4. **Probe-Sitzung senden** – aus dem Browser oder per curl. Die Checkliste zeigt, was schon ankommt.
5. Spiel starten, ein paar Minuten spielen, beenden. In der Statistik erscheint die Sitzung.

## Was der Baustein meldet

| Wann | Was |
|---|---|
| Start | neue Sitzung mit Build, Version, Plattform und Engine |
| jede Minute | Herzschlag: gespielte und offene Zeit, Fehler, Partien |
| Beenden | Ende der Sitzung |
| nächster Start nach Absturz | die alte Sitzung als **Absturz** |
| freiwillig | Ereignisse wie `level_start` oder `boss_besiegt` |

**Gespielt** zählt ohne Pause und ohne Hintergrund, **offen** die ganze Zeit. Ohne Netz merkt sich der Baustein die Meldungen
und sendet sie später. Probe-Sitzungen (`test`) zählen nicht und lassen sich mit **Probe-Sitzungen zeigen** einblenden.

## Schlüssel und Datenschutz

- Normalfall: der Schlüssel, den der Spieler beim [Verbinden](spieler-verbinden) bekommen hat. Die Spielzeit zählt dann für ihn.
- Interne Testbuilds: der eingeschränkte Spielschlüssel. Keinen anderen Schlüssel ins Spiel schreiben.
- Jeder Baustein hat einen Schalter **Telemetrie**; aus = nichts senden. Für öffentliche Builds die Spieler vorher fragen.
- Admins können die Spiel-Telemetrie je Projekt unter Statistik › Spiel ausschalten.

> [!TIPP]
> Die genaue Schnittstelle steht in `integrations/TELEMETRIE.md` im Repo; dort liegt auch ein Beispiel für eigene Engines.
