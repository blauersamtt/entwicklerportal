---
titel: Team tasks
thema: projekt
reihenfolge: 6
kurz: Decisions, review items and questions with images and the related report – assigned to people or team roles, with a notification in the bell.
stichworte: team tasks, tasks, to-do, decision, review, question, assign, assignee, team role, my tasks, counter, images, image viewer, multiple choice, save and continue, waiting for Claude
---
**Team tasks** are questions, decisions and to-dos for people on the team – small things a person has to decide or check – often raised by an AI agent or by the
[Overall picture](gesamtbild). Every task can be assigned to a **person** or a **team role**.

![The team tasks: the list by group on the left, the selected task with bug card and image on the right](bild:aufgaben)


> [!NOTE]
> **Team tasks or AI jobs?** Team tasks are for people (questions, decisions, to-dos). Work packages for AI agents are under [AI jobs](auftragsbrett) – a link at the top of the page takes you there.

## Kinds of tasks

| Kind | What for |
|---|---|
| **Decision** | Choose between options, e.g. "Should the character already appear in chapter 1?" |
| **Review** | Look at something and tick it off, e.g. "Check the dialogues in the harbor" |
| **Question** | Answer an open question |

## Layout of the page

- At the top a box with the number of **open tasks**, a **progress bar** ("3 of 8 done") and how many answers are still
  **waiting for Claude** (not yet taken over by an agent). Next to it the tabs **Open** and **Done**, below them the areas
  (e.g. "Story", "Bugs") with their number of open tasks. At most 12 areas are shown
  (those with the most open tasks first); **More** opens the rest.
- **On the left** the list, ordered by group. Each row shows the kind, the assignee, linked bugs or ideas and the number of images.
- **On the right** the selected task: kind, group, **"2 of 8"** and the arrows **‹ ›** to page through, the pencil to edit,
  then title, description, cards and images.

## Images and linked reports

- **Cards** for linked bugs and ideas show number, title and status; a click opens the report. The portal recognises them
  from the task's **link** (e.g. `#/bugs/12`) or from "Bug 12" or "Idee 7" in the **title**. If the link points to another
  page (e.g. the specification), a card "Open the place" appears.
- The task's **own images** (e.g. sketches or reference pictures) are shown large and uncropped below the text.
  They come from the project's **media folder**.
- **Screenshots** of the linked bugs and ideas follow as a row of small previews.
- A click on an image opens the **image viewer**: use **‹ ›** or the arrow keys to page through all images of the task,
  [[Esc]] closes it.

![The image viewer with ‹ › to page through](bild:aufgaben-bildbetrachter)

## Answer a task

1. Open **Team tasks** in the sidebar (the number next to it shows your open tasks).
2. Choose a task on the left – or page through with **‹ ›**.
3. Click an answer. With **multiple choice** it says "Your answer · several possible" and you can tick several,
   otherwise "choose one". The field below takes a remark or a free answer (up to 1200 characters).
4. **Save and continue** (for review items **Checked – save and next**): the task is done and the next open one
   appears. **Skip** leaves a task open for later.

![A question with multiple choice and two images](bild:aufgaben-mehrfach)

Under **Done** you see your decision, who made it when and whether it was **taken over by Claude** or is still
**waiting for Claude**. **Reopen** brings a task back.

## Raise and assign a task

1. Choose **New team task**.
2. Enter a title, kind and description. If "Bug 12" or "Idee 7" is in the title, the task shows the report with its images.
   Under **Selection** enter the possible answers separated by `|`; under **Multiple choice** pick "Automatic" (several answers for
   decisions and questions, one for reviews), "Yes" or "No".
3. Under **Assignee**, choose a person or a team role – or "Nobody (admins)".
4. Save. The assigned person (or all accounts with the role) gets a notification in the **bell**.

## The "Show" filter

- **My team tasks** (default): assigned to me, assigned to one of my team roles or – for admins – not assigned to anyone.
- **All**, **Not assigned**, **per person** or **per team role**.

> [!TIP]
> Admins can set whether the counter in the sidebar counts only their own or all open tasks.

> [!NOTE]
> People who may only "read" can still answer and tick off their own tasks. Other people's tasks are then shown read-only.
> Agents raise tasks with `POST tasks/sync` and `assignee_role` (e.g. `story`) or `assignee_user` – see [AI connection](ki-anbindung).
> They add images with `images` (`.jpg` files from the media folder, each with a `caption`) and multiple choice with `multi` (`true`/`false`).
