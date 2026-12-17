---
titel: Connecting the game (Unreal, Unity, Godot)
thema: spiel
reihenfolge: 1
kurz: Report bugs, ideas and crashes straight from the game with the F8 key – with screenshot and log.
stichworte: game, Unreal, Unity, Godot, F8, reporting feature, crash, screenshot, game/report, game key, curl, prompt
---
With the **reporting feature**, testers report errors without leaving the game: press **F8**, describe briefly, send.
Screenshot and log are sent along automatically. The game reports crashes by itself on the next start.

## What it looks like for testers

1. Press **F8** in the game. The game takes a screenshot and opens a small window.
2. Enter a title and description. Tick **Idea** if it is a suggestion.
3. **Send**. The bug appears in the portal under [Bugs](bugs) right away (or the idea under [Game ideas](ideen)).

The first time, F8 guides you through **connecting**: the game opens the browser, the tester confirms with their account –
done. More on this under [Connecting players](spieler-verbinden).

## Building it in – the easy way

Gildwerk comes with templates for **Unreal Engine 5** (C++), **Unity** (2021.3 and later) and **Godot 4**, plus a ready-made
**job** (prompt) for AI tools such as Claude Code or Codex.

1. Open the robot menu at the top right and choose **Connection**.
2. Carry out the step **Create game key** and copy the key (for testing only).
3. In the step **Build the reporting feature into the game**, choose your engine and **Copy prompt**. Address and key are already filled in.
4. Paste the job into Claude Code or Codex **in your game's folder**. The AI builds in the template, compiles and fixes whatever doesn't fit.
5. Use the **test report** (PowerShell command on the same page) to check whether the portal accepts reports.
6. Start the game, press F8, send a bug. The Connection page ticks off the step by itself.

> [!NOTE]
> The templates are in the `integrations/` folder (Unreal, Unity, Godot). They are tested in Unreal 5.8 and 5.9, Godot 4.8
> and Unity 6000.7. They are starting points: every game is different, so it's best to have them built in via
> a job.

> [!WARNING]
> **Never** write the key into the source code, into a configuration file in the repository or into a shipped build.
> Players connect via the browser; the key in the job is only for the test report.

## What the game can send

| Report | What happens in the portal |
|---|---|
| **Bug** with title, description, steps, build, severity, system details | New bug; screenshot and log as attachments |
| **Idea** (`want: "idea"`) | New game idea |
| **Crash** (`kind: "crash"` with `signature`) | Same signature = same bug; further crashes are added as comments |
| **Play time** | Appears in the [Statistics](statistik) and in the [Cockpit](cockpit) |

## Trying it out with curl

In PowerShell (`curl.exe`), replace the address and key:

```
curl.exe -X POST "<PORTAL_URL>/api/game/report" -H "X-Api-Key: <API_KEY>" -H "Content-Type: application/json" --data-raw '{\"title\":\"Probe aus dem Spiel\",\"severity\":\"niedrig\"}'
```

In bash, macOS and Linux, leave out the backslashes before the quotation marks.

## Good to know

- Title 3–160 characters, description up to 7000 characters. The portal rejects fields that are too long (the templates shorten them beforehand).
- Images (PNG, JPEG, WebP, GIF) and text logs up to 12 MB per file.
- If the portal answers with 401 or 403, the key is invalid or the account lacks the permission "Edit bugs": connect again.
- Unreal: write `PortalUrl` in `Config/DefaultGame.ini` in quotes (`PortalUrl="https://…"`), otherwise Unreal reads `//` as
  a comment. The `Build.cs` needs `HTTP`, `Json`, `JsonUtilities`, `Slate`, `SlateCore`, `InputCore` and `ImageCore`; there is
  an example in `integrations/unreal/GildwerkExample.Build.cs.txt`.

## Measuring play time

Besides the reporting feature there is a second module that reports sessions, play time, builds, platforms and crashes.
How to build it in is described under [Measuring play time](spielzeit-messen).
