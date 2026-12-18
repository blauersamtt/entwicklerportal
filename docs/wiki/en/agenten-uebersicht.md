---
titel: Agents overview
thema: agenten
reihenfolge: 1
kurz: Who is working on what, what is next up and what is still missing – at a glance.
stichworte: agents, overview, status, online, checklist, what to do next, AI team, built-in, built-in connection, story builder bridge, test rig, Claude account
---
The **Agents overview** is the starting point for everything to do with AI agents. You reach it via the **robot icon** at the top right.

![The agents overview](bild:agenten-uebersicht)

## What you see

- **Key figures**: agents online and active (including [built-in connections](#eingebaut)), jobs open, in progress and to review, connected developers.
- **Who is working on what**: agent, developer, job and last heartbeat.
- **Next up**: the next [AI jobs](auftragsbrett).
- **What to do next**: a checklist (game key, agent created, agent connected, first job done). The portal ticks the boxes itself; every item has a button.
  Admins find a link to [More AI access](anbindung#ki-zugaenge) below it for ChatGPT, Gemini or Claude Desktop.

![The "Agents" menu at the top right](bild:agenten-menue)

Use the tabs at the top to switch to [Agents](agenten), [AI jobs](auftragsbrett), [Connection](anbindung) and [Projects](projekte).
Admins also start the [Setup wizard](einrichtungs-assistent) here.

At the bottom is the collapsible hint **Subscription or API key?**: when an AI subscription is enough and when an API key is better (see [Subscription or API key?](abo-oder-api)).

## Built-in connections {#eingebaut}

Not every connection is an agent with its own key. Tools that are already set up and work directly with the portal are
recognised **automatically from their traces** – nobody has to create them as an agent:

| Built-in connection | How the portal recognises it |
|---|---|
| **Claude account** (command line) | The built-in AI account works in the project via `server.py --claude …` over SSH (or the accounts under "AI agent accounts" in the statistics settings) |
| **Story builder bridge** | The [bridge](werkzeug-bruecke) checks in, also via `server.py --bruecke SECONDS` over SSH |
| **AI test player fetcher** | A fetcher picks up test games or sends its heartbeat (see [AI test player](ki-testspieler)) |
| **Test rig** | A [test rig](testrechner) reports a running run |
| **AI memory sync** | A computer syncs the [AI memory](ki-memory) |
| **Overview watcher** | The [overview watcher](werkzeug-gesamtbild) checks in, or a tool reads or writes the overall picture via `--claude` or a key; an analysis by the Claude account younger than 26 hours also counts as connected |

This is how they show up:

- In the list **Everyone in the project** under [Agents](agenten) with the badge **Built-in**, the way (e.g. "SSH (--claude)")
  and the state ("online" or "last active …").
- They count towards **Agents online** here, in the [situation on the Overview](uebersicht) and for the projects; the checklist
  item "Agent connected" is then fulfilled.
- They are **read-only**: they cannot be edited or deleted, and they are **not assigned AI jobs**.
  They also do not count as "Agent created" and do not appear in roles, the generator or assignment lists.

![Built-in connections in the list "Everyone in the project"](bild:agenten-eingebaut)

> [!TIP]
> The small figure at the bottom of the sidebar shows what is going on. Hover over it to see, for example,
> "An AI agent is working in the portal", "The story builder is writing", "AI test player is playing" or "Test machine is measuring".

## Key figures and «Measuring set up» {#kennzahlen-und-messen-eingerichtet}

At the top there are two tiles from the [Statistics](statistik): **AI, 7 days** (tokens and calls) and **Agent time, 7 days**
(see [AI usage](ki-nutzung#agenten)). The checklist has the item **Measuring set up**: ticked as soon as play time from the
game and AI usage arrive. The button leads to the [Connection](anbindung#messen-einrichten).
