# Tool: memory sync

**What for:** agents remember things in files: CLAUDE.md and AGENTS.md in the repo, the memory of Claude Code
(`~/.claude/projects/<repo>/memory`) and further folders. The sync keeps these files equal to the **A.I Memory** page in
the portal – in both directions. All agents in the team know the same, and people can read and correct the memory in the
portal.

**Who needs it:** every developer with agents. It needs an agent key of an account with the **Memory** page (no admin needed).

## How it syncs

- Changed only on the computer: goes to the portal.
- Changed only in the portal: is written on the computer; the old file is saved to `~/.gildwerk/memory-sicherung/` first.
- Changed on both sides: the computer wins, the portal keeps its version in the history.
- Files created in the portal appear on the computer.

## Setting up

Answer `y` at «Set up memory sync?» in the installer and give the **folder of your game repo**.

## Starting

Automatically at login (syncs every minute) or `start-memory`. Only show which files belong to it:
`python ~/.gildwerk/werkzeuge/gildwerk_memory.py --repo <folder> --zeigen`.

## How you can see that it runs

1. Open the **A.I Memory** page: your files are there (folders «Repo», «Claude»).
2. Change a file in the portal: within a minute the change is in the file on your computer.
3. The log `logs/memory.log` lists the files taken over.

## Settings

| Field | Meaning |
|---|---|
| `memory.repo` | folder of the game repo |
| `memory.ordner_extra` | further folders as `NAME=FOLDER`, separated by `;`, e.g. `Cursor=.cursor/rules` |
| `memory.ohne_claude` | `1` = do not sync the memory of Claude Code |

## Troubleshooting

| What you see | What to do |
|---|---|
| Folder «Claude» missing | Claude Code has not created a memory for this repo folder yet; it comes by itself. |
| My change in the portal was overwritten | The file was changed on the computer at the same time; the portal version is in the file's history. |
| Get an old version back | `~/.gildwerk/memory-sicherung/` (on the computer) or the history in the portal. |
| «Error 403» | The account lacks the Memory page (Team › Roles & rights) or it is a game key. `python gildwerk.py pruefen` shows it. |

[Back to the overview](../TOOLS-GUIDE.md)
