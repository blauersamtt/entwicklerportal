# Tool: overall picture watcher

**What for:** on the **Overall picture** page an admin presses «Analyse again». That puts a job «Gesamtbild erstellen»
(create overall picture) on the job board. The watcher notices it within a minute, collects everything from the portal
(bugs, ideas, tasks, jobs, specification, world dossier, story, test reports), hands it to your AI and saves the report:
what is in progress, what is open, what was forgotten, what contradicts itself and what is duplicated.

**Who needs it:** one computer in the team is enough. It needs the key of an admin. One analysis costs some quota depending
on model and project size; the watcher only works when someone requests it.

## Setting up

Answer `y` at «Set up overall picture watcher?» in the installer, AI command e.g. `claude -p`. The AI does not need to change
anything in the repo; a model with a large context is good.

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
| Nothing happens after «Analyse again» | Is the watcher running? Key of an admin from this project? Read the log `logs/gesamtbild.log`. |
| Job at «to review», no report | The AI did not deliver readable JSON. The page tries to read it itself next time it opens; otherwise request again. |
| «AI command failed», job «cancelled» | AI tool not signed in or quota used up (the message is in the job). Fix it, then request again on the page. The watcher deliberately does not retry by itself so no quota is lost. |
| Answer cut off | Very large project: choose a model with a bigger context. |

[Back to the overview](../TOOLS-GUIDE.md)
