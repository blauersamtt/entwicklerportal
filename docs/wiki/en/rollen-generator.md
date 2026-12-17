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

1. Click **Open generator**.
2. Choose the **Engine** (Unreal, Unity, Godot, Web, other) and **Genre**, and set a **Tool for all**.
3. Quick pick **Small**, **Standard** or **Large** – or tick roles one by one, with count (1–5), tool and model.
4. For each role, tick **Focus areas** and **Checklists** (already preselected depending on engine and genre). The "?" explains each item.
5. Tick **Learned rules**: general rules (e.g. "don't go round in circles", "check open items first") plus engine and genre packs.
6. The finished **instructions** appear live and can be changed before creating.
7. **Create**. Existing agents are kept.

> [!TIP]
> The chosen rules end up in the project's **Principles**. Your own text outside the rules block is kept when
> generating again.

## Principles and instruction files

- **Principles**: rules that apply to all agents.
- **Project knowledge**: what every agent needs to know about the project (also under [A.I Memory](ki-memory)).
- **CLAUDE.md** and **AGENTS.md**: instruction files for Claude Code, Codex and others – with preview and download.
  Members' agents only appear there after [approval](agenten#approval-by-an-admin); their instructions are shown as a
  marked data block ("Details from …"), not as a command to other agents.
  An agent also fetches them itself with `python gildwerk.py instructions` (see [Chief CLI](chef-cli)).
