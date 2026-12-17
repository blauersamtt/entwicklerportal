---
titel: Spiel anbinden (Unreal, Unity, Godot)
thema: spiel
reihenfolge: 1
kurz: Mit Taste F8 Bugs, Ideen und Abstürze direkt aus dem Spiel melden – mit Bildschirmfoto und Protokoll.
stichworte: Spiel, Unreal, Unity, Godot, F8, Meldefunktion, Absturz, Crash, Bildschirmfoto, game/report, Spielschlüssel, curl, Prompt
---
Mit der **Meldefunktion** melden Tester Fehler, ohne das Spiel zu verlassen: **F8** drücken, kurz beschreiben, senden.
Bildschirmfoto und Protokoll gehen automatisch mit. Abstürze meldet das Spiel beim nächsten Start selbst.

## So sieht es für Tester aus

1. Im Spiel **F8** drücken. Das Spiel macht ein Bildschirmfoto und öffnet ein kleines Fenster.
2. Titel und Beschreibung eintragen. Häkchen **Idee**, wenn es ein Vorschlag ist.
3. **Senden**. Der Bug erscheint sofort im Portal unter [Bugs](bugs) (bzw. die Idee unter [Spielideen](ideen)).

Beim ersten Mal führt F8 durch das **Verbinden**: Das Spiel öffnet den Browser, der Tester bestätigt mit seinem Konto –
fertig. Mehr dazu unter [Spieler verbinden](spieler-verbinden).

## Einbauen – der einfache Weg

Gildwerk bringt Vorlagen für **Unreal Engine 5** (C++), **Unity** (ab 2021.3) und **Godot 4** mit, dazu einen fertigen
**Auftrag** (Prompt) für KI-Werkzeuge wie Claude Code oder Codex.

1. Oben rechts das Roboter-Menü öffnen und **Anbindung** wählen.
2. Schritt **Spielschlüssel erzeugen** ausführen und den Schlüssel kopieren (nur zum Testen).
3. Im Schritt **Meldefunktion ins Spiel einbauen** deine Engine wählen und **Auftrag kopieren**. Adresse und Schlüssel sind schon eingesetzt.
4. Den Auftrag in Claude Code oder Codex **im Ordner deines Spiels** einfügen. Die KI baut die Vorlage ein, kompiliert und behebt, was nicht passt.
5. Mit der **Probemeldung** (PowerShell-Befehl auf derselben Seite) prüfen, ob das Portal Meldungen annimmt.
6. Spiel starten, F8 drücken, Bug senden. Die Anbindung hakt den Schritt selbst ab.

> [!HINWEIS]
> Die Vorlagen liegen im Ordner `integrations/` (Unreal, Unity, Godot). Geprüft sind sie in Unreal 5.8 und 5.9, Godot 4.8
> und Unity 6000.7. Sie sind Ausgangspunkte: Jedes Spiel ist anders, darum lässt man sie am besten per
> Auftrag einbauen.

> [!WARNUNG]
> Den Schlüssel **nie** in den Quelltext, in eine Konfigurationsdatei im Repository oder in einen ausgelieferten Build schreiben.
> Spieler verbinden sich über den Browser; der Schlüssel im Auftrag ist nur für die Probemeldung.

## Was das Spiel schicken kann

| Meldung | Was passiert im Portal |
|---|---|
| **Bug** mit Titel, Beschreibung, Schritten, Build, Schweregrad, Systemangaben | Neuer Bug; Bildschirmfoto und Protokoll als Anhang |
| **Idee** (`want: "idea"`) | Neue Spielidee |
| **Absturz** (`kind: "crash"` mit `signature`) | Gleiche Kennung = gleicher Bug; weitere Abstürze werden als Kommentar angehängt |
| **Spielzeit** | Erscheint in der [Statistik](statistik) und im [Cockpit](cockpit) |

## Ausprobieren mit curl

In PowerShell (`curl.exe`), Adresse und Schlüssel ersetzen:

```
curl.exe -X POST "<PORTAL_URL>/api/game/report" -H "X-Api-Key: <API_KEY>" -H "Content-Type: application/json" --data-raw '{\"title\":\"Probe aus dem Spiel\",\"severity\":\"niedrig\"}'
```

In bash, macOS und Linux die Backslashes vor den Anführungszeichen weglassen.

## Gut zu wissen

- Titel 3–160 Zeichen, Beschreibung bis 7000 Zeichen. Zu lange Felder lehnt das Portal ab (die Vorlagen kürzen vorher).
- Bilder (PNG, JPEG, WebP, GIF) und Textprotokolle bis 12 MB je Datei.
- Antwortet das Portal mit 401 oder 403, ist der Schlüssel ungültig oder dem Konto fehlt das Recht «Bugs bearbeiten»: neu verbinden.
- Unreal: `PortalUrl` in `Config/DefaultGame.ini` in Anführungszeichen schreiben (`PortalUrl="https://…"`), sonst liest
  Unreal `//` als Kommentar. In der `Build.cs` braucht es `HTTP`, `Json`, `JsonUtilities`, `Slate`, `SlateCore`, `InputCore`
  und `ImageCore`; ein Beispiel liegt in `integrations/unreal/GildwerkExample.Build.cs.txt`.

## Spielzeit messen

Neben der Meldefunktion gibt es einen zweiten Baustein, der Sitzungen, Spielzeit, Builds, Plattformen und Abstürze meldet.
Wie er eingebaut wird, steht unter [Spielzeit messen](spielzeit-messen).
