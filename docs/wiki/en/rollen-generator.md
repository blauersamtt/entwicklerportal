---
titel: Roles, generator and instruction files
thema: agenten
reihenfolge: 3
kurz: Edit agent roles, put together a whole AI team with the generator and generate CLAUDE.md/AGENTS.md.
stichworte: roles, generator, build a team, learned rules, principles, CLAUDE.md, AGENTS.md, instructions, engine, genre
---
On the **Agents** page there are three sub-tabs: **Team**, **Roles and generator** (admins) and **Principles and instruction files**.

![The roles as cards](bild:rollen)

## Roles

Each role describes a kind of work: **Chief** (plans and assigns), **Development**, **Test**, **Review**, **Story and
texts**, **Art and assets**, **Game Design**, **Animation**, **Audio**, **QA and release**. Each role card shows the
short description and how many agents it has. With **Edit** you change the name, ID, tool, model and the
instructions per agent, or add an agent to this role.

## The generator: putting a team together

![The generator](bild:generator)

Click **Open generator**. A step bar at the top guides you through four sections; a click jumps there.

1. **Basics**: **Engine** (Unreal, Unity, Godot, Web, other), **Genre** and **Tool for all**; quick pick **Small**, **Standard** or **Large**.
   Plus the **language of the agent instructions** (Deutsch or English) – see [instruction files](anweisungsdateien#sprache).
2. **Roles**: every role is a narrow row with a tick box (joins the team), short description, «x of y points» and tool.
   **Details** opens count (1–5), tool, model, **Focus areas** and **Checklist** (preselected depending on engine and genre; the "?" explains each item).
3. **Rules**: the learned rules in collapsed groups with «7 of 9 active» (general, engine, genre). Open a group to choose single rules.
4. **Preview and create**: the finished **instructions** per role (collapsible, editable before creating), then **Create**. Existing agents are kept.

The boxes are only as tall as their content; long lists stay collapsed until you need them.

## Own points {#eigene-punkte}

![The rules in the generator with «+ Own point»](bild:generator-regeln)

Every role (focus areas and checklist), every rule group and **Own rules for this project** have **+ Own point**. Use it
for what only applies to your project, e.g. «Save games always with a version number».

- The portal stores own points per project on the server. They end up in the instructions (and so in
  [CLAUDE.md and AGENTS.md](anweisungsdateien)) exactly like the predefined ones.
- Whoever created a point, and every admin, may **Change** and **Delete** it. The same rights as for the generator apply.
- Points from members without admin show **waiting for approval** and only go into the instructions after an admin clicks **Approve**.
- A point has at most 300 characters. The portal removes control characters, HTML, comments and markdown markup so that a
  point can never override other instructions.

> [!TIP]
> The chosen rules end up in the project's **Principles**. Your own text outside the rules block is kept when
> generating again.

## Principles and instruction files

- **Principles**: rules that apply to all agents.
- **Project knowledge**: what every agent needs to know about the project (also under [A.I Memory](ki-memory)).
- **CLAUDE.md** and **AGENTS.md**: instruction files for Claude Code, Codex and others – with preview and download.
  Members' agents only appear there after [approval](agenten#approval-by-an-admin); their instructions are shown as a
  marked data block ("Details from …"), not as a command to other agents.
  An agent also fetches them itself with `python gildwerk.py instructions` (see [Instruction files](anweisungsdateien) and [Chief CLI](chef-cli)).
