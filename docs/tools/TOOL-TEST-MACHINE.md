# Tool: test rig live

**What for:** starts a test run (e.g. your game with test or performance options) and shows it live on the **Test rig**
page: status, duration, frames per second, units, stalls and counted errors. At the end it reports «fertig» (done),
«fehler» (error) or «abgebrochen» (aborted).

**Who needs it:** whoever runs performance or endurance tests. It needs an agent key of an account with the **Test rig** page (no admin needed).

## Requirements

- Tools installed ([guide](../TOOLS-GUIDE.md)).
- Your game (or test program) writes measurements to its output or a log file, one line per measurement, e.g.:

```
PERF t=30 fps=58.5 units=120 stalls=0
```

Recognised are `t` (seconds since start), `fps`, `units` or `einheiten`, `stalls` or `haenger`, also as a JSON line
`{"t": 30, "fps": 58.5}`. An own format works with `--muster` (regex with named groups). Lines containing «fatal»,
«error» and «warning» are counted too.

## Setting up

Answer `y` at «Set up test rig live?» in the installer:

| Question | Example |
|---|---|
| Folder the test runs in | `D:\Builds\MyGame` |
| Command that starts a test run | `MyGame.exe -benchmark -quit=300` |
| Log file with measurements | empty (then the command's output) or `D:\Builds\MyGame\Saved\Logs\game.log` |

## Starting

Every start is one run: `start-testrechner`. Try it without reporting to the portal: `start-testrechner -- --dry-run`.
More options (directly with Python):

```
python ~/.gildwerk/werkzeuge/gildwerk_testrechner.py lauf --cmd "MyGame.exe -benchmark" --name night1 --soll 300
python ~/.gildwerk/werkzeuge/gildwerk_testrechner.py liste
python ~/.gildwerk/werkzeuge/gildwerk_testrechner.py auswerten game.log
```

Own scripts can also report single steps: `melden --name night1 --status laeuft` and `probe --name night1 --t 30 --fps 60`.

## How you can see that it runs

1. Open the **Test rig** page: the run is at the top with status «running».
2. New measurements arrive every ten seconds (frames per second curve).
3. At the end it shows «done» (exit code 0 and no «fatal» line) or «error», with duration and error counts.

## Settings

| Field | Meaning |
|---|---|
| `testrechner.cmd` | command of the test run |
| `testrechner.ordner` | working folder |
| `testrechner.log` | follow this log file instead of the output |
| `testrechner.muster` | own format of the measurements (regex) |
| `testrechner.soll` | planned duration in seconds (progress display) |
| `testrechner.zeit` | stop after this many seconds at the latest |
| `testrechner.paket`, `testrechner.build` | details of the tested package |

## Troubleshooting

| What you see | What to do |
|---|---|
| Run does not show in the portal | Does the account have the Test rig page? Run `start-pruefen`. With `--dry-run` nothing is reported on purpose. |
| «Portal: reports switched off for this run» | The connection was lost; the test still runs to the end, the result is shown in the window. |
| No measurements | Does the game write lines with `fps=`? Check with `auswerten <file>`. Is the log file where you said? |
| «--name: letters, digits …» | Name of the run without spaces or special characters. |

[Back to the overview](../TOOLS-GUIDE.md)
