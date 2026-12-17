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

## Setting up

1. Open the [Connection](anbindung) page and expand the step **Set up measuring** (or the step «Set up measuring» in the
   [Setup wizard](projekte#einrichtungs-assistent)).
2. An admin creates the **game key** (if there is none yet).
3. Choose the engine (Unreal, Unity, Godot or your own engine) and give the ready **task** to your AI tool.
   It builds in the module and compiles.
4. **Send a trial session** – from the browser or with curl. The checklist shows what already arrives.
5. Start the game, play a few minutes, quit. The session appears in the statistics.

## What the module reports

| When | What |
|---|---|
| start | new session with build, version, platform and engine |
| every minute | heartbeat: played and open time, errors, matches |
| quit | end of the session |
| next start after a crash | the old session as **crash** |
| optional | events such as `level_start` or `boss_defeated` |

**Played** counts without pause and background, **open** the whole time. Without network the module keeps the reports and
sends them later. Trial sessions (`test`) do not count and can be shown with **Show trial sessions**.

## Key and privacy

- Normal case: the key the player got when [connecting](spieler-verbinden). Play time then counts for them.
- Internal test builds: the restricted game key. Never put any other key into a game.
- Each module has a **telemetry** switch; off = nothing is sent. Ask the players first for public builds.
- Admins can switch game telemetry off per project under Statistics › Game.

> [!TIP]
> The exact interface is in `integrations/TELEMETRY.md` in the repo; it also has an example for your own engine.
