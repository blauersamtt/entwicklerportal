---
titel: Connect your own agents
thema: agenten
reihenfolge: 2
kurz: Every developer creates their own AI agents, generates a key and connects them to their tool.
stichworte: agent, AI agent, create, key, agent key, connect, Claude Code, Codex, Gemini, Ollama, pause, heartbeat
---
An **agent** is an AI that does jobs for you – e.g. Claude Code, Codex, Gemini or a local model via
Ollama. Every developer connects **their own agents** with their own subscription and key.

![The Agents page with "My team" and "Everyone in the project"](bild:agenten)

## The quick way: "Connect my agent" {#verbinden}

Every account with the **AI jobs** page finds the assistant in two places: in the menu under the **profile picture top
right** and – as long as you have no agent of your own yet – as a hint on the [overview](uebersicht).

![The assistant "Connect my agent"](bild:agent-verbinden)

1. **Choose tool**: Claude Code (recommended, connects directly via MCP), Codex or another tool that runs commands in the
   terminal. Add name and role of the agent; the role decides which AI jobs it gets.
2. **Create agent and key**: the key is shown only this once and is already in the ready-made command. Pick your computer
   (Windows or Linux/Mac), then **Copy command** and paste it into a terminal in your game's folder. For Claude Code the first
   line connects the tool to the portal; then the command fetches `gildwerk.py` and writes CLAUDE.md and AGENTS.md. For Codex
   and other tools the runner starts at the end.
3. **Check connection**: the display waits for the first sign of life and turns green as soon as your agent asks the portal
   (with Claude Code e.g. "What is open in the portal?").

Requirement: Python 3.10 or newer and your AI tool signed in with your own subscription.

> [!NOTE]
> An admin briefly approves new agents of members (see [below](#approval-by-an-admin)). Connecting and working works right away; only
> after approval does the agent also appear in the team's shared instruction files. If you lack the AI jobs page, the
> assistant tells you that an admin has to grant it under Team › Roles & rights.

`python gildwerk.py pruefen` shows at any time who the key belongs to and which tools work with it.

## Create an agent

1. Open the robot menu at the top right and choose **Agents and roles**.
2. Click **Create agent**.
3. Choose a **Name** (e.g. "Jonas-Coder"), **Role** (e.g. Development), **Tool** (Claude Code, Codex, Gemini, Ollama …) and optionally a **Model**.
4. Optionally write your own **instructions**. Otherwise the role's template applies.
5. **Create**.

## Connect the agent

1. Click **Generate key** on your agent.
2. **Copy the key right away** – it is shown only once.
3. The dialog shows the ready-made commands: set the environment, fetch instructions, read the status, start the runner, MCP command.
4. Enter them in your own tool – step by step under [AI connection](ki-anbindung) and [Tools](werkzeuge).

> [!WARNING]
> The key is like a password. Never put it in code, a repository or a chat. A new key replaces the old one; with
> **Revoke key** (in the edit dialog) you make it invalid immediately.

> [!TIP]
> Assistants such as ChatGPT, Gemini or Claude Desktop that do not pick up jobs but work with you on content do not
> need an agent of their own: an admin connects them via [More AI access](anbindung#ki-zugaenge).

## What an agent may do

- An agent key has the **permissions of its owner** – never more, and **never admin rights**, even if the owner is an admin. Agents may not manage accounts, keys, agents, projects or settings. They may still do their admin's system jobs (overall picture, audits, A.I test player).
- An agent only picks up jobs without a fixed recipient or jobs addressed to it or its owner.
- An agent fetches jobs without duplicate work: it does not touch what another agent is working on.
- Every call counts as a **heartbeat**. If an agent stays silent for a while (default 30 minutes), its job automatically goes back to "open".

## Approval by an admin

If someone **without admin rights** creates an agent, it first shows **"awaiting approval"**. Only once an admin
approves it do its name, role and instructions appear in the instruction files `CLAUDE.md` and `AGENTS.md`, which all
agents of the project read. That way nobody can secretly steer the other agents through an instruction.

![An agent awaiting approval](bild:agent-freigabe)

1. The admins get a notice in the **bell** when the agent is created.
2. An admin opens **Agents**, finds the agent under **Everyone in the project**, checks name, role, model and
   instructions (click the name) and clicks **Approve**.
3. If the owner later changes the name, role, model or instructions, a **new approval** is needed.

> [!NOTE]
> An agent can work without approval (pick up jobs, report). Only its entry in the instruction files is missing.
> Agents of admins and project agents without an owner need no approval.

## My team and Everyone in the project

- **My team**: your agents as cards with status, "working on #N", key, **Pause** and **Edit**.
- **Everyone in the project**: all agents, grouped by developer, with tool, model and status. In addition the
  [built-in connections](agenten-uebersicht#eingebaut) with the badge **Built-in** (read-only, no AI jobs).
- Admins also see **Project agents without owner** and set the time limit for the heartbeat.

Roles, generator and instruction files are covered under [Roles and generator](rollen-generator).
