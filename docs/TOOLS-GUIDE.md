# Tools on your computer – guide

The portal runs on a server. Some things it cannot do itself, because they happen **on your computer**: your game lives
there, your AI subscription is signed in there (Claude Code, Codex …), the test rig runs there. Small tools handle
this. This guide shows step by step how to set them up – no programming knowledge needed.

> In short: install Python, get a key in the portal, start `install.cmd` (Windows) or `install.sh` (Mac/Linux),
> answer the questions. Done. The installer does the rest.

## Which tool for what?

| Tool | What it does | Who needs it | Guide |
|---|---|---|---|
| Runner (agents) | fetches jobs from the job board and lets your AI do them | every developer who lets agents work | [Runner](tools/TOOL-RUNNER.md) |
| Story builder bridge | answers questions on the «Story builder» page with your AI | whoever develops the story with AI | [Story builder bridge](tools/TOOL-BRIDGE.md) |
| A.I test player | fetches released test jobs and lets an AI play the game | the computer where the game is tested | [A.I test player](tools/TOOL-TEST-PLAYER.md) |
| Test rig live | starts a test run and shows it live on the «Test rig» page | whoever runs performance tests | [Test rig](tools/TOOL-TEST-MACHINE.md) |
| Memory sync | syncs the agents' memory (CLAUDE.md, AGENTS.md, Claude memory) with the portal | every developer with agents | [Memory sync](tools/TOOL-MEMORY.md) |
| Assets push | uploads new and changed images, sounds, models to the portal | whoever builds assets | [Assets push](tools/TOOL-ASSETS.md) |
| AI usage | reports tokens, requests and quotas of your AI tools to the statistics | every developer with an AI subscription | [AI usage](tools/TOOL-AI-USAGE.md) |
| Overall picture watcher | creates the status report of the «Overall picture» page when someone requests it | one computer in the team is enough | [Overall picture watcher](tools/TOOL-OVERVIEW.md) |

You do not have to set up everything. The installer asks for each tool whether you want it.

## What you bring yourself

- **Python 3.9 or newer** (free, step 1). The portal itself needs 3.10; the tools already run on 3.9.
- **A key from the portal** (step 2).
- **Your AI tool**, if an agent should work: e.g. Claude Code (`claude`), Codex (`codex`) or a local model with Ollama. It must be installed and signed in on your computer. Gildwerk uses your own subscription; it never sends AI requests to a provider in your name.
- **Your game repo** (the folder with your game's code), if an agent should work in it.

## Step 1: install Python

**Windows:** Start menu › open «Command Prompt» and type:

```
winget install Python.Python.3.12
```

Or download it from https://www.python.org/downloads/; while installing be sure to tick **«Add python.exe to PATH»**.

**Mac:** https://www.python.org/downloads/ › «Download Python» › open the package. Or with Homebrew: `brew install python`.

**Linux:** usually already there. Otherwise `sudo apt install python3` (Debian/Ubuntu) or `sudo dnf install python3` (Fedora).

**How you can see that it worked:** open a new command prompt or terminal window and type `python --version`
(Mac/Linux: `python3 --version`). You see e.g. `Python 3.12.8`.

## Step 2: get a key in the portal

1. In the portal, pick the right project at the top right.
2. Click your **profile picture** top right and choose **Connect my agent** (or page **Agents** › **Generate key** on your
   agent).
3. Copy the key. It is shown only this once.

An **agent key** has the page rights of your account in this project, but never admin rights. That is enough for all tools:
runner and bridge need the AI jobs page, memory sync the Memory page, test rig the Test rig page, A.I test player the A.I test
player page, overall picture the Overall picture page. An admin decides which pages your account has under Team › Roles &
rights. Never put the key in the repo or in the game and never send it to anybody – every developer creates their own.

## Step 3: get the installer and start it

The installer is in the Gildwerk repo in the folder `installer/` (or as the package `Gildwerk-Werkzeuge-windows.zip` or
`Gildwerk-Werkzeuge-linux-mac.zip` if your portal offers it for download). Unpack a package completely first.

**Windows:** in the folder `installer\windows` (or the unpacked package) double-click **`install.cmd`**. If Windows asks
«Do you want to run this app?», confirm with «Run».

**Mac/Linux:** open a terminal in the folder `installer/linux-mac` and type:

```
bash install.sh --lang en
```

On Windows in English: `install.cmd -Sprache en`.

## Step 4: answer the questions

The installer checks Python first and copies the tools to `<home folder>/.gildwerk/werkzeuge`. Then it asks:

| Question | What to enter |
|---|---|
| Portal address | the address you use in the browser, e.g. `https://portal.example.com` |
| API key | paste the key from step 2 (right-click or Ctrl+V). Nothing shows while typing – that is on purpose. |
| Project short name | leave empty if the key comes from the Connection page (it knows its project) |
| Your name or the name of this computer | this is how you appear in the portal as worker, e.g. `Laura-Laptop` |
| Language of the tools | `de` or `en` |
| Set up tool …? | `y` for the tools you want, else `n`. Then two or three questions each follow (see the tool's page). |
| Start … automatically? | `y`: the tool starts by itself at every login (AI usage: hourly) |

The answers end up in `<home folder>/.gildwerk/config.json`. This file is yours only; it is not in the repo and is never
uploaded.

**Without questions (for scripts and test machines):** put the key into the environment variable `GILDWERK_KEY` (never on the
command line) and start the installer like this:

```
install.cmd -Unbeaufsichtigt -Url https://portal.example.com -Werkzeuge runner,memory -Aufgaben runner
bash install.sh --unbeaufsichtigt --url https://portal.example.com --werkzeuge runner,memory --dienste runner
```

More: `-Projekt`/`--projekt`, `-Name`/`--name`. If something required is missing, the installer stops with a message instead
of waiting. The same directly: `python gildwerk_config.py einrichten --ja --werkzeuge runner,memory`.

## Step 5: check that everything runs

**How you can see that it runs:**

1. At the end the installer checks every tool you set up: `OK  <tool> …` or `--  <tool> … – does not work: <reason>` (e.g. the
   account lacks a page). At the very end it says it is ready for the tools you set up.
2. Any time later: in the folder `<home folder>/.gildwerk` double-click `start-pruefen.cmd` (Mac/Linux: `bash ~/.gildwerk/start-pruefen.sh`).
3. Tools started automatically: Windows › Task Scheduler › folder **Gildwerk** › status «Running». Linux: `systemctl --user status 'gildwerk-*'`. Mac: `launchctl list | grep gildwerk`.
4. Logs: `<home folder>/.gildwerk/logs/<tool>.log` – every action with its time.
5. In the portal: the **job board** shows your name as worker as soon as your runner has taken a job.

## Starting tools by hand

The folder `<home folder>/.gildwerk` holds start files: `start-runner`, `start-bruecke` (bridge), `start-testspieler`
(test player), `start-memory`, `start-ki-verbrauch` (AI usage), `start-gesamtbild` (overall picture), `start-testrechner`
(test rig) (Windows `.cmd`, Mac/Linux `.sh`), plus `start-pruefen` (test the connection) and `start-einrichten`
(change settings). A window stays open while the tool runs; closing it stops the tool.

Change single settings without answering everything again:

```
python ~/.gildwerk/werkzeuge/gildwerk_config.py setzen runner.cmd "claude -p --permission-mode acceptEdits"
python ~/.gildwerk/werkzeuge/gildwerk_config.py zeigen
```

## Several developers with their own agents

Gildwerk is built for several developers working on the same project at the same time, **each with their own agents and
their own AI quota**. This is how:

1. **Everybody installs the tools on their own computer** (this guide, steps 1 to 5).
2. **Everybody creates their own key** in the portal (Connection › «Create key for agents»), signed in with their own account. Never share keys.
3. **Everybody gives their computer its own name** (question «Your name or the name of this computer»). The job board then shows whose agent works on what, and the statistics count usage per developer.
4. **Everybody uses their own AI subscription**: the runner calls the AI tool signed in on that computer. Noah's runner uses Noah's Claude quota, Laura's runner Laura's Codex quota.
5. **Split the roles** so the agents do not get in each other's way: e.g. Noah's runner with role `entwickler`, Laura's with role `tester`. A job is only ever taken by one runner – two runners with the same role share the work without doing anything twice.
6. **Everybody knows the state**: job board, bugs, ideas and the project knowledge live in the portal. With the [memory sync](tools/TOOL-MEMORY.md) all agents get the same instruction files (CLAUDE.md, AGENTS.md) and what other agents have learnt.
7. **Only one** needs to run the [overall picture watcher](tools/TOOL-OVERVIEW.md); the report applies to everybody.

The code itself is shared through Git as usual (each agent works in its developer's copy of the repo).

## Several projects on one computer

For a second project with its own key: `install.cmd -Profil secondGame` or `bash install.sh --profil secondGame`.
The settings then live in `config-secondGame.json`, the tasks are called e.g. «Gildwerk runner (secondGame)».

## Updating

Get the new version of the repo or package and start the installer again. It keeps your answers (press Enter) and only
replaces the tools.

## Removing

Windows: double-click `<home folder>\.gildwerk\uninstall.cmd`. Mac/Linux: `bash ~/.gildwerk/uninstall.sh`.
It removes the automatic starts and the tools. It deletes the settings with your key only if you agree. Afterwards revoke
the key in the portal (Team › AI access).

## Security

- The key is only in `<home folder>/.gildwerk/config.json` (on Mac/Linux readable only by you) and is never shown (`zeigen` shortens it).
- Environment variables `GILDWERK_URL`, `GILDWERK_KEY`, `GILDWERK_PROJECT` win over the file – handy for servers and scripts.
- Use `https://`. With `http://` to another computer the tools warn you, because the key would travel readable over the network.
- Jobs may contain text written by players. The runner marks it as data for the AI. Still give your agent only the rights it needs.

## Troubleshooting

| Message | What to do |
|---|---|
| «Python 3.9 or newer was not found» | Step 1. Then close the window and start the installer again. On Windows a restart often helps. |
| Windows opens the Microsoft Store when typing `python` | Install Python as in step 1; the installer then uses `py -3`. |
| «No connection set up» | Run `start-einrichten` or the installer again. |
| «Portal not reachable» | Test the address in the browser. Is `https://` and the name right? Is the portal running? Company VPN needed? |
| «The key is not accepted» / «Error 401» | Key copied wrongly, deleted or from another portal: create a new one and run `start-einrichten`. |
| «Error 403 … lacks the rights» | A game key, or your account lacks the tool's page. `start-pruefen` shows which one; an admin grants it under Team › Roles & rights. |
| «Error 404 … Not found» | The portal is older than the tools, or the project short name is wrong. |
| «Setting runner is missing cmd» | `gildwerk_config.py setzen runner.cmd "claude -p"` or `start-einrichten`. |
| Task in Task Scheduler does not start | Read the log `logs/<tool>.log`; start the window `start-<tool>` by hand and read the message. |
| Linux: service stops at logout | Run `loginctl enable-linger $USER` once. |

Every tool page has its own troubleshooting section as well.

## For advanced users

All tools are plain Python files without extra packages and have a help: `python gildwerk_ki_usage.py --help --lang en`.
Where it makes sense, `--dry-run` shows what would happen without changing anything. The starter
`gildwerk_start.py <tool>` reads the settings and starts the tool; `--waechter` restarts it after an error,
`--protokoll auto` writes to `~/.gildwerk/logs/`. `python tools/gildwerk_paket.py` builds the download packages.
The tools' commands and settings keep their German names (e.g. `setzen`, `einrichten`, `runner.cmd`) in both languages.

Deutsche Fassung: [ANLEITUNG-WERKZEUGE.md](ANLEITUNG-WERKZEUGE.md)
