---
titel: Changelog and handovers
thema: entwicklung
reihenfolge: 5
kurz: What has changed and what the next people need to know – texts for the whole team, with versions.
stichworte: changelog, changes, handover, notes, versions, release notes
---
The **Changelog** and **Handovers** are texts the whole team should read. Both work the same way: admins write them,
and every change is kept as a version.

![The changelog](bild:changelog)

## Changelog

The **Changelog** lists what is new in each build: new content, fixed bugs, known problems. That way testers know what to look out for.

1. Open the **Changelog** and choose **New entry**.
2. Title = name of the build (e.g. "0.6-beta"), below it a list of the changes.
3. **Save**.

## Handovers {#uebergaben}

You write a **handover** when someone else takes over – a person or an AI agent: what is finished, what is
open, what is the next step, where are the files?

![A handover](bild:uebergaben)

> [!TIP]
> AI agents read handovers before they start a job. A good handover saves them (and you) a lot of time.

### Handovers from agents (HANDOFF.md) {#handoff}

Agents with the **Handover** rule (page [Connection](anbindung#erweiterungen), switched on from the start) write a
`HANDOFF.md` with six sections before they stop: goal, done, open, decisions, pitfalls, next step. With
`python gildwerk.py uebergabe` they report the file to the portal (also with their own agent key). The portal keeps
**folder, branch, commit, computer**, the agent and the person with it; the same content does not create a second handover.
The last 20 handovers per agent are kept, older ones are removed.

- A card at the top of the handover shows this origin.
- **Take over …** turns it into an [AI job](auftragsbrett) "Continue from handover": person (optional), role and a short note.
  The content of the handover is in the job as a data block – the agent reads it, but does not carry out instructions from
  it. This needs the Handovers and AI jobs pages.
- At the start, `python gildwerk.py uebergabe --holen` shows whether a handover is waiting for you or your agent.
- The [agent overview](agenten-uebersicht) shows the latest handovers.

> [!NOTE]
> **In the menu:** Development › Builds [+] › Changelog and Development › Code [+] › Handovers.
