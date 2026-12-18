[English](README.md) · **Deutsch**

# Gildwerk – Anbindung ans Spiel

Fertige Vorlagen, mit denen ein Spiel Bugs, Ideen und Abstürze direkt ans Portal schickt: Taste F8 im Spiel, Bildschirmfoto,
kurzer Text, senden. Das Spiel verbindet sich einmalig über den Browser mit dem Konto des Spielers, niemand muss einen Schlüssel abtippen.

| Ordner | Inhalt |
|---|---|
| `unreal/` | `GildwerkReport.h` und `.cpp`: Subsystem für Unreal Engine 5 (C++, FHttpModule, Slate-Fenster). In der `Build.cs` braucht es die Module `HTTP`, `Json`, `JsonUtilities`, `Slate`, `SlateCore`, `InputCore`, `ImageCore`. Einstellungen in `Config/DefaultGame.ini` unter `[Gildwerk]`. |
| `unity/` | `GildwerkReport.cs`: Komponente für Unity 2021.3 und neuer (UnityWebRequest, ScreenCapture, Fenster mit OnGUI). |
| `godot/` | `gildwerk_report.gd`: Autoload für Godot 4 (HTTPRequest, Viewport-Bild, Fenster aus Bordmitteln). |
| `prompts.json` | Die Aufträge unten als Daten; das Portal zeigt sie mit Adresse und Schlüssel ausgefüllt an. |

**Wichtig:** Geprüft (Dezember 2026) in Unreal 5.8 und 5.9 (Editor und gepacktes Spiel), Godot 4.8 und Unity 6000.7
(Windows-Player). Jedes Spiel ist anders: Am einfachsten lässt man sie per Auftrag (unten) einbauen; Claude Code oder Codex
kompiliert dann im eigenen Projekt und behebt, was nicht passt. Ein Beispiel für die Unreal-`Build.cs` und `DefaultGame.ini` liegt in
`unreal/GildwerkExample.Build.cs.txt`. Unreal: `PortalUrl` in `DefaultGame.ini` immer in Anführungszeichen schreiben.

## Schnittstelle

Basis ist `<PORTAL_URL>/api/`. POST und PUT brauchen die Kopfzeile `X-Api-Key: <API_KEY>` (gleichwertig: `Authorization: Bearer <API_KEY>`).
Das Konto braucht die Seite «Bugs» mit Schreibrecht.

| Aufruf | Felder | Antwort |
|---|---|---|
| `POST game/report` (JSON) | `title` 3–160 Zeichen, Pflicht · `description` bis 7000 · `steps` bis 8000 · `build` Name eines Builds im Portal (leer oder unbekannt = neuster) · `severity` `blocker`, `hoch`, `mittel`, `niedrig` · `area` bis 40 · `system` Systemangaben, mehrzeilig, bis 2000 · `want: "idea"` legt eine Idee statt eines Bugs an · `kind: "crash"` mit `signature` (bis 80): gleiche Kennung = derselbe Bug, ein erledigter wird wieder geöffnet | `{id, known, url}` · Idee: `{id, idea: true, known: false, url}` · bekannter Absturz: `{id, known: true, reopened}` (ohne `url`) |
| `PUT bugs/<id>/files?name=<Datei>` (roher Inhalt) | `Content-Type` `image/png`, `image/jpeg`, `image/webp`, `image/gif` oder `text/plain`, höchstens 12 MB | `{id}` |
| `GET game/link?code=<code>` (ohne Schlüssel) | Code aus 24–64 Hex-Zeichen | `{ready: false}` oder einmalig `{ready: true, key, name}` |
| Browser: `<PORTAL_URL>/#/verbinden/<code>` | Der angemeldete Mensch drückt «Verbinden» | Das Portal legt einen Schlüssel «Spiel» an (ein früherer Spiel-Schlüssel desselben Kontos wird ersetzt) |

Gut zu wissen:

- Zu lange Felder werden **nicht gekürzt, sondern mit Fehler 400 abgelehnt**. Die Vorlagen kürzen vorher.
- Bei Abstürzen `description` auf höchstens **3000** Zeichen halten: Ist der Absturz schon bekannt, hängt das Portal den Text als Kommentar an und nimmt dort nur 3000.
- `signature` zählt nur zusammen mit `kind: "crash"`. Ohne eigene `severity` bekommt ein Absturz «hoch», sonst «mittel».
- Ideen nehmen noch keine Anhänge; die Vorlagen schicken Bild und Protokoll nur bei Bugs mit.
- Ein bestätigter Verbindungscode bleibt 15 Minuten abholbar, danach muss man neu verbinden.
- Antwortet das Portal mit 401 oder 403, ist der Schlüssel ungültig oder dem Konto fehlt das Recht: Schlüssel löschen, neu verbinden.

## Ausprobieren mit curl

In PowerShell (`curl.exe`, nicht `curl`):

```powershell
# Bug melden
curl.exe -X POST "<PORTAL_URL>/api/game/report" -H "X-Api-Key: <API_KEY>" -H "Content-Type: application/json" --data-raw '{\"title\":\"Probe aus dem Spiel\",\"description\":\"Testmeldung per curl\",\"severity\":\"niedrig\"}'

# Idee melden
curl.exe -X POST "<PORTAL_URL>/api/game/report" -H "X-Api-Key: <API_KEY>" -H "Content-Type: application/json" --data-raw '{\"title\":\"Karte zum Ausdrucken\",\"want\":\"idea\"}'

# Absturz melden (gleiche signature = gleicher Bug)
curl.exe -X POST "<PORTAL_URL>/api/game/report" -H "X-Api-Key: <API_KEY>" -H "Content-Type: application/json" --data-raw '{\"title\":\"Absturz: Zugriff auf null\",\"kind\":\"crash\",\"signature\":\"probe-123\"}'

# Bildschirmfoto an Bug 42 haengen
curl.exe -X PUT "<PORTAL_URL>/api/bugs/42/files?name=bildschirmfoto.png" -H "X-Api-Key: <API_KEY>" -H "Content-Type: image/png" --data-binary "@bildschirmfoto.png"

# Verbindungscode abfragen (ohne Schluessel)
curl.exe "<PORTAL_URL>/api/game/link?code=0123456789abcdef0123456789abcdef"
```

Das gilt für Windows PowerShell 5.1. In PowerShell 7.3 und neuer, in bash und auf macOS/Linux die Backslashes weglassen: `'{"title":...}'`. In der Eingabeaufforderung (cmd) schreibt man `"{\"title\":...}"`.

## Einbauen lassen per Prompt

Den passenden Auftrag kopieren, `<PORTAL_URL>` und `<API_KEY>` ersetzen (das Portal zeigt die Aufträge schon ausgefüllt an) und
in Claude Code oder Codex im Ordner des Spiels einfügen. Den Schlüssel braucht es nur für die Probemeldung; im Spiel selbst
verbindet sich jeder Spieler über den Browser.

### Unreal Engine 5

```text
Bau in dieses Unreal-Engine-Projekt (UE5, C++) eine Meldefunktion für unser Entwicklerportal «Gildwerk» ein. Portal-Adresse: <PORTAL_URL>

Ziel: F8 im Spiel macht ein Bildschirmfoto und öffnet ein kleines Fenster, in dem man einen Bug oder eine Idee meldet. Ist das Spiel noch nicht verbunden, führt F8 zuerst durch das Verbinden im Browser. Abstürze der letzten Sitzung (Saved/Crashes/*/CrashContext.runtime-xml) gehen beim nächsten Start mit Absturz-Kennung ans Portal.

Vorlage: Liegen dir die Dateien integrations/unreal/GildwerkReport.h und .cpp aus dem Gildwerk-Repo vor, übernimm sie als UGameInstanceSubsystem ins Spielmodul (API-Makro des Moduls ergänzen), sonst schreib sie nach dieser Beschreibung neu. In der Build.cs die Module HTTP, Json, JsonUtilities, Slate, SlateCore, InputCore und ImageCore ergänzen. Einstellungen in Config/DefaultGame.ini, Abschnitt [Gildwerk]: PortalUrl="<PORTAL_URL>" (mit Anführungszeichen, sonst liest Unreal // als Kommentar und behält nur https:), BuildLabel, Hotkey=F8, AutoSendCrashes=False. Danach das Projekt kompilieren und Fehler beheben.

Schnittstelle des Portals (Basis <PORTAL_URL>/api/, Kopfzeile «X-Api-Key: <Schlüssel>» bei POST und PUT):
- POST game/report, JSON: title (3–160 Zeichen, Pflicht), description (bis 7000), steps, build (Name eines Builds im Portal, leer = neuster), severity (blocker|hoch|mittel|niedrig), area, system (Systemangaben, mehrzeilig, bis 2000), want="idea" (legt eine Idee statt eines Bugs an), kind="crash" + signature (bis 80 Zeichen) für Absturzberichte: gleiche Kennung = derselbe Bug, ein erledigter wird wieder geöffnet. Bei Abstürzen description höchstens 3000 Zeichen. Zu lange Felder werden mit Fehler 400 abgelehnt, also vorher kürzen. Antwort {id, known, reopened?, idea?, url?}.
- PUT bugs/<id>/files?name=<Dateiname>, roher Inhalt, Content-Type image/png|image/jpeg|image/webp|image/gif|text/plain, höchstens 12 MB: Bildschirmfoto oder Protokoll an den Bug hängen (nur wenn known nicht true ist; Ideen nehmen keine Anhänge).
- Verbinden ohne Schlüssel-Tippen: Das Spiel erzeugt einen zufälligen Hex-Code (32 Zeichen), öffnet im Browser <PORTAL_URL>/#/verbinden/<code>, der angemeldete Mensch bestätigt dort, das Spiel fragt alle 2 Sekunden GET game/link?code=<code> ab (ohne Schlüssel) bis {ready:true, key, name} und speichert key lokal beim Spieler. Bei 401/403 den Schlüssel löschen und neu verbinden lassen.
- Das Konto braucht im Portal die Seite «Bugs» mit Schreibrecht.

Regeln: Den Schlüssel <API_KEY> nur zum Testen verwenden (z. B. als Startparameter oder Umgebungsvariable), nie in den Quelltext, in Konfigurationsdateien im Repo oder in einen ausgelieferten Build schreiben. Automatische Absturzberichte nur mit Einwilligung des Spielers (Schalter, standardmässig aus). Keine Benutzernamen oder Benutzerpfade mitschicken. Zum Schluss: kurz erklären, was ich im Editor einstellen muss, und mit dem Testschlüssel eine Probemeldung «Probe aus dem Spiel» schicken, falls das geht.
```

### Unity

```text
Bau in dieses Unity-Projekt eine Meldefunktion für unser Entwicklerportal «Gildwerk» ein. Portal-Adresse: <PORTAL_URL>

Ziel: F8 im Spiel macht ein Bildschirmfoto (ScreenCapture) und öffnet ein kleines Fenster, in dem man einen Bug oder eine Idee meldet. Ist das Spiel noch nicht verbunden, führt F8 zuerst durch das Verbinden im Browser. Unbehandelte Ausnahmen (Application.logMessageReceived, LogType.Exception) gehen mit Kennung als Absturz ans Portal, wenn der Spieler das erlaubt hat.

Vorlage: Liegt dir integrations/unity/GildwerkReport.cs aus dem Gildwerk-Repo vor, übernimm sie (Assets/Scripts/), sonst schreib sie nach dieser Beschreibung neu (MonoBehaviour, UnityWebRequest, DontDestroyOnLoad). Setz die Komponente auf ein Objekt in der ersten Szene und trag portalUrl=<PORTAL_URL> ein. Nutzt das Projekt das neue Input System, die Taste damit abfragen. Gibt es schon eine eigene Oberfläche (UI Toolkit/uGUI), das Fenster dort einfügen statt OnGUI.

Schnittstelle des Portals (Basis <PORTAL_URL>/api/, Kopfzeile «X-Api-Key: <Schlüssel>» bei POST und PUT):
- POST game/report, JSON: title (3–160 Zeichen, Pflicht), description (bis 7000), steps, build (Name eines Builds im Portal, leer = neuster), severity (blocker|hoch|mittel|niedrig), area, system (Systemangaben, mehrzeilig, bis 2000), want="idea" (legt eine Idee statt eines Bugs an), kind="crash" + signature (bis 80 Zeichen) für Absturzberichte: gleiche Kennung = derselbe Bug, ein erledigter wird wieder geöffnet. Bei Abstürzen description höchstens 3000 Zeichen. Zu lange Felder werden mit Fehler 400 abgelehnt, also vorher kürzen. Antwort {id, known, reopened?, idea?, url?}.
- PUT bugs/<id>/files?name=<Dateiname>, roher Inhalt, Content-Type image/png|image/jpeg|image/webp|image/gif|text/plain, höchstens 12 MB: Bildschirmfoto oder Protokoll an den Bug hängen (nur wenn known nicht true ist; Ideen nehmen keine Anhänge).
- Verbinden ohne Schlüssel-Tippen: Das Spiel erzeugt einen zufälligen Hex-Code (32 Zeichen), öffnet im Browser <PORTAL_URL>/#/verbinden/<code>, der angemeldete Mensch bestätigt dort, das Spiel fragt alle 2 Sekunden GET game/link?code=<code> ab (ohne Schlüssel) bis {ready:true, key, name} und speichert key lokal beim Spieler. Bei 401/403 den Schlüssel löschen und neu verbinden lassen.
- Das Konto braucht im Portal die Seite «Bugs» mit Schreibrecht.

Regeln: Den Schlüssel <API_KEY> nur zum Testen verwenden (z. B. als Startparameter oder Umgebungsvariable), nie in den Quelltext, in Konfigurationsdateien im Repo oder in einen ausgelieferten Build schreiben. Automatische Absturzberichte nur mit Einwilligung des Spielers (Schalter, standardmässig aus). Keine Benutzernamen oder Benutzerpfade mitschicken. Zum Schluss: kurz erklären, was ich im Editor einstellen muss, und mit dem Testschlüssel eine Probemeldung «Probe aus dem Spiel» schicken, falls das geht.
```

### Godot 4

```text
Bau in dieses Godot-4-Projekt eine Meldefunktion für unser Entwicklerportal «Gildwerk» ein. Portal-Adresse: <PORTAL_URL>

Ziel: F8 im Spiel macht ein Bildschirmfoto des Viewports und öffnet ein kleines Fenster, in dem man einen Bug oder eine Idee meldet. Ist das Spiel noch nicht verbunden, führt F8 zuerst durch das Verbinden im Browser. Fehler lassen sich mit Kennung als Absturz melden (ab Godot 4.5 automatisch über einen eigenen Logger), wenn der Spieler das erlaubt hat.

Vorlage: Liegt dir integrations/godot/gildwerk_report.gd aus dem Gildwerk-Repo vor, übernimm sie, sonst schreib sie nach dieser Beschreibung neu (HTTPRequest, ConfigFile in user://). Als Autoload «GildwerkReport» eintragen und portal_url=<PORTAL_URL> setzen. Ist das Projekt C#-basiert, trotzdem GDScript für dieses Autoload verwenden.

Schnittstelle des Portals (Basis <PORTAL_URL>/api/, Kopfzeile «X-Api-Key: <Schlüssel>» bei POST und PUT):
- POST game/report, JSON: title (3–160 Zeichen, Pflicht), description (bis 7000), steps, build (Name eines Builds im Portal, leer = neuster), severity (blocker|hoch|mittel|niedrig), area, system (Systemangaben, mehrzeilig, bis 2000), want="idea" (legt eine Idee statt eines Bugs an), kind="crash" + signature (bis 80 Zeichen) für Absturzberichte: gleiche Kennung = derselbe Bug, ein erledigter wird wieder geöffnet. Bei Abstürzen description höchstens 3000 Zeichen. Zu lange Felder werden mit Fehler 400 abgelehnt, also vorher kürzen. Antwort {id, known, reopened?, idea?, url?}.
- PUT bugs/<id>/files?name=<Dateiname>, roher Inhalt, Content-Type image/png|image/jpeg|image/webp|image/gif|text/plain, höchstens 12 MB: Bildschirmfoto oder Protokoll an den Bug hängen (nur wenn known nicht true ist; Ideen nehmen keine Anhänge).
- Verbinden ohne Schlüssel-Tippen: Das Spiel erzeugt einen zufälligen Hex-Code (32 Zeichen), öffnet im Browser <PORTAL_URL>/#/verbinden/<code>, der angemeldete Mensch bestätigt dort, das Spiel fragt alle 2 Sekunden GET game/link?code=<code> ab (ohne Schlüssel) bis {ready:true, key, name} und speichert key lokal beim Spieler. Bei 401/403 den Schlüssel löschen und neu verbinden lassen.
- Das Konto braucht im Portal die Seite «Bugs» mit Schreibrecht.

Regeln: Den Schlüssel <API_KEY> nur zum Testen verwenden (z. B. als Startparameter oder Umgebungsvariable), nie in den Quelltext, in Konfigurationsdateien im Repo oder in einen ausgelieferten Build schreiben. Automatische Absturzberichte nur mit Einwilligung des Spielers (Schalter, standardmässig aus). Keine Benutzernamen oder Benutzerpfade mitschicken. Zum Schluss: kurz erklären, was ich im Editor einstellen muss, und mit dem Testschlüssel eine Probemeldung «Probe aus dem Spiel» schicken, falls das geht.
```

### Andere Engine

```text
Bau in dieses Spiel (Engine/Sprache: bitte selbst aus dem Projekt erkennen) eine Meldefunktion für unser Entwicklerportal «Gildwerk» ein. Portal-Adresse: <PORTAL_URL>

Ziel: Eine Taste (F8) macht ein Bildschirmfoto und öffnet ein kleines Fenster, in dem man einen Bug oder eine Idee meldet (Titel, Beschreibung, Häkchen «Idee», Häkchen «Bildschirmfoto und Protokoll mitschicken»). Ist das Spiel noch nicht verbunden, führt die Taste zuerst durch das Verbinden im Browser. Abstürze oder unbehandelte Fehler gehen mit einer Kennung ans Portal (MD5 aus Fehlermeldung und den obersten drei Zeilen der Aufrufliste, ohne Ziffern und Leerzeichen), wenn der Spieler das erlaubt hat. Systemangaben (Build, Betriebssystem, Prozessor, Grafikkarte, Auflösung) ins Feld system. Die Vorlagen für Unreal, Unity und Godot im Ordner integrations/ des Gildwerk-Repos zeigen den Ablauf.

Schnittstelle des Portals (Basis <PORTAL_URL>/api/, Kopfzeile «X-Api-Key: <Schlüssel>» bei POST und PUT):
- POST game/report, JSON: title (3–160 Zeichen, Pflicht), description (bis 7000), steps, build (Name eines Builds im Portal, leer = neuster), severity (blocker|hoch|mittel|niedrig), area, system (Systemangaben, mehrzeilig, bis 2000), want="idea" (legt eine Idee statt eines Bugs an), kind="crash" + signature (bis 80 Zeichen) für Absturzberichte: gleiche Kennung = derselbe Bug, ein erledigter wird wieder geöffnet. Bei Abstürzen description höchstens 3000 Zeichen. Zu lange Felder werden mit Fehler 400 abgelehnt, also vorher kürzen. Antwort {id, known, reopened?, idea?, url?}.
- PUT bugs/<id>/files?name=<Dateiname>, roher Inhalt, Content-Type image/png|image/jpeg|image/webp|image/gif|text/plain, höchstens 12 MB: Bildschirmfoto oder Protokoll an den Bug hängen (nur wenn known nicht true ist; Ideen nehmen keine Anhänge).
- Verbinden ohne Schlüssel-Tippen: Das Spiel erzeugt einen zufälligen Hex-Code (32 Zeichen), öffnet im Browser <PORTAL_URL>/#/verbinden/<code>, der angemeldete Mensch bestätigt dort, das Spiel fragt alle 2 Sekunden GET game/link?code=<code> ab (ohne Schlüssel) bis {ready:true, key, name} und speichert key lokal beim Spieler. Bei 401/403 den Schlüssel löschen und neu verbinden lassen.
- Das Konto braucht im Portal die Seite «Bugs» mit Schreibrecht.

Regeln: Den Schlüssel <API_KEY> nur zum Testen verwenden (z. B. als Startparameter oder Umgebungsvariable), nie in den Quelltext, in Konfigurationsdateien im Repo oder in einen ausgelieferten Build schreiben. Automatische Absturzberichte nur mit Einwilligung des Spielers (Schalter, standardmässig aus). Keine Benutzernamen oder Benutzerpfade mitschicken. Zum Schluss: kurz erklären, was ich im Editor einstellen muss, und mit dem Testschlüssel eine Probemeldung «Probe aus dem Spiel» schicken, falls das geht.
```

<!-- gw-statistik2 -->
## Spielzeit messen (Telemetrie)

Neben der Meldefunktion gibt es für jede Engine einen zweiten Baustein, der Sitzungen, Spielzeit, Builds, Plattformen und
Abstürze meldet: `unreal/GildwerkTelemetry.h/.cpp`, `unity/GildwerkTelemetry.cs`, `godot/gildwerk_telemetry.gd` und für eigene
Engines `generic/gildwerk_telemetry.py`. Anleitung: [`TELEMETRIE.md`](TELEMETRIE.md) (Deutsch) und [`TELEMETRY.md`](TELEMETRY.md) (English).
