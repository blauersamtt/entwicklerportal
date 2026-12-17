# Gildwerk – measuring play time (telemetry)

The modules in this folder measure how long the game runs and is played and report it to the portal. This feeds
**Statistics › Game** (sessions, play time, players, builds, platforms, crashes, events), the tiles on Cockpit and Overview,
and the play time per person in **Statistics › Team & roles**.

| Engine | File | Setup |
|---|---|---|
| Unreal Engine 5 | `unreal/GildwerkTelemetry.h` and `.cpp` | Subsystem (starts by itself). `Build.cs`: modules `HTTP`, `Json`, `JsonUtilities`. Functions also in Blueprints. Settings in `Config/DefaultGame.ini` under `[Gildwerk]`. |
| Unity 2019.4+ | `unity/GildwerkTelemetry.cs` | Put the component on an object of the first scene. Plain C# 5. |
| Godot 4 | `godot/gildwerk_telemetry.gd` | Add as Autoload «GildwerkTelemetry». |
| Other engine | `generic/gildwerk_telemetry.py` | Example in Python (standard library only); the same calls work with any HTTP client. |

The modules are not compiled in an engine. The easiest way is to have them built in by a task (Portal › Integration ›
Set up measuring shows the ready task); the AI tool then compiles in your project and fixes what does not fit.

## What is reported

| When | Call | State |
|---|---|---|
| game start | `POST <PORTAL>/api/game/session` | `state: "start"` |
| every minute | `POST <PORTAL>/api/game/session` | `state: "beat"` (heartbeat) |
| clean quit | `POST <PORTAL>/api/game/session` | `state: "end"` |
| next start after a crash | `POST <PORTAL>/api/game/session` | `state: "crash"` for the old session (marker file was still there) |
| optional | `POST <PORTAL>/api/game/events` | `{"session": …, "events": [{"name": "level_start", "value": 1}]}` |

Fields of `game/session`: `session` (random id per session), `seconds` (played, without pause and background),
`open_seconds` (game open), `build`, `version`, `platform`, `engine`, `errors` (error count), `matches` (match count),
`player` (display name, optional), `test` (`true` = trial run, not counted in the statistics). Header `X-Api-Key`, with several
projects `X-K9-Project`. Events: at most 50 per call, name 1–40 characters of letters, digits and `_ . : -`.

Without network the modules put the reports into a queue (at most 200 entries) and send them with the next successful call.
If the portal answers with 4xx, the report is dropped (wrong data does not get better).

## Key

1. **Normal case:** the player links the game once (F8 › connect to portal). The module uses the same key that
   `GildwerkReport` stored. Play time then counts for that person.
2. **Internal test builds:** the restricted **game key** of the project (Portal › Integration › Game key) may be in the
   configuration. It can only report, not read and not change anything.

Never put any other key into a game – no admin, agent or personal key.

## Privacy

Each module has a switch (`SetTelemetryEnabled` / `SetEnabled` / `set_enabled`). Off = nothing is sent, the queue is deleted.
For public builds put the switch into the options menu and ask the players first (`TelemetryDefault=False`).
The portal itself can switch telemetry off per project (Statistics › Game, admins only); then it stores nothing anymore.
No screenshots, no input and no system data other than platform, build and version are reported.

## Try it

```
python generic/gildwerk_telemetry.py --url <PORTAL_URL> --key <GAME_KEY> --seconds 90 --test
```

Then in the portal: Statistics › Game, switch on «Show trial sessions».
