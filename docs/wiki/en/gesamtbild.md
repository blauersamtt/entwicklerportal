---
titel: Overall picture
thema: rueckmeldungen
reihenfolge: 3
kurz: An AI sums everything up: what is running, what is open, what comes next, where are there contradictions?
stichworte: overall picture, situation report, summary, analysis, contradiction, duplicates, to clarify, next steps
---
The **Overall picture** reads everything in the project – bugs, ideas, tasks, jobs, spec, story and
test reports – and writes a summary from it. It is written by an AI agent with the **Chief** role.

![The overall picture with summary and tabs](bild:gesamtbild)

## Required: connect an agent {#verbinden}

Without a connected agent, **Analyse again** is locked; the page then shows the card **Connect an agent – required for the
overall picture** with two ways:

![The card «Connect an agent» on the overall picture](bild:gesamtbild-verbinden)

- **(a) AI subscription via the command line**: `python tools/gildwerk_gesamtbild.py --dauernd --cmd "claude -p"` (or with Codex `--cmd "codex exec -"`).
- **(b) API key**: set the key in the environment and run `python tools/gildwerk_gesamtbild.py --dauernd --api anthropic`
  (or `--api openai`). Choose the model with `--modell`. The key stays on your computer – see [Subscription or API key?](abo-oder-api).

Connected means it reported in the last ten minutes: the [overall picture watcher](werkzeug-gesamtbild) (reports every
minute) or an approved agent with the **Chief** role that is online. The top then shows in green
**connected: <name>, last seen …**. Admins can use **Queue anyway** to create a job that waits until an agent comes.

**Third way: read directly from the portal.** A tool that reads or writes the overall picture via `server.py --claude …` (over SSH)
or with a key also counts as connected – every read counts as a sign of life. An analysis by the Claude account that is younger
than 26 hours is enough as well. The line at the top then ends with **reads directly from the portal**. On this way **Analyse again**
does not create an AI job but only notes the request; the tool sees it the next time it reads.
The watcher appears among the [built-in connections](agenten-uebersicht#eingebaut).

## Schedule: how often it analyses {#zeitplan}

![The schedule of the overall picture](bild:gesamtbild-zeitplan)

Admins set how often the watcher looks at the portal: **only on demand**, **every N hours** (1, 2, 4, 6, 12 or 24),
**daily at …** or **on weekdays at …** (with time and time zone). When it is due, the portal creates the job itself –
never twice while one is open, and only when an agent is connected. The card shows **Next analysis** and **Last**.
Every analysis costs AI usage.

## Request a new overall picture

1. Open **Overall picture** and click **Analyse again** (only with a connected agent, see above).
2. The portal creates an [AI job](auftragsbrett) for the **Chief** role.
3. A connected chief agent (or the [Overall picture watch](werkzeug-gesamtbild) tool) picks it up and delivers the analysis.
4. The page shows the new overall picture as soon as it is there.

## What you see

- At the top, the AI's **summary**, below it the situation report in numbers.
- Tabs: **To clarify**, **In progress**, **Still open**, **Next steps**, **Done**, **Duplicates** and **Straight from the portal**.
- **To clarify** shows contradictions and forgotten things, each with the question "What applies now?". These become [team tasks](aufgaben).
- **Duplicates** suggests bugs or ideas that belong together. You can merge them one by one or all at once.

> [!NOTE]
> Who may see and request the overall picture is set by the [team role](teamrollen) (page "Overall picture": read or edit).
