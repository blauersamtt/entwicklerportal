# Gildwerk – measuring play time (telemetry)

The modules in this folder measure how long the game runs and is played and report it to the portal. This feeds
**Statistics › Game** (sessions, play time, players, builds, platforms, crashes, events), the tiles on Cockpit and Overview,
and the play time per person in **Statistics › Team & roles**.

| Engine | File | Setup |
|---|---|---|
| Unreal Engine 5 | `unreal/GildwerkTelemetry.h` and `.cpp` | Subsystem (starts by itself). `Build.cs`: modules `HTTP`, `Json`, `JsonUtilities`, `Slate`, `SlateCore` (with `GildwerkReport` also `InputCore`, `ImageCore`; example in `unreal/GildwerkExample.Build.cs.txt`). Functions also in Blueprints. Settings in `Config/DefaultGame.ini` under `[Gildwerk]`, the address **in quotes**: `PortalUrl="https://…"`. The version comes from Project Settings › Description › Project Version. |
| Unity 2019.4+ | `unity/GildwerkTelemetry.cs` | Put the component on an object of the first scene. Plain C# 5. |
| Godot 4 | `godot/gildwerk_telemetry.gd` | Add as Autoload «GildwerkTelemetry». Every way of quitting counts as a clean end, `get_tree().quit()` included. |
| Other engine | `generic/gildwerk_telemetry.py` | Example in Python (standard library only); the same calls work with any HTTP client. |

Tested (December 2026): Unreal 5.8 and 5.9 (editor with `-game` and a packaged Development game from 5.8), Godot 4.8,
Unity 6000.7 (Windows player) and the Python example.
The easiest way is to have the modules built in by a task (Portal › Integration › Set up measuring shows the ready task); the
AI tool then compiles in your project and fixes what does not fit.

> **Unreal:** `PortalUrl` must be in quotes. Without them Unreal reads `//` as a comment and keeps only `https:`. The modules
> then read the line from `DefaultGame.ini` themselves and log a warning (`LogGildwerkTelemetry`, `LogGildwerk`), but other
> tools see the wrong value.

## What is reported

| When | Call | State |
|---|---|---|
| game start | `POST <PORTAL>/api/game/session` | `state: "start"` |
| every minute | `POST <PORTAL>/api/game/session` | `state: "beat"` (heartbeat) |
| clean quit | `POST <PORTAL>/api/game/session` | `state: "end"` |
| next start after a crash | `POST <PORTAL>/api/game/session` | `state: "crash"` for the old session (marker file was still there) |
| optional | `POST <PORTAL>/api/game/events` | `{"session": …, "events": [{"name": "level_start", "value": 1}]}` |

Fields of `game/session`: `session` (random id per session), `seconds` (played, without pause and background),
`open_seconds` (game open), `build`, `version` (version of the game, not of the engine), `platform`, `engine`, `errors`
(error count), `matches` (match count), `player` (display name, optional), `test` (`true` = trial run, not counted in the
statistics). Header `X-Api-Key`, with several projects `X-K9-Project`. Events: at most 50 per call, name 1–40 characters of
letters, digits and `_ . : -`.

New and optional (older games keep working unchanged):

- `started` in `game/session`: start of the session in UTC, e.g. `"2026-12-17T09:30:00Z"`. If a report is sent later from
  the queue, the session still counts on the right day. Without it, the portal uses "now minus `open_seconds`" as before.
  Alternatively `age_s`: how many seconds the report waited in the queue. The portal only accepts plausible values (at
  most 30 days back, not in the future).
- `id` per event in `game/events` (6–64 characters of letters, digits and `_ . : -`, e.g. a UUID): sent twice (say after a
  timeout), it is counted once. The answer reports `duplicates`.

All modules (Unreal, Unity, Godot and the Python example `generic/gildwerk_telemetry.py`) send both. If your game has an
older version of a module, simply replace it with the new one; nothing else changes.

## Measuring time

The modules measure with the computer's clock, not with frames or game time factors: frame rate, slow motion (`timeScale`,
`time_scale`, time dilation) and loading screens change nothing. **Played** only counts while the window is active and the game
is not paused (Unreal: `SetPaused` or a paused world; Unity: `Time.timeScale = 0` or `SetPaused`; Godot: `get_tree().paused`
or `set_paused`). **Open** counts the whole time. Gaps over 5 minutes (sleep mode, debugger) are not counted at all. A crash
reports the time up to the last heartbeat.

## Quitting and no network

Reports go out in order, one after another; a report never overtakes an older one. Without network they wait (at most 200)
and are retried every 15 seconds; as soon as a report does not arrive they are also kept in a file (Unreal `Saved/Gildwerk/queue.jsonl`,
Unity and Godot `gildwerk_queue.jsonl` in the game's user folder).

On quit the module **first writes** the end report and everything waiting **to the file** and then tries to send for at most
2 seconds. What arrives is removed from the file again; the rest goes out at the next start. The session is then closed
properly as ended, not as running or crashed.

If the portal answers with 4xx, the report is dropped (wrong data does not get better). With 429 and 5xx it is retried later.

Godot: the module detects every clean quit by itself (closing the window, `get_tree().quit()`, the docs pattern
`get_tree().root.propagate_notification(NOTIFICATION_WM_CLOSE_REQUEST)`). It no longer changes `auto_accept_quit`, so your own
«Really quit?» dialog keeps working.

## Key

1. **Normal case:** the player links the game once (F8 › connect to portal). The module uses the same key that
   `GildwerkReport` stored. Play time then counts for that person.
2. **Internal test builds:** the restricted **game key** of the project (Portal › Integration › Game key) may be in the
   configuration. It can only report, not read and not change anything.

Never put any other key into a game – no admin, agent or personal key.

Without a key the module sends nothing and writes no queue to disk. The reports of the running session wait in memory: if the
player links the game during play (F8) or the key arrives later, start, events and heartbeats go out in the right order.

## Privacy

Each module has a switch (`SetTelemetryEnabled` / `SetEnabled` / `set_enabled`). Off = nothing is sent from now on, queue and
marker file are deleted. The running session then gets no end report and stays «running» in the portal. On = a new session
right away. For public builds put the switch into the options menu and ask the players first (`TelemetryDefault=False`).
The portal itself can switch telemetry off per project (Statistics › Game, admins only); then it stores nothing anymore.
No screenshots, no input and no system data other than platform, build and version are reported.

## Good to know

- If a report arrives late (no network), the session keeps its real start date (`started`). Only older versions of the
  modules without `started` end up on the day of arrival.
- If a request takes longer than 10 seconds (e.g. while loading), it may arrive twice. That does no harm for sessions, and
  events still count only once thanks to their `id`.

## Try it

```
python generic/gildwerk_telemetry.py --url <PORTAL_URL> --key <GAME_KEY> --seconds 90 --test
```

Then in the portal: Statistics › Game, switch on «Show trial sessions».
