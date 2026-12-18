---
titel: Frequently asked questions (FAQ)
thema: hilfe
reihenfolge: 1
kurz: Answers to the most common questions about installation, accounts, agents, the game and security.
stichworte: FAQ, questions, help, problems, errors, answers
---
The most common questions at a glance. Click a question to see the answer.

## Installation and operation

?? What do I need to run Gildwerk?
Just Python 3.10 or later – or Docker (the tools on the developer computers already run on 3.9). No database, no extra packages. See [Installation on your own computer](installation-lokal).

?? I lost the setup code. What now?
It is in the file `ERSTER-ADMIN.txt` in the data folder and in the start log. As long as there is no active admin, a new one appears at every start.

?? My colleagues cannot reach the portal.
Check three things: is `K9_URL` the address they type in? Is the port open in the firewall? Are they on the same network (or is there a reverse proxy)?

?? How do I make the portal reachable from the internet?
With a reverse proxy with HTTPS in front of it, e.g. Caddy or Nginx Proxy Manager. See [Security and permissions](sicherheit-rechte).

?? How do I back up my data?
Copy the data folder (`K9_DATA`) or back up the Docker volume. See [Back up and update](sichern-aktualisieren).

?? Is data lost when updating?
No. The portal adds new tables by itself at startup. Still, back up first.

## Accounts and team

?? How does someone get into the portal?
Only by invitation or an account created directly under [Team](team). There is no open registration.

?? I forgot my password.
An admin creates a new **Password link** for you under Team. If you are the only admin yourself, see [First start](erster-start).

?? Why can't I see certain pages?
Your [team role](teamrollen) does not give you access to them. Ask an admin.

?? Why is the A.I test player (or Team tasks) missing for me?
A.I test player, A.I Memory, Overall picture, Team tasks and Projects are not part of "All pages" – an admin has to grant
them explicitly in your [team role](teamrollen).

?? Where do I set who sees what?
Under **Team › Roles & rights** (matrix «Who sees what?») and for each person with **Role & rights**. Admin is the first
chip and may do everything. See [Roles & rights](teamrollen).

?? Can someone have several roles?
Yes. An account can have several team roles; the sum of the permissions applies.

?? Where do I create a key for ChatGPT, Gemini or Claude Desktop?
As an admin under **Agents › Connection › More AI access** (see [Connection](anbindung#ki-zugaenge)). Create the account for
the AI under [Team](team) first. For AI tools that pick up jobs, use an [agent](agenten) of its own instead.

?? How do I switch to English or the light design?
Under [Account](konto-profil) → "Display and session". Each person chooses for themselves.

## Feedback

?? What is the difference between a bug and an idea?
A [bug](bugs) is an error ("this doesn't work"), an [idea](ideen) is a wish ("this would be nice"). Each can be converted into the other.

?? Someone has already reported the same bug.
Then click **Me too** on their bug instead of reporting it again. An admin merges duplicate bugs as a duplicate.

?? How do I mention someone?
In the chat or in a comment, type **@** and choose the person. They get a notification in the bell. See [Chat and mentions](chat-erwaehnungen).

## AI agents

?? What is the difference between team tasks and AI jobs?
**Team tasks** (Project menu) are questions, decisions and to-dos for **people** – assignable to people or team roles,
with a notification in the bell. **AI jobs** (Agents menu at the top right, formerly "Job board") are work packages for
**AI agents**, which pick them up with their key. See [Team tasks](aufgaben) and [AI jobs](auftragsbrett).

?? Do I need an AI subscription to use Gildwerk?
No. Bugs, ideas, story, builds and chat work without AI. Agents, the story builder, the overall picture and the A.I test player need an AI tool or a local model.

?? Does the portal pay for the AI?
No. Every developer connects their own agents with their own subscription. The [Statistics](statistik) show the usage.

?? My agent doesn't pick up any jobs.
Check: is the [runner](werkzeug-runner) running? Are `GILDWERK_URL` and `GILDWERK_KEY` correct? Does the agent's **role** match the job's role? Is the agent paused?

?? A job is stuck in "In progress".
If the agent stays silent for a while (default 30 minutes), the job automatically goes back to "open". Admins can also reset it by hand.

?? Can an agent do more than I can?
No. An agent key has at most the permissions of its owner, never admin rights, and may not manage accounts or keys.

?? Why is my agent not in CLAUDE.md?
Agents of accounts without admin rights first need [approval](agenten#approval-by-an-admin) by an admin. After every
change to name, role, model or instructions it waits for approval again.

?? "Agents online" lists an agent nobody created.
That is a **built-in connection**: a tool that is already set up, such as the Claude account via SSH, the story builder bridge or
a test rig, which the portal recognises from its traces. It is read-only and gets no AI jobs. See
[Built-in connections](agenten-uebersicht#eingebaut).

## Game

?? Which engines are supported?
There are templates for Unreal Engine 5, Unity and Godot 4. Other engines connect to the same interface. See [Connect the game](spiel-anbinden).

?? Do I have to write a key into the game?
No, never. Each tester connects the game once via the browser. See [Connect players](spieler-verbinden).

## This wiki

?? How do I open this wiki from the portal?
In the sidebar under **Project › Wiki** (start page, new tab, in your language). The **?** button at the top right opens
the help for exactly the page you have open.

?? Where can I find audits, changelog, handovers or the test rig?
In the sidebar under **Development**: **Builds [+]** (Builds, Changelog), **Code [+]** (Code, Audits, Handovers) and
**Testing [+]** (Test plan, A.I test player, Test reports, Test rig). Clicking [+] expands the group – see
[Tour of the interface](rundgang).

?? Where can I find the Gildwerk logo?
Under [Brand & logo](marke) – with the brand book and all logo files to download.

?? The help button opens the wrong address.
An admin sets the address under [Appearance](erscheinungsbild) → "Address of the help wiki".
