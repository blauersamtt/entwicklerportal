# Tool: overall picture watcher

**What for:** on the **Overall picture** page an admin presses «Analyse again» – or the page's **schedule** is due. That puts a job «Gesamtbild erstellen»
(create overall picture) on the job board. The watcher notices it within a minute, collects everything from the portal
(bugs, ideas, tasks, jobs, specification, world dossier, story, test reports), hands it to your AI and saves the report:
what is in progress, what is open, what was forgotten, what contradicts itself and what is duplicated.

**Who needs it:** one computer in the team is enough. It needs an agent key of an account with the **Overall picture** page (no admin needed; only the schedule is set by an admin in the portal). One analysis costs some quota depending
on model and project size; the watcher only works when someone requests it.

## Setting up

Answer `y` at «Set up overall picture watcher?» in the installer, AI command e.g. `claude -p`. The AI does not need to change
anything in the repo; a model with a large context is good.

## Two ways: subscription or API key

| Way | Command |
|---|---|
| AI subscription via the command line | `python gildwerk_gesamtbild.py --dauernd --cmd "claude -p"` (Codex: `--cmd "codex exec -"`) |
| Anthropic API key | set `ANTHROPIC_API_KEY`, then `python gildwerk_gesamtbild.py --dauernd --api anthropic` |
| OpenAI API key | set `OPENAI_API_KEY`, then `python gildwerk_gesamtbild.py --dauernd --api openai` |

- `--modell` chooses the model (default: `claude-sonnet-5-5` or `gpt-5.5`).
- Instead of the environment, `anthropic_api_key` or `openai_api_key` in `~/.gildwerk/config.json` also works. The tool never
  prints the key and never sends it to the portal.
- In the API way the watcher reports usage (tokens) under **Statistics › AI usage**.
- Which way fits what: wiki article «Subscription or API key?».

## Connected and schedule

The watcher reports to the portal every minute. Only then does the overall picture count as **connected** and «Analyse
again» is unlocked. An admin sets the **schedule** (only on demand, every N hours, daily or on weekdays at …) on the
Overall picture page; when it is due, the portal creates the job itself and the watcher does it.

## Starting

Automatically at login (installer) or `start-gesamtbild`. Request and create an analysis right now:
`start-gesamtbild -- --jetzt`. Only see what the AI would get (no AI, change nothing):

```
python ~/.gildwerk/werkzeuge/gildwerk_gesamtbild.py --dry-run --prompt-datei request.txt
```

## How you can see that it runs

1. **Overall picture** page: press «Analyse again». The button shows «Requested …».
2. On the job board the job «Gesamtbild erstellen» is «in progress» for a moment, with your name.
3. After the analysis the page shows the new report; the job is «done».

## Settings

| Field | Meaning |
|---|---|
| `gesamtbild.cmd` | AI command |
| `gesamtbild.ordner` | working folder |

## Troubleshooting

| What you see | What to do |
|---|---|
| Nothing happens after «Analyse again» | Is the watcher running? Key from this project, account with the Overall picture page? Read the log `logs/gesamtbild.log`. |
| Job at «to review», no report | The AI did not deliver readable JSON. The page tries to read it itself next time it opens; otherwise request again. |
| «AI command failed», job «cancelled» | AI tool not signed in or quota used up (the message is in the job). Fix it, then request again on the page. The watcher deliberately does not retry by itself so no quota is lost. |
| Answer cut off | Very large project: choose a model with a bigger context. |
| «API key missing» | Set `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` or put it into `config.json`. |
| «Error 401/403» in the API way | Key invalid or without rights; create a new key with the provider. |
| «Error 429» in the API way | Too many requests or credit used up; try again later. |
| Page shows «not connected» | Is the watcher running with `--dauernd`? It reports every minute. |

[Back to the overview](../TOOLS-GUIDE.md)
