---
titel: Connection (step-by-step wizard)
thema: agenten
reihenfolge: 5
kurz: Connect the game and AI agents to the project in four steps – the portal recognizes finished steps by itself.
stichworte: connection, game key, reporting feature, connect, download tools, MCP, wizard
---
The **Connection** page guides you in four steps through everything that connects the project to the outside world. The portal
ticks the boxes itself; only the next open step is expanded.

![The connection page with four steps](bild:anbindung)

1. **Create game key**: this allows your game to send bugs and ideas to this project.
2. **Build the reporting feature into the game**: choose your engine, copy the ready-made job (prompt) and let Claude Code or Codex
   build it in; sample code and a PowerShell test are included. Details: [Connect the game](spiel-anbinden).
3. **Connect AI agents**: every developer connects their own agents with their own key (see [Agents](agenten)). This is also where you find the MCP address and the commands for Claude Code and the Chief CLI.
4. **Install tools**: download the packages for Windows and for Mac/Linux with installer (see [Tools](werkzeuge)).

> [!WARNING]
> The game key may only send reports (bugs, ideas, crashes, play time). Even so: never write it into the source code or into
> a shipped build. Players connect via the browser (see [Connect players](spieler-verbinden)).

## More AI access {#ki-zugaenge}

At the very bottom of the page – for admins only – is the step **More AI access (ChatGPT, Gemini, Claude Desktop …)**.
It used to be the "AI access" card on the [Team](team) page. The address `#/anbindung/ki` opens it directly.

![More AI access on the Connection page](bild:ki-zugaenge)

**Own agent or AI access?**

- **Own agent** ([Agents](agenten) page): for AI tools that pick up [AI jobs](auftragsbrett) and work in
  the code (Claude Code, Codex, Gemini CLI …). Every developer connects their agents with their own agent key; it never
  has admin rights.
- **AI access** (here): for chat assistants that work with you on content – e.g. ChatGPT as a custom GPT, Gemini or
  Claude Desktop on story, story ideas and world bible. The key belongs to an account and has exactly its rights.

How to set up AI access:

1. Create an account for the AI under [Team](team), e.g. `chatgpt`. Role **Member** is recommended: the AI makes
   suggestions you decide on; as **Admin** it could change chapters directly.
2. On **Connection**, expand the step **More AI access**, pick the account, name the key and click **Generate key**.
3. Copy key, schema address and MCP address – the key is shown only this once. How to continue in each program is
   described under [AI connection](ki-anbindung).

Below that you find the **AI access in this project**. Under **All keys of the project** you also see every other key
with its **type**: game key, "Agent: name", project key for agents or AI access. Use the **Type** field to filter the list.
**Revoke** makes a key invalid immediately; agent keys are best renewed or revoked on the agent's card.

## Set up measuring {#messen-einrichten}

Step 5 of the Connection sets up what the [Cockpit](cockpit#kennzahlen) and the [Statistics](statistik) measure:

1. **Play time**: choose the engine, copy the task for the AI tool, send a trial session (see [Measuring play time](spielzeit-messen)).
2. **AI usage**: the [AI usage](werkzeug-ki-verbrauch) tool on every developer computer; agents and the runner report themselves (see [AI usage](ki-nutzung)).
3. **Working time**: the portal measures itself; stopwatch and entries by hand add to it (see [Team and roles](statistik-team)).
4. **Expenses**: only with the «Finance» right (see [Expenses and budget](ausgaben-budget)).

A checklist shows what already arrives.
