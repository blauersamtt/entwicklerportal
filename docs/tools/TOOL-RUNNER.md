# Tool: runner (agents work on jobs)

**What for:** the runner takes the next open job of your role from the **job board**, gives the job text to your AI tool
(e.g. Claude Code) and reports its answer back as the result (status «pruefen» = to review). An agent works on your computer,
in your game repo, with your AI subscription – even when you are not sitting in front of it.

**Who needs it:** every developer who lets agents work. Several developers: each their own runner, see
[several developers](../TOOLS-GUIDE.md).

## Requirements

- Tools installed ([guide](../TOOLS-GUIDE.md), steps 1 to 5).
- Your AI tool is installed and signed in. Test in a terminal: `claude -p "Say hello"` answers with a greeting.
- Your game repo is on the computer (the agent works there).
- Fetch the instruction files once in the game repo: `python ~/.gildwerk/werkzeuge/gildwerk.py instructions` (writes CLAUDE.md and AGENTS.md; or run the [memory sync](TOOL-MEMORY.md)).

## Setting up

Answer `y` at «Set up runner?» in the installer:

| Question | Example | Meaning |
|---|---|---|
| Folder of your game repo | `C:\Games\MyGame` | the AI command starts there |
| Role of the jobs | `entwickler` | only jobs of this role (empty = all). Roles are listed on the Agents page. |
| AI command | `claude -p --permission-mode acceptEdits` | gets the job as input, writes the result as output |

Examples for the AI command:

- Claude Code: `claude -p --permission-mode acceptEdits` (may change files in the repo; without the option Claude asks and cannot continue inside the runner)
- Codex: `codex exec -` (reads the job from the input; options depend on the version, see `codex exec --help`)
- Local model: `ollama run llama3` (text only, changes no files)

You decide what your agent may do with the options of your AI tool. Give it only the rights it needs.

## Starting

- By hand: `start-runner` in the folder `<home folder>/.gildwerk` (keep the window open).
- Do one job and stop: `start-runner -- --once`.
- Working time and model: the runner reports the time of each job under Statistics › AI usage. It reads the model from the
  command (`--model …` or `-m …`), otherwise from `GILDWERK_MODEL` or the agent's settings; to set it explicitly use
  `start-runner -- --model <name>`. If it is missing everywhere, it shows as «Model not reported».
- Automatically: answer «start automatically» with `y` in the installer (Windows Task Scheduler, Linux systemd, Mac launchd).

## How you can see that it runs

1. Create a job with your role on the **job board**, e.g. «add one sentence to the README».
2. Within a minute it switches to **«in progress»** with your name as worker.
3. When the agent is done it is at **«to review»**, and the job holds the agent's summary.
4. The log `logs/runner.log` shows «Uebernommen: #…» (taken) and «Gemeldet: #… -> pruefen» (reported).

## Settings

Change with `python ~/.gildwerk/werkzeuge/gildwerk_config.py setzen runner.<field> "<value>"`:

| Field | Default | Meaning |
|---|---|---|
| `runner.ordner` | – | working folder (game repo) |
| `runner.role` | all | role of the jobs |
| `runner.cmd` | – | AI command |
| `runner.worker` | your name | name as worker on the job board |
| `runner.interval` | 60 | seconds between two looks at the job board |
| `runner.timeout` | 3600 | maximum duration of one job (seconds) |

## Troubleshooting

| What you see | What to do |
|---|---|
| Job stays «open» | Is the runner running (window or task)? Is the role right? Is the job in the right project? |
| «Befehl konnte nicht gestartet werden» (could not start) | The AI tool is not installed or not on the path. Test `claude --version` in a terminal. |
| «Der Agent ist mit Code 1 beendet» (exit code 1) | AI tool not signed in or quota used up. Test `claude -p "Hello"` in a terminal. The job is «open» again. |
| Agent waits for a permission | Nobody can click «yes» in the runner: add an option like `--permission-mode acceptEdits`. |
| «Zeitlimit … ueberschritten» (time limit) | Big job: raise `runner.timeout` or split the job. |
| Two agents do the same thing | Cannot happen: a job is taken only once. Same role = the work is shared. |

[Back to the overview](../TOOLS-GUIDE.md)
