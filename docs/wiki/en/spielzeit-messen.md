---
titel: Measuring play time
thema: spiel
reihenfolge: 3
kurz: A module in the game reports sessions, play time, builds, platforms and crashes to the statistics.
stichworte: play time, telemetry, session, heartbeat, crash, build, platform, Unreal, Unity, Godot, game key, privacy, events
---
How long is your game tested and played? The portal cannot see this from outside – the game reports it itself.
For this the developers build a small **module** into the game. The numbers appear under **Statistics › Game**,
on the [Cockpit](cockpit) and on the [Overview](uebersicht).

If the game does not report sessions yet but already reports finished **matches**, Statistics › Game shows the playtime from those matches
(per build, per player and per day). Platforms and crashes are added once the module is set up.

## Setting up

1. Open the [Connection](anbindung) page and expand the step **Set up measuring** (or the step «Set up measuring» in the
   [Setup wizard](einrichtungs-assistent#messen), step «Set up measuring» with three subtasks).
2. An admin creates the **game key** (if there is none yet).
3. Choose the engine (Unreal, Unity, Godot or your own engine) and give the ready **task** to your AI tool.
   It builds in the module and compiles.
4. **Send a probe (check the connection)** – from the browser; by hand with PowerShell under «For advanced users». The probe only shows «Connection checked».
5. Start the game, play a few minutes, quit. The session appears in the statistics – only then is the subtask «Play time from the game» done.

## What the module reports

| When | What |
|---|---|
| start | new session with build, version, platform and engine |
| every minute | heartbeat: played and open time, errors, matches |
| quit | end of the session |
| next start after a crash | the old session as **crash** |
| optional | events such as `level_start` or `boss_defeated` |

**Played** counts without pause and only while the window is active, **open** the whole time. Time comes from the computer's
clock: frame rate, slow motion and loading screens change nothing, gaps over 5 minutes (sleep mode) are not counted. After a
crash the time up to the last heartbeat counts. Trial sessions (`test`) do not count and can be shown with
**Show trial sessions**.

## No network and quitting

Reports go out in order. Without network they wait and go out later, across a restart too. On quit the module first writes
the end report to a file and then sends for at most 2 seconds; whatever does not arrive follows at the next start. The session
then shows as **ended** and keeps its real date: every report carries the start time of the session. Every event has its own
id; if it arrives twice, it counts once.

## Key and privacy

- Normal case: the key the player got when [connecting](spieler-verbinden). Play time then counts for them.
- Internal test builds: the restricted game key. Never put any other key into a game.
- Each module has a **telemetry** switch; off = nothing is sent from now on, waiting reports are deleted. The running session
  then stays «running»; on again = a new session. Ask the players first for public builds.
- Without a key the module sends nothing and stores nothing on disk. If the player links the game during play (F8), the
  reports of the running session are sent afterwards.
- Admins can switch game telemetry off per project under Statistics › Game.

## Notes per engine

- **Unreal:** add the modules `HTTP`, `Json`, `JsonUtilities`, `Slate` and `SlateCore` to the `Build.cs` (with the reporting
  feature also `InputCore` and `ImageCore`). In `Config/DefaultGame.ini` put the address **in quotes**:
  `PortalUrl="https://portal.example.com"` – without them Unreal reads `//` as a comment. The version comes from
  Project Settings › Description › Project Version.
- **Godot:** every way of quitting counts as a clean end, `get_tree().quit()` included.
- **Unity:** pause with `Time.timeScale = 0` or `SetPaused(true)`. The telemetry switch may already be set in `Awake`;
  the session then starts in `Start`.

> [!TIP]
> The exact interface is in `integrations/TELEMETRY.md` in the repo; it also has an example for your own engine.
> An example for `Build.cs` and `DefaultGame.ini` is in `integrations/unreal/GildwerkExample.Build.cs.txt`.
