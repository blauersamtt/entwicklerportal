---
titel: Projects and setup wizard
thema: projekt
reihenfolge: 1
kurz: Manage several games in one installation and set up a new project in six steps.
stichworte: project, new project, archive, switch, wizard, set up, engine
---
One Gildwerk installation can contain **several projects** (games). Each project has its own bugs, ideas, story, builds,
agents and jobs. **Accounts apply to all projects** – so you only invite your team once.

![The projects as cards](bild:projekte)

## Switching projects

The **project selector** is at the top right of the header. Choose another project there; the portal reloads and shows its contents.

## Creating a new project

1. At the top right, open the robot menu **Agents** and choose **Projects**.
2. Click **New project**.
3. Enter a name and engine (Unreal, Unity, Godot or other) and save.
4. The setup wizard then starts automatically.

Each project card shows the engine, short name, open bugs, active agents, open jobs and the latest build.
With **Archive** you hide a project without deleting anything; **Restore** makes it visible again.

> [!NOTE]
> Only admins and accounts with the extra right **"Manage projects"** may create, rename and archive projects
> (see [Team roles](teamrollen)). The right to edit the Projects page is not enough for that.

## Setup wizard {#einrichtungs-assistent}

The wizard guides you in **six steps** through everything a project needs – in detail in the article [Setup wizard](einrichtungs-assistent). Each step explains *what happens*,
*why* and *what you have afterwards*. The portal recognizes completed steps by itself.

![A project's setup wizard](bild:projekt-assistent)

1. **AI team**: Choose the engine and either create the **Standard team** (Chief, Development, Test, Review) with one click
   or put it together yourself with the [generator](rollen-generator).
2. **Connect the game**: Create a game key and build in the reporting feature (see [Connecting the game](spiel-anbinden)).
3. **Instruction files**: Get `CLAUDE.md` and `AGENTS.md` into the game folder automatically or by hand (see [Instruction files](anweisungsdateien)).
4. **Invite team**: Invite people right in the wizard or create a link (see [Team](team)).
5. **Set up measuring**: play time, AI usage, working time and expenses for Cockpit and Statistics (see [Measuring play time](spielzeit-messen) and [AI usage](ki-nutzung)).
6. **Summary**: What is done and what is still missing, with buttons to catch up.

With **Do later** you move on; the wizard remembers what is missing. You never leave the page. You can find it again on the
[Agents overview](agenten-uebersicht) and on every project card under **Set up**.
