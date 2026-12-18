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

Meldet das Spiel noch keine Sitzungen, aber schon beendete **Partien**, zeigt Statistik › Spiel die Spielzeit aus diesen Partien
(je Build, je Spieler und je Tag). Plattformen und Abstürze kommen erst mit dem Baustein dazu.

## Einrichten

1. Seite [Anbindung](anbindung) öffnen, Schritt **Messen einrichten** aufklappen (oder im
   [Einrichtungs-Assistenten](einrichtungs-assistent#messen) den Schritt «Messen einrichten» mit drei Teilaufgaben).
2. Ein Admin erzeugt den **Spielschlüssel** (falls es noch keinen gibt).
3. Engine wählen (Unreal, Unity, Godot oder eigene Engine) und den fertigen **Auftrag** deinem KI-Werkzeug geben.
   Es baut den Baustein ein und kompiliert.
4. **Probe senden (Verbindung prüfen)** – aus dem Browser; von Hand mit PowerShell unter «Für Fortgeschrittene». Die Probe zeigt nur «Verbindung geprüft».
5. Spiel starten, ein paar Minuten spielen, beenden. In der Statistik erscheint die Sitzung – erst damit ist die Teilaufgabe «Spielzeit aus dem Spiel» erledigt.

## Was der Baustein meldet

| Wann | Was |
|---|---|
| Start | neue Sitzung mit Build, Version, Plattform und Engine |
| jede Minute | Herzschlag: gespielte und offene Zeit, Fehler, Partien |
| Beenden | Ende der Sitzung |
| nächster Start nach Absturz | die alte Sitzung als **Absturz** |
| freiwillig | Ereignisse wie `level_start` oder `boss_besiegt` |

**Gespielt** zählt ohne Pause und nur bei aktivem Fenster, **offen** die ganze Zeit. Gemessen wird mit der Uhr des Rechners:
Bildrate, Zeitlupe und Ladebildschirme verfälschen nichts, Lücken über 5 Minuten (Ruhezustand) zählen nicht. Nach einem
Absturz zählt die Zeit bis zum letzten Herzschlag. Probe-Sitzungen (`test`) zählen nicht und lassen sich mit
**Probe-Sitzungen zeigen** einblenden.

## Ohne Netz und beim Beenden

Die Meldungen gehen der Reihe nach hinaus. Ohne Netz warten sie und gehen später hinaus, auch über einen Neustart hinweg.
Beim Beenden legt der Baustein die End-Meldung zuerst in eine Datei und sendet dann höchstens 2 Sekunden lang; was nicht
ankommt, folgt beim nächsten Start. Die Sitzung erscheint dann als **beendet** und behält ihr echtes Datum: Jede Meldung
trägt die Startzeit der Sitzung. Jedes Ereignis hat eine eigene Kennung; kommt es zweimal an, zählt es nur einmal.

## Schlüssel und Datenschutz

- Normalfall: der Schlüssel, den der Spieler beim [Verbinden](spieler-verbinden) bekommen hat. Die Spielzeit zählt dann für ihn.
- Interne Testbuilds: der eingeschränkte Spielschlüssel. Keinen anderen Schlüssel ins Spiel schreiben.
- Jeder Baustein hat einen Schalter **Telemetrie**; aus = ab sofort nichts senden, Wartendes löschen. Die laufende Sitzung
  bleibt dann «läuft»; wieder ein = neue Sitzung. Für öffentliche Builds die Spieler vorher fragen.
- Ohne Schlüssel sendet der Baustein nichts und speichert nichts auf der Platte. Verbindet sich der Spieler während des
  Spiels (F8), gehen die Meldungen der laufenden Sitzung nachträglich hinaus.
- Admins können die Spiel-Telemetrie je Projekt unter Statistik › Spiel ausschalten.

## Hinweise je Engine

- **Unreal:** In der `Build.cs` die Module `HTTP`, `Json`, `JsonUtilities`, `Slate` und `SlateCore` eintragen (mit der
  Meldefunktion dazu `InputCore` und `ImageCore`). In `Config/DefaultGame.ini` die Adresse **in Anführungszeichen**:
  `PortalUrl="https://portal.example.com"` – ohne liest Unreal `//` als Kommentar. Die Version kommt aus
  Projekteinstellungen › Description › Project Version.
- **Godot:** Jeder Weg zum Beenden zählt als sauberes Ende, auch `get_tree().quit()`.
- **Unity:** Pause über `Time.timeScale = 0` oder `SetPaused(true)`. Den Telemetrie-Schalter darf man schon in `Awake`
  setzen; die Sitzung beginnt dann in `Start`.

> [!TIPP]
> Die genaue Schnittstelle steht in `integrations/TELEMETRIE.md` im Repo; dort liegt auch ein Beispiel für eigene Engines.
> Ein Beispiel für `Build.cs` und `DefaultGame.ini` liegt in `integrations/unreal/GildwerkExample.Build.cs.txt`.
