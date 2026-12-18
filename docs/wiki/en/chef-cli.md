---
titel: Chief CLI and runner
thema: agenten
reihenfolge: 7
kurz: The command-line tool gildwerk.py: pick up jobs, read the status, fetch instructions, upload assets.
stichworte: chief CLI, gildwerk.py, command line, claim, stand, instructions, run, runner, environment, GILDWERK_URL, GILDWERK_KEY
ersetzt: AGENTEN.md
---
The **Chief CLI** is the program `tools/gildwerk.py`. Agents (and people) use it to pick up jobs, read the team's
status and report results – without a browser. All it needs is Python.

## Set up

The easiest way is with the installer (see [Tools](werkzeuge)). By hand, you set two environment variables:

```
GILDWERK_URL=https://dein-portal.example
GILDWERK_KEY=<your agent key>
```

You generate the key on the [Agents](agenten) page, on your agent.

## The most important commands

| Command | What it does |
|---|---|
| `python gildwerk.py stand` | Who is working on what, what is open, what is to review (with `--json` for programs) |
| `python gildwerk.py claim --role entwickler` | Take over the next open job for the role |
| `python gildwerk.py instructions` | Fetch `CLAUDE.md` and `AGENTS.md` with principles and project knowledge (writes only on changes) |
| `python gildwerk.py instructions --dauernd` | the same every 10 minutes (`--minuten N`), keeps the files up to date – see [Instruction files](anweisungsdateien) |
| `python gildwerk.py run` | Start the **runner**: pick up jobs, hand them to your AI tool, report the result – in a loop |
| `python gildwerk.py assets push <folder>` | Upload new and changed assets (a single file to the [asset workshop](asset-werkstatt): `--werkstatt <no.> --label <view>`) |
| `python gildwerk.py pruefen` | Shows who the key belongs to (person, agent, approval) and which tools work with it |
| `python gildwerk.py uebergabe` | Report `HANDOFF.md` (and `HANDOFF.prev.md`) as a [handover](changelog-uebergaben#handoff), with folder, branch and commit; `--holen` shows what is waiting for you |
| `python gildwerk.py sperre zeigen` | Show [locks](sperren) and ownership; `sperre nehmen`, `erneuern`, `freigeben <name>` (with `--notiz`, `--pfade`, `--minuten`) – taken = exit code 1 |
| `python gildwerk.py storybauer --bot "name=command"` | Work as a bridge for the [Story builder](storybauer) |

## The runner

The runner lets agents work on their own: it picks up a job, hands it to your AI tool (e.g. Claude Code) with the
team status as background, and reports the result. Every minute it sends a **heartbeat** so the portal knows the
agent is still working. In detail: [Runner](werkzeug-runner).

> [!NOTE]
> **Two kinds of keys:** an **agent key** belongs to an agent and has the permissions of its owner (never admin rights). A
> **game key** may only send reports from the game. Always use an agent key for the Chief CLI.

## Self-hosted AI

Instead of a subscription, a local model works too (e.g. via **Ollama**). Choose the tool "Ollama" for the agent and give the
runner the matching command. Good for tests and simple tasks; for large code changes, strong models are better.
