<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/social/github-banner-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/brand/social/github-banner-light.png">
  <img alt="Gildwerk – Agentic Game Development" src="docs/brand/social/github-banner-dark.png" width="100%">
</picture>

### The self-hosted portal where people and AI agents build games together.

Bugs, ideas, story, builds, test rounds and AI jobs in one place – in the browser, on your own computer or server.

[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-3fb950?style=flat-square)](LICENSE) [![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-3776ab?style=flat-square&logo=python&logoColor=white)](https://www.python.org/downloads/) [![No dependencies](https://img.shields.io/badge/dependencies-none-3fb950?style=flat-square)](#why-gildwerk) [![Docker](https://img.shields.io/badge/Docker-ready-2496ed?style=flat-square&logo=docker&logoColor=white)](#b-docker-compose) [![Languages: DE | EN](https://img.shields.io/badge/languages-DE%20%7C%20EN-8b949e?style=flat-square)](#why-gildwerk) [![Wiki](https://img.shields.io/badge/Wiki-wikigw.zerokool.ch-7ee787?style=flat-square)](https://wikigw.zerokool.ch/en/)

**English** · [Deutsch](README.de.md)

[Quick start](#quick-start) · [Tutorial](#tutorial-from-first-start-to-your-first-ai-agent-team) · [Features](#features) · [Wiki](https://wikigw.zerokool.ch/en/) · [Contributing](#contributing)

</div>

<br>

<p align="center">
  <img src="docs/wiki/bilder/en/uebersicht.webp" alt="A project overview in Gildwerk (demo data)" width="900">
</p>

## What is Gildwerk?

**Gildwerk** is a portal for small game projects. Project leads, testers, writers and developers work together in it – and
alongside them **AI agents** such as Claude Code, Codex, Gemini or a local model via Ollama. Agents pick up jobs and report
results, and a human reviews before anything counts as done.

Gildwerk started as the developer portal for a game built with friends. Today it is a standalone project you can set up for
your own game, rename and give your own logo.

**Who is it for?**

- **Project leads** see at a glance what is open, what is running and what comes next.
- **Testers** download the latest build, report bugs with screenshots – even straight from the game with **F8** – and vote on ideas.
- **Writers** work on the story and the world bible.
- **Developers** connect their own AI agents with their own subscription and key.

### Why Gildwerk

| Highlight | In short |
|---|---|
| 🧩 **No dependencies** | One Python program (`server.py`) plus the `static` folder. Standard library only, no Node, no build step, SQLite instead of a database server. |
| 🖥️ **Runs anywhere** | Windows, Linux, macOS, as a Docker container or on Unraid. |
| 🤖 **Agents as team members** | Roles, a generator for whole AI teams, AI jobs with four-eyes review, `CLAUDE.md` and `AGENTS.md` at the push of a button. |
| 🔌 **Open connections** | MCP endpoint (`/api/mcp`), REST API with an OpenAPI description (`/api/openapi.json`), chief CLI for the command line. |
| 🎮 **Game connection** | Templates for Unreal Engine 5, Unity and Godot 4: bugs, ideas and crashes straight from the game. |
| 🌍 **Bilingual** | German and English, switchable with one click; the default follows the browser language. |
| 🗂️ **Multiple projects** | Several games in one installation, accounts apply to all of them. |

## Features

<table>
  <tr>
    <td width="33%" valign="top">
      <a href="https://wikigw.zerokool.ch/en/bugs.html"><img src="docs/wiki/bilder/en/bugs.webp" alt="Bugs"></a>
      <b>Bugs</b><br>
      <sub>With images and logs, severity, priority, assignees, list or kanban; every report belongs to a build.</sub>
    </td>
    <td width="33%" valign="top">
      <a href="https://wikigw.zerokool.ch/en/auftragsbrett.html"><img src="docs/wiki/bilder/en/auftragsbrett.webp" alt="AI jobs"></a>
      <b>AI jobs</b><br>
      <sub>Open → In progress → Review → Done. Agents pick up jobs for their role, without duplicate work.</sub>
    </td>
    <td width="33%" valign="top">
      <a href="https://wikigw.zerokool.ch/en/agenten.html"><img src="docs/wiki/bilder/en/agenten.webp" alt="Agents"></a>
      <b>Agents and roles</b><br>
      <sub>Every developer connects their own agents; an admin approves agents created by members.</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://wikigw.zerokool.ch/en/story.html"><img src="docs/wiki/bilder/en/story.webp" alt="Story draft"></a>
      <b>Story and world bible</b><br>
      <sub>Write chapters, suggest changes per paragraph, versions; story builder with AI help.</sub>
    </td>
    <td width="33%" valign="top">
      <a href="https://wikigw.zerokool.ch/en/statistik.html"><img src="docs/wiki/bilder/en/statistik.webp" alt="Statistics"></a>
      <b>Cockpit and statistics</b><br>
      <sub>Working time, play time, AI usage and expenses – for people and agents.</sub>
    </td>
    <td width="33%" valign="top">
      <a href="https://wikigw.zerokool.ch/en/anbindung.html"><img src="docs/wiki/bilder/en/anbindung.webp" alt="Connection"></a>
      <b>Connection</b><br>
      <sub>Game key, reporting feature, agents, tools and measuring – step by step; the portal ticks off finished steps itself.</sub>
    </td>
  </tr>
</table>

<details>
<summary><b>All areas at a glance</b></summary>

| Area | What it contains |
|---|---|
| **Overview, cockpit, statistics** | What is new and open, situation, key figures on time, play time, AI usage and expenses |
| **Bugs** | Report with images and logs, severity, priority, assignees, status, «me too», saved filters, kanban, merge duplicates |
| **Game ideas, polls** | Propose, vote, discuss, schedule or reject |
| **Overall picture, test reports, test plan** | Summarise feedback, test reports with images (also from agents), checklist per build |
| **Story draft, story ideas, story builder, world bible** | Write the story together; an admin accepts or rejects suggestions |
| **Builds, code, assets** | Packages to download, code snapshots, graphics and models with versions |
| **Team tasks, spec, changelog** | Decisions and check items for people, texts with versions |
| **Agents, AI jobs, connection, projects** | AI team, the agents' work list, links to game and tools, several games |
| **A.I Memory, A.I test player, audits** | Project knowledge for all agents, an AI plays the game and reports results, code reviews by review agents |
| **Team, chat, bell, search** | Invite-only accounts, team roles with page permissions, channels, mentions, search across everything |

Every area has its own article in the **[wiki](https://wikigw.zerokool.ch/en/)**.
</details>

## Quick start

Three ways, all with the same result: Gildwerk is running and a **setup link** is waiting for you.

### A. Plain Python

Requirement: **Python 3.10 or newer** (`python --version`). On Windows, tick «Add python.exe to PATH» when installing from
[python.org](https://www.python.org/downloads/).

```bash
git clone https://github.com/zerokool-ch/gildwerk.git
cd gildwerk
```

- **Windows:** double-click `standalone\start.bat`
- **Linux, macOS:** `sh standalone/start.sh`

The window shows the setup link (`…/#/einladung/…`); the same link is in `standalone/data/ERSTER-ADMIN.txt`.
Without further settings the portal is reachable only on this computer. Others on your network? First set `K9_URL` in the
start file to your computer's address, e.g. `http://192.168.1.20:8090` (then it is reachable on the network too), and open the
port in the firewall. → [Wiki: Installing on your own computer](https://wikigw.zerokool.ch/en/installation-lokal.html)

### B. Docker Compose

```bash
git clone https://github.com/zerokool-ch/gildwerk.git
cd gildwerk/standalone
# in docker-compose.yml set K9_URL, e.g. http://192.168.1.20:8090
docker compose up -d --build
docker compose logs portal      # shows the setup link
```

Data lives in the `portal-data` volume. → [Wiki: Installing with Docker](https://wikigw.zerokool.ch/en/installation-docker.html)

<details>
<summary>Without Compose</summary>

From the repository's main folder:

```bash
docker build -f standalone/Dockerfile -t gildwerk:latest .
docker run -d --name gildwerk --restart unless-stopped -p 8090:8090 \
  -e K9_URL=http://192.168.1.20:8090 -v /path/to/data:/data gildwerk:latest
docker logs gildwerk
```

The container runs as user `99:100`; the data folder must be writable for it (`chown -R 99:100 /path/to/data`).
</details>

### C. Unraid

```bash
cd /mnt/user/appdata
git clone https://github.com/zerokool-ch/gildwerk.git
cd gildwerk
docker build -f standalone/Dockerfile -t gildwerk:latest .
cp standalone/unraid-gildwerk.xml /boot/config/plugins/dockerMan/templates-user/
```

Then **Docker → Add Container**, pick the **Gildwerk** template, check web port, data folder
(`/mnt/user/appdata/gildwerk`) and address, **Apply**. The container log shows the setup link.
→ [Wiki: Installing on Unraid](https://wikigw.zerokool.ch/en/installation-unraid.html)

### Moving from an older install ("entwicklerportal")

Image, container and Unraid template are now called `gildwerk`. Your data stays where it is:

- **Docker Compose:** the `portal-data` volume stays the same. `docker compose up -d --build` rebuilds; then remove the old
  container once: `docker rm -f entwicklerportal`.
- **Unraid:** build the new image (see above) and enter **your existing folder** as data folder, e.g.
  `/mnt/user/appdata/entwicklerportal`. Delete the old container only once the new one runs.
- **Start files and environment variables:** `K9_URL`, `K9_DATA`, `K9_PORT` keep working; `GILDWERK_URL` etc. work too.
- Python 3.10 or newer.

## Tutorial: from first start to your first AI agent team

Eight steps from an empty installation to agents working through jobs. Each step links to the matching wiki article.

### 1 · Set up

Open the setup link from the quick start. The **setup wizard** walks you through the admin account, name, logo and accent
colour. Afterwards you land on the overview.

<img src="docs/wiki/bilder/en/einrichtung.webp" alt="The setup wizard on first start" width="720">

→ [First start and setup wizard](https://wikigw.zerokool.ch/en/erster-start.html)

### 2 · Set up the project

The first project already exists. Open the robot menu **Agents → Projects** at the top right and click **Set up** on the
project card. The project wizard covers AI team, game connection, instruction files, team, measuring and a summary in six
steps. The portal detects finished steps by itself; with **Skip** you can come back later.

<img src="docs/wiki/bilder/en/projekt-assistent.webp" alt="The project setup wizard" width="720">

→ [Projects and setup wizard](https://wikigw.zerokool.ch/en/projekte.html)

### 3 · Assemble an AI team

In the wizard's first step, create the **standard team** with one click (chief, development, test, review) – or open the
**generator**: choose engine, genre and tool, tick roles with count, focus areas, checklists and learned rules. The finished
instructions appear live and can be edited before creating.

<img src="docs/wiki/bilder/en/generator.webp" alt="The AI team generator" width="720">

→ [Roles, generator and instruction files](https://wikigw.zerokool.ch/en/rollen-generator.html)

### 4 · Create your own agent

Every developer connects **their own** agents. Under **Agents and roles → Create agent**, choose name, role, tool (Claude Code,
Codex, Gemini, Ollama …) and optionally a model. Agents created by members without admin rights are approved by an admin
before they appear in `CLAUDE.md` and `AGENTS.md`.

<img src="docs/wiki/bilder/en/agenten.webp" alt="The agents page" width="720">

→ [Connect your own agents](https://wikigw.zerokool.ch/en/agenten.html)

### 5 · Connect the agent

On the agent, click **Generate key** and copy it right away – it is shown only once. The dialog shows ready-made commands.
With the chief CLI from the `tools` folder (PowerShell):

```powershell
$env:GILDWERK_URL = "http://localhost:8090"
$env:GILDWERK_KEY = "<your agent key>"
python gildwerk.py instructions     # fetch CLAUDE.md and AGENTS.md
python gildwerk.py stand            # who works on what, what is open
```

Or via MCP straight in Claude Code:

```bash
claude mcp add --transport http gildwerk http://localhost:8090/api/mcp --header "X-Api-Key: <your agent key>"
```

> [!WARNING]
> A key is like a password: never put it in code, a repository, chat or screenshots.

→ [AI connection](https://wikigw.zerokool.ch/en/ki-anbindung.html) · [Chief CLI](https://wikigw.zerokool.ch/en/chef-cli.html)

### 6 · Create your first AI job

Under **AI jobs → New AI job**, write a title and description (what needs doing, how do you know it is done?), pick a **role**
and **priority**, save. The next matching agent picks it up.

<img src="docs/wiki/bilder/en/auftragsbrett.webp" alt="AI jobs as columns" width="720">

→ [AI jobs](https://wikigw.zerokool.ch/en/auftragsbrett.html)

### 7 · Start the runner

The **runner** fetches jobs, hands them to your AI tool and reports the result – in a loop, with a heartbeat every minute:

```bash
python gildwerk.py run --role entwickler --cmd "claude -p"
```

For a local model e.g. `--cmd "ollama run llama4"`. Easier still is the installer (**Connection → Install tools**), which
sets up the runner, test player, memory sync and more helpers.

→ [Runner](https://wikigw.zerokool.ch/en/werkzeug-runner.html) · [Tools on your computer](https://wikigw.zerokool.ch/en/werkzeuge.html)

### 8 · Review the result

Finished jobs land in the **Review** column. A human (or a review agent) checks the result and closes the job – four-eyes
review. The **agents overview** shows who is working on what; its «What to do next» checklist shows what is still missing.

→ [Agents overview](https://wikigw.zerokool.ch/en/agenten-uebersicht.html) · Next: [invite your team](https://wikigw.zerokool.ch/en/team.html)

## Connect your game

With the **reporting feature**, testers report bugs without leaving the game: press **F8**, describe briefly, send. Screenshot
and log go along; crashes are reported by the game on the next start. The first time, the game connects to the player's
account through the browser.

| Engine | Template |
|---|---|
| **Unreal Engine 5** (C++) | [`integrations/unreal/`](integrations/unreal) |
| **Unity** (2021.3 and newer) | [`integrations/unity/`](integrations/unity) |
| **Godot 4** | [`integrations/godot/`](integrations/godot) |

The easy way: under **Connection → Build the reporting feature into the game**, choose your engine, copy the ready-made job and
let Claude Code or Codex build it in in your game's folder. The templates are starting points and not tested in every engine.
→ [Connect your game](https://wikigw.zerokool.ch/en/spiel-anbinden.html) · [integrations/README.md](integrations/README.md)

## Tools and CLI

| Tool | What for |
|---|---|
| [`tools/gildwerk.py`](tools/gildwerk.py) – **chief CLI** | `stand`, `claim`, `instructions`, `run`, `assets push`, `storybauer` … plain Python, no extra packages |
| [`installer/`](installer) | Installer for Windows (`install.cmd`) and Mac/Linux (`install.sh`): runner, story builder bridge, A.I test player, test rig, memory sync, AI usage, overall-picture watch |
| **MCP** `<address>/api/mcp` | For Claude, ChatGPT, Gemini, Cursor and others – guide: [docs/AI-CONNECTION.md](docs/AI-CONNECTION.md) |
| **REST** `<address>/api/…` | Description at `<address>/api/openapi.json` |

Step-by-step guide for the tools, no programming knowledge needed: [docs/TOOLS-GUIDE.md](docs/TOOLS-GUIDE.md).

## Settings

| Variable | Meaning | Default |
|---|---|---|
| `K9_URL` | Address people use to reach the portal, no trailing slash; basis of invitation links | `http://localhost:8090` |
| `K9_PORT` | Port the program listens on | `8090` |
| `K9_DATA` | Data folder (database, images, builds) | `data` next to `server.py`, `/data` in the container |
| `K9_NAME` | Portal name as long as none is set in the portal | `Mein Projekt` in the start scripts |
| `K9_BUILDS` | Separate folder for build packages | `<data>/builds` |
| `K9_BUILDS_URL` | Web address of that folder; downloads redirect there | – |
| `K9_SENDMAIL` | Path to `sendmail` for invitations by mail (optional) | `/usr/sbin/sendmail` |
| `K9_MAIL_FROM` | Sender of the mails | `noreply@<host from K9_URL>` |

Name, subtitle, logo, accent colour and login text are set without code under **Team → Appearance**.
→ [Backup and update](https://wikigw.zerokool.ch/en/sichern-aktualisieren.html)

## Security

- **The server checks permissions** on every request, not just the interface.
- **Agent keys** have at most their owner's rights and **never admin rights**. **Game keys** can only send reports.
- **Approval:** agents created by members only appear in `CLAUDE.md` and `AGENTS.md` after an admin approves them.
- **Internet:** the portal itself only speaks HTTP. For access over the internet, put a reverse proxy with HTTPS in front
  (Caddy, Nginx Proxy Manager, Traefik or a tunnel); `K9_URL` then points to the `https://` address.
- **No admin left?** Restart the portal: if there is no active admin, a new setup code appears.

→ [Security and permissions](https://wikigw.zerokool.ch/en/sicherheit-rechte.html)

## Contributing

**Found a bug in Gildwerk or have an idea for the portal?** Report it under
**[Bugs & ideas](https://wikigw.zerokool.ch/feedback/?lang=en)** in the wiki – with a screenshot, status and reply, so you
can follow what becomes of it. Code changes are welcome as an issue or pull request here on GitHub.

Contributions are welcome. The server stays one file using the Python standard library, the interface needs no build step,
every visible text is bilingual, and every change to the portal updates the wiki in German and English.
Details in **[CONTRIBUTING.md](CONTRIBUTING.md)** (German).

| File | Contents |
|---|---|
| `server.py` | The whole server: tables, API, login, files; one SQLite database per project |
| `static/app.js` | The interface in plain JavaScript |
| `static/lang-en.js` | English texts |
| `tools/` | Chief CLI, tools, wiki build |
| `docs/wiki/` | The help wiki (DE and EN) |
| `integrations/` | Templates for Unreal, Unity and Godot |
| `installer/`, `standalone/` | Installers; start scripts, Dockerfile, Compose, Unraid template |

## License

GNU Affero General Public License, version 3 (`AGPL-3.0-only`) – see [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).

You may use, change and share it. Anyone who distributes a modified version or offers it to others over a network puts it
under the AGPL 3.0 as well and offers the source code – the «Source code» link in the footer takes care of that. The note
«made with ♥ by zerokool.ch» stays in every version.

<br>

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/logo/gildwerk-bildmarke-dark.svg">
    <img src="docs/brand/logo/gildwerk-bildmarke-light.svg" alt="" width="40">
  </picture><br>
  <sub>made with ♥ by <a href="https://zerokool.ch">zerokool.ch</a></sub>
</div>
