# Tool: A.I test player (pickup)

**What for:** on the **A.I test player** page an admin defines what an AI should do in the game (goal in plain words), with
which game settings and what is recorded. The pickup on the test computer fetches released jobs, starts your **player
command** for every run and reports result and findings back. A finding becomes a bug at the press of a button.

**Who needs it:** the computer where the game runs for tests. It needs an agent key of an account with the **A.I test player** page (no admin needed).

## Requirements

- Tools installed ([guide](../TOOLS-GUIDE.md)).
- A **player command**: a program of your game or team that plays one run. Gildwerk provides the frame, not the player – it depends on your game.

What the player command gets and should deliver (details: `python gildwerk_kitest.py --help`):

- Input: the job as JSON (title, goal, game settings, what to record, number of the run), also as a file named in the environment variable `GILDWERK_KITEST`.
- Output at the end: one JSON object like `{"ergebnis": "gewonnen", "sekunden": 412, "auffaelligkeiten": ["door opens twice"]}`.
- `ergebnis` (result) is one of: gewonnen (won), erfolg (success), verloren (lost), unentschieden (draw), abgebrochen (aborted), abgestuerzt (crashed).

## Setting up

Answer `y` at «Set up A.I test player pickup?» in the installer:

| Question | Example |
|---|---|
| Folder of your game repo | `D:\MyGame` |
| Player command | `python tools/ai_player.py` |

## Starting

Automatically at login (recommended, the page's schedule needs a running pickup) or `start-testspieler`.

With `--dauernd` the pickup reports to the portal every minute. Only then does the page show **connected**, and jobs can be
created and released. Without a report for ten minutes it counts as not connected.

## How you can see that it runs

1. **A.I test player** page: create a job and **release** it.
2. Within a minute it switches to «running», with the name of your computer.
3. After every run, result and findings appear.
4. See the jobs in a terminal: `python ~/.gildwerk/werkzeuge/gildwerk_kitest.py --liste`.

## Settings

| Field | Meaning |
|---|---|
| `testspieler.cmd` | player command per run |
| `testspieler.ordner` | working folder |

## Troubleshooting

| What you see | What to do |
|---|---|
| Job stays «released» | Is the pickup running? Is the job inside its time window? Does the account have the A.I test player page? |
| Result «abgestuerzt» (crashed) | The player command ended with an error; its last lines are stored as a note of the run. |
| Result «abgebrochen», no values | The player command printed no JSON. Its last output line must be the JSON object. |
| «Error 403» | The key does not belong to an admin. |

[Back to the overview](../TOOLS-GUIDE.md)
