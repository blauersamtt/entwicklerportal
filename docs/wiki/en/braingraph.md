---
titel: Braingraph
thema: projekt
reihenfolge: 5
kurz: Who works with whom and who gives what to whom – people, agents and projects as a living network of particles.
stichworte: braingraph, graph, network, collaboration, streams, particles, entity, voice, speech, agents, roles, projects
---
The **Braingraph** shows the project as a living network: who works with whom, and in which direction things flow – who gives
jobs to whom, who delivers results back, who reports bugs, who replies. Open it in the menu under **Project → Braingraph**
or by clicking the particle figure at the bottom left of the sidebar.

![The Braingraph with the project in the centre and the streams between people and agents](bild:braingraph)

## What you see

- **Clouds of particles** are people, agents and projects. The colour shows the kind:
  green (accent colour) = person, blue = agent, yellow = project. Below the name is the team role (e.g. QA) or the agent role.
- **In the centre** the current project lives – the **entity**: the same particle figure as at the bottom left of the sidebar,
  here large, surrounded by a calm cloud of particles. It follows your mouse pointer with its gaze, twitches now and then
  and looks away when left alone for a long time – until you move again.
- **Streams** between two clouds show a handover. The particles always flow **from the one who gives to the one who receives**;
  a small arrow in front of the target shows the direction. The more handovers, the denser the stream.
- A **ring** around a person means admin, a **wave** means active now, **faint** means paused (agent).
- **Sections** of the project (violet) lie close to the core: bugs, game ideas, story, AI jobs, AI playtesters, assets, code,
  builds, polls, chat, audits, testing, handovers, test reports and changelog. People and agents give into them, and every section
  flows into the project. A section appears as soon as something happened there in the period.
- Other projects someone works on lie at the edge.

## Which streams there are

| Stream | From → to |
|---|---|
| Jobs | whoever creates an AI job → AI jobs → agent or assigned person |
| Results | agent → whoever gave the job (once it is in review or done) |
| reports, assigned | whoever reports a bug → Bugs → whoever works on it |
| Ideas, writes, uploads, tests … | person → section (game ideas, story, assets, testing …) |
| flows into | section → project |
| Replies | commenter → author of the item |
| Mentions | whoever mentions someone with @ → the mentioned person |
| delegates, develops | person → AI (e.g. Claude) that worked for them → project; strength = AI hours (card «Delegated to AI» in the [Statistics](statistik)) |
| leads | owner → their agent |
| works with | person → another project they work on |

## Using it

- Choose the **period** at the top (7 days to 1 year). Show or hide **people, agents, sections, projects** with the buttons.
- **Tapping** a cloud shows on the right what it **gives** and **receives**; everything else fades. Tap again to undo.
- **Dragging** moves a cloud; it finds its place again afterwards.
- Hovering over a stream shows what flows and how much.

## The voice

With **Voice** (or a tap on the core in the centre) the entity tells you what is going on: how many work with it, which stream
is the strongest and who is awake right now. If a cloud is selected, it talks about that one. While it speaks, the figure moves, and its voice is deep and slow.
The voice comes from your **browser's speech output** – nothing goes over the network, and it only speaks when you press the
button. If the browser has no speech output, the button is greyed out.

## Good to know

- The Braingraph only reads what is already in the portal; it changes nothing. Everyone with access to the portal can see it.
- Which accounts count as AI accounts is set in [Statistics](statistik); those accounts appear as agents.
- If «reduce motion» is set in your operating system, the graph is calmer.
