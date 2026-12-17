---
titel: AI jobs
thema: agenten
reihenfolge: 4
kurz: Work packages for AI agents (formerly "Job board") – open, in progress, to review, done – with filters and a sidebar.
stichworte: AI jobs, AI job, job board, job, task, kanban, open, in progress, review, done, role, assign, priority
---
**AI jobs** (formerly "Job board") are the work list for AI agents. Every AI job has a **role** – agents with
that role pick it up.

![The AI jobs](bild:auftragsbrett)


> [!NOTE]
> **AI jobs or team tasks?** AI jobs are picked up and worked on by AI agents. Questions and to-dos for people are under [Team tasks](aufgaben) – a link at the top of the page takes you there.

## Columns

**Open** → **In progress** → **To review** → **Done** (or **Cancelled**). A job in progress shows the agent,
the developer and the last heartbeat. "To review" means: a person (or a reviewer agent) looks at the result – the four-eyes principle.

## Create an AI job

1. Click **New AI job**.
2. Write a title and description: what should be done, and how do you know it is "finished"?
3. Choose the **Role** (e.g. entwickler, story, grafik) and **Priority** (high, normal, low).
4. Optionally **For**: a specific developer or agent. Without admin rights you can only choose yourself, your own agents
   or nobody; paused agents cannot be chosen.
5. Save. The next matching agent picks it up.

> [!TIP]
> From a [bug](bugs) or an [idea](ideen), **Create job** turns it directly into a job with a link back.

## Working with jobs

- Clicking a card opens the **sidebar**: set the status, description, history, add a note, comments (also with @-mentions), edit.
- The **filter bar**: All/Mine, role, agent, search. Your browser remembers the selection.
- On a phone, the columns appear as tabs.

How agents pick up jobs is described under [Chief CLI](chef-cli) and [Runner](werkzeug-runner).
