**English** · [Deutsch](README.de.md)

# Gildwerk – connecting the game

Ready-made templates that let a game send bugs, ideas and crashes straight to the portal: press F8 in the game, screenshot,
short text, send. The game connects once to the player's account through the browser; nobody has to type a key.

| Folder | Contents |
|---|---|
| `unreal/` | `GildwerkReport.h` and `.cpp`: subsystem for Unreal Engine 5 (C++, FHttpModule, Slate window). The `Build.cs` needs the modules `HTTP`, `Json`, `JsonUtilities`, `Slate`, `SlateCore`, `InputCore`, `ImageCore`. Settings in `Config/DefaultGame.ini` under `[Gildwerk]`. |
| `unity/` | `GildwerkReport.cs`: component for Unity 2021.3 and newer (UnityWebRequest, ScreenCapture, window with OnGUI). |
| `godot/` | `gildwerk_report.gd`: autoload for Godot 4 (HTTPRequest, viewport image, window built from standard nodes). |
| `prompts.json` | The prompts below as data; the portal shows them with address and key filled in. |

**Important:** Tested (December 2026) in Unreal 5.8 and 5.9 (editor and packaged game), Godot 4.8 and Unity 6000.7
(Windows player). Every game is different: the easiest way is to have them built in with a prompt (below); Claude Code or Codex
then compiles in your own project and fixes what does not fit. An example of the Unreal `Build.cs` and `DefaultGame.ini` is in
`unreal/GildwerkExample.Build.cs.txt`. Unreal: always write `PortalUrl` in `DefaultGame.ini` in quotes.

## API

The base is `<PORTAL_URL>/api/`. POST and PUT need the header `X-Api-Key: <API_KEY>` (equivalent: `Authorization: Bearer <API_KEY>`).
The account needs the page «Bugs» with write access.

| Call | Fields | Response |
|---|---|---|
| `POST game/report` (JSON) | `title` 3–160 characters, required · `description` up to 7000 · `steps` up to 8000 · `build` name of a build in the portal (empty or unknown = latest) · `severity` `blocker`, `hoch`, `mittel`, `niedrig` (blocker, high, medium, low) · `area` up to 40 · `system` system information, several lines, up to 2000 · `want: "idea"` creates an idea instead of a bug · `kind: "crash"` with `signature` (up to 80): same signature = same bug, a closed one is reopened | `{id, known, url}` · idea: `{id, idea: true, known: false, url}` · known crash: `{id, known: true, reopened}` (without `url`) |
| `PUT bugs/<id>/files?name=<file>` (raw body) | `Content-Type` `image/png`, `image/jpeg`, `image/webp`, `image/gif` or `text/plain`, at most 12 MB | `{id}` |
| `GET game/link?code=<code>` (without key) | Code of 24–64 hex characters | `{ready: false}` or once `{ready: true, key, name}` |
| Browser: `<PORTAL_URL>/#/verbinden/<code>` | The signed-in person presses «Connect» | The portal creates a key «Spiel» (an earlier game key of the same account is replaced) |

Good to know:

- Fields that are too long are **not shortened but rejected with error 400**. The templates shorten them first.
- For crashes, keep `description` to at most **3000** characters: if the crash is already known, the portal adds the text as a comment, and comments take only 3000.
- `signature` only counts together with `kind: "crash"`. Without its own `severity`, a crash gets «hoch» (high), otherwise «mittel» (medium).
- Ideas do not take attachments yet; the templates send screenshot and log only with bugs.
- A confirmed connection code can be picked up for 15 minutes; after that you have to connect again.
- If the portal answers with 401 or 403, the key is invalid or the account lacks the permission: delete the key and connect again.

## Trying it with curl

In PowerShell (`curl.exe`, not `curl`):

```powershell
# Report a bug
curl.exe -X POST "<PORTAL_URL>/api/game/report" -H "X-Api-Key: <API_KEY>" -H "Content-Type: application/json" --data-raw '{\"title\":\"Probe aus dem Spiel\",\"description\":\"Testmeldung per curl\",\"severity\":\"niedrig\"}'

# Report an idea
curl.exe -X POST "<PORTAL_URL>/api/game/report" -H "X-Api-Key: <API_KEY>" -H "Content-Type: application/json" --data-raw '{\"title\":\"Karte zum Ausdrucken\",\"want\":\"idea\"}'

# Report a crash (same signature = same bug)
curl.exe -X POST "<PORTAL_URL>/api/game/report" -H "X-Api-Key: <API_KEY>" -H "Content-Type: application/json" --data-raw '{\"title\":\"Absturz: Zugriff auf null\",\"kind\":\"crash\",\"signature\":\"probe-123\"}'

# Attach a screenshot to bug 42
curl.exe -X PUT "<PORTAL_URL>/api/bugs/42/files?name=bildschirmfoto.png" -H "X-Api-Key: <API_KEY>" -H "Content-Type: image/png" --data-binary "@bildschirmfoto.png"

# Check a connect code (no key needed)
curl.exe "<PORTAL_URL>/api/game/link?code=0123456789abcdef0123456789abcdef"
```

This applies to Windows PowerShell 5.1. In PowerShell 7.3 and newer, in bash and on macOS/Linux, leave out the backslashes: `'{"title":...}'`. In the Command Prompt (cmd) you write `"{\"title\":...}"`.

## Having it built in with a prompt

Copy the matching prompt, replace `<PORTAL_URL>` and `<API_KEY>` (the portal shows the prompts already filled in) and
paste it into Claude Code or Codex in the game's folder. The key is only needed for the test report; in the game itself
every player connects through the browser.

### Unreal Engine 5

```text
Build a reporting feature for our portal "Gildwerk" into this Unreal Engine project (UE5, C++). Portal address: <PORTAL_URL>

Goal: F8 in the game takes a screenshot and opens a small window in which you report a bug or an idea. If the game is not connected yet, F8 first walks through connecting in the browser. Crashes of the last session (Saved/Crashes/*/CrashContext.runtime-xml) are sent to the portal with a crash signature on the next start.

Template: if you have the files integrations/unreal/GildwerkReport.h and .cpp from the Gildwerk repo, adopt them as a UGameInstanceSubsystem in the game module (add the module's API macro); otherwise write them anew from this description. Add the modules HTTP, Json, JsonUtilities, Slate, SlateCore, InputCore and ImageCore in the Build.cs. Settings in Config/DefaultGame.ini, section [Gildwerk]: PortalUrl="<PORTAL_URL>" (with quotes, otherwise Unreal reads // as a comment and keeps only https:), BuildLabel, Hotkey=F8, AutoSendCrashes=False. Then compile the project and fix the errors.

Portal API (base <PORTAL_URL>/api/, header "X-Api-Key: <key>" for POST and PUT):
- POST game/report, JSON: title (3–160 characters, required), description (up to 7000), steps, build (name of a build in the portal, empty = latest), severity (blocker|hoch|mittel|niedrig, i.e. blocker/high/medium/low), area, system (system information, several lines, up to 2000), want="idea" (creates an idea instead of a bug), kind="crash" + signature (up to 80 characters) for crash reports: the same signature = the same bug, a closed one is reopened. For crashes, description at most 3000 characters. Fields that are too long are rejected with error 400, so shorten them first. Answer {id, known, reopened?, idea?, url?}.
- PUT bugs/<id>/files?name=<file name>, raw body, Content-Type image/png|image/jpeg|image/webp|image/gif|text/plain, at most 12 MB: attach a screenshot or log to the bug (only if known is not true; ideas take no attachments).
- Connecting without typing a key: the game creates a random hex code (32 characters), opens <PORTAL_URL>/#/verbinden/<code> in the browser, the signed-in person confirms there, and the game polls GET game/link?code=<code> every 2 seconds (without a key) until {ready:true, key, name}, then stores the key locally on the player's machine. On 401/403 delete the key and let the player connect again.
- The account needs the page "Bugs" with write access in the portal.

Rules: use the key <API_KEY> only for testing (for example as a launch parameter or environment variable); never write it into the source code, into configuration files in the repo or into a shipped build. Automatic crash reports only with the player's consent (a switch, off by default). Do not send user names or user paths. At the end: briefly explain what I have to set in the editor and, if possible, send a test report "Test from the game" with the test key.
```

### Unity

```text
Build a reporting feature for our portal "Gildwerk" into this Unity project. Portal address: <PORTAL_URL>

Goal: F8 in the game takes a screenshot (ScreenCapture) and opens a small window in which you report a bug or an idea. If the game is not connected yet, F8 first walks through connecting in the browser. Unhandled exceptions (Application.logMessageReceived, LogType.Exception) are sent to the portal as a crash with a signature if the player has allowed it.

Template: if you have integrations/unity/GildwerkReport.cs from the Gildwerk repo, adopt it (Assets/Scripts/); otherwise write it anew from this description (MonoBehaviour, UnityWebRequest, DontDestroyOnLoad). Put the component on an object in the first scene and enter portalUrl=<PORTAL_URL>. If the project uses the new Input System, read the key with it. If there is already a UI of its own (UI Toolkit/uGUI), add the window there instead of OnGUI.

Portal API (base <PORTAL_URL>/api/, header "X-Api-Key: <key>" for POST and PUT):
- POST game/report, JSON: title (3–160 characters, required), description (up to 7000), steps, build (name of a build in the portal, empty = latest), severity (blocker|hoch|mittel|niedrig, i.e. blocker/high/medium/low), area, system (system information, several lines, up to 2000), want="idea" (creates an idea instead of a bug), kind="crash" + signature (up to 80 characters) for crash reports: the same signature = the same bug, a closed one is reopened. For crashes, description at most 3000 characters. Fields that are too long are rejected with error 400, so shorten them first. Answer {id, known, reopened?, idea?, url?}.
- PUT bugs/<id>/files?name=<file name>, raw body, Content-Type image/png|image/jpeg|image/webp|image/gif|text/plain, at most 12 MB: attach a screenshot or log to the bug (only if known is not true; ideas take no attachments).
- Connecting without typing a key: the game creates a random hex code (32 characters), opens <PORTAL_URL>/#/verbinden/<code> in the browser, the signed-in person confirms there, and the game polls GET game/link?code=<code> every 2 seconds (without a key) until {ready:true, key, name}, then stores the key locally on the player's machine. On 401/403 delete the key and let the player connect again.
- The account needs the page "Bugs" with write access in the portal.

Rules: use the key <API_KEY> only for testing (for example as a launch parameter or environment variable); never write it into the source code, into configuration files in the repo or into a shipped build. Automatic crash reports only with the player's consent (a switch, off by default). Do not send user names or user paths. At the end: briefly explain what I have to set in the editor and, if possible, send a test report "Test from the game" with the test key.
```

### Godot 4

```text
Build a reporting feature for our portal "Gildwerk" into this Godot 4 project. Portal address: <PORTAL_URL>

Goal: F8 in the game takes a screenshot of the viewport and opens a small window in which you report a bug or an idea. If the game is not connected yet, F8 first walks through connecting in the browser. Errors can be reported as a crash with a signature (from Godot 4.5 automatically through a logger of its own) if the player has allowed it.

Template: if you have integrations/godot/gildwerk_report.gd from the Gildwerk repo, adopt it; otherwise write it anew from this description (HTTPRequest, ConfigFile in user://). Register it as the autoload "GildwerkReport" and set portal_url=<PORTAL_URL>. If the project is based on C#, still use GDScript for this autoload.

Portal API (base <PORTAL_URL>/api/, header "X-Api-Key: <key>" for POST and PUT):
- POST game/report, JSON: title (3–160 characters, required), description (up to 7000), steps, build (name of a build in the portal, empty = latest), severity (blocker|hoch|mittel|niedrig, i.e. blocker/high/medium/low), area, system (system information, several lines, up to 2000), want="idea" (creates an idea instead of a bug), kind="crash" + signature (up to 80 characters) for crash reports: the same signature = the same bug, a closed one is reopened. For crashes, description at most 3000 characters. Fields that are too long are rejected with error 400, so shorten them first. Answer {id, known, reopened?, idea?, url?}.
- PUT bugs/<id>/files?name=<file name>, raw body, Content-Type image/png|image/jpeg|image/webp|image/gif|text/plain, at most 12 MB: attach a screenshot or log to the bug (only if known is not true; ideas take no attachments).
- Connecting without typing a key: the game creates a random hex code (32 characters), opens <PORTAL_URL>/#/verbinden/<code> in the browser, the signed-in person confirms there, and the game polls GET game/link?code=<code> every 2 seconds (without a key) until {ready:true, key, name}, then stores the key locally on the player's machine. On 401/403 delete the key and let the player connect again.
- The account needs the page "Bugs" with write access in the portal.

Rules: use the key <API_KEY> only for testing (for example as a launch parameter or environment variable); never write it into the source code, into configuration files in the repo or into a shipped build. Automatic crash reports only with the player's consent (a switch, off by default). Do not send user names or user paths. At the end: briefly explain what I have to set in the editor and, if possible, send a test report "Test from the game" with the test key.
```

### Other engine

```text
Build a reporting feature for our portal "Gildwerk" into this game (engine/language: please work it out from the project). Portal address: <PORTAL_URL>

Goal: a key (F8) takes a screenshot and opens a small window in which you report a bug or an idea (title, description, tick box "idea", tick box "send screenshot and log"). If the game is not connected yet, the key first walks through connecting in the browser. Crashes or unhandled errors are sent to the portal with a signature (MD5 of the error message and the top three lines of the call stack, without digits and spaces) if the player has allowed it. System information (build, operating system, processor, graphics card, resolution) goes into the field system. The templates for Unreal, Unity and Godot in the folder integrations/ of the Gildwerk repo show the flow.

Portal API (base <PORTAL_URL>/api/, header "X-Api-Key: <key>" for POST and PUT):
- POST game/report, JSON: title (3–160 characters, required), description (up to 7000), steps, build (name of a build in the portal, empty = latest), severity (blocker|hoch|mittel|niedrig, i.e. blocker/high/medium/low), area, system (system information, several lines, up to 2000), want="idea" (creates an idea instead of a bug), kind="crash" + signature (up to 80 characters) for crash reports: the same signature = the same bug, a closed one is reopened. For crashes, description at most 3000 characters. Fields that are too long are rejected with error 400, so shorten them first. Answer {id, known, reopened?, idea?, url?}.
- PUT bugs/<id>/files?name=<file name>, raw body, Content-Type image/png|image/jpeg|image/webp|image/gif|text/plain, at most 12 MB: attach a screenshot or log to the bug (only if known is not true; ideas take no attachments).
- Connecting without typing a key: the game creates a random hex code (32 characters), opens <PORTAL_URL>/#/verbinden/<code> in the browser, the signed-in person confirms there, and the game polls GET game/link?code=<code> every 2 seconds (without a key) until {ready:true, key, name}, then stores the key locally on the player's machine. On 401/403 delete the key and let the player connect again.
- The account needs the page "Bugs" with write access in the portal.

Rules: use the key <API_KEY> only for testing (for example as a launch parameter or environment variable); never write it into the source code, into configuration files in the repo or into a shipped build. Automatic crash reports only with the player's consent (a switch, off by default). Do not send user names or user paths. At the end: briefly explain what I have to set in the editor and, if possible, send a test report "Test from the game" with the test key.
```

<!-- gw-statistik2 -->
## Measuring play time (telemetry)

Besides the reporting feature, there is a second module for every engine that reports sessions, play time, builds, platforms and
crashes: `unreal/GildwerkTelemetry.h/.cpp`, `unity/GildwerkTelemetry.cs`, `godot/gildwerk_telemetry.gd` and, for your own
engines, `generic/gildwerk_telemetry.py`. Guide: [`TELEMETRY.md`](TELEMETRY.md) (English) and [`TELEMETRIE.md`](TELEMETRIE.md) (Deutsch).
