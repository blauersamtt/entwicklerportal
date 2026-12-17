# Dominion Entwicklerportal (Developer Portal)

**A portal for small game and software projects: bugs, ideas, story, builds and test rounds in one place – for you and your test team.**
made with ♥ by zerokool.ch · License: AGPL 3.0 · 🇩🇪 [Deutsche Anleitung](README.md)

The portal was built to develop a game together with friends: they download the latest build, report bugs with screenshots,
suggest ideas and help write the story. The project lead sees at a glance what is open.
You can set it up for your own project, rename it, give it your own logo and rebuild it as you like.

- **No dependencies:** a single Python program (`server.py`) plus the `static` folder. Python standard library only,
  no Node, no build step, no database to install (one SQLite file).
- **Runs anywhere:** locally on Windows, Linux, macOS, as a Docker container, on Unraid.
- **Setup wizard:** on first start it walks you through admin account, name, logo and colour.
- **Two languages:** German and English, one click to switch; the default follows the browser language.
- **AI connection:** Claude, ChatGPT, Gemini and others work along through MCP or the REST API – see [docs/AI-CONNECTION.md](docs/AI-CONNECTION.md).

## What it does

| Area | What's inside |
|---|---|
| **Overview** | What's new, what's open, team activity |
| **Bugs** | Report with images and logs, severity, priority, assignee, status, "Me too", saved filters, kanban, merge duplicates |
| **Ideas** | Suggest, vote, discuss, plan or reject |
| **Story and world bible** | Write chapters in the editor; members suggest changes per paragraph, an admin accepts or rejects; versions |
| **Builds** | Downloadable packages (the latest three are kept), notes per build, every report belongs to a build |
| **Test plan** | Checklist and survey per build |
| **Tasks** | Open decisions and check items for the project lead to click through |
| **Changelog, handovers, spec** | Texts the team should read, with versions |
| **Chat** | Channels for the team |
| **Team** | Accounts by invitation or created directly, roles (admin, member), page rights, password links |
| **API and AI** | Everything also works through the HTTP API (`api/…`, described in `api/openapi.json`) and through MCP (`api/mcp`), with API keys for scripts and AI assistants |
| **Notifications and search** | Bell for status changes and comments, search across everything |

Some pages ("Cockpit", "Assets") and the "report a bug from inside the game" hook are filled by your own tools through the API.
In a fresh installation they are empty until you send data – or you rebuild them.

## Customise without code

As admin on **Team → Appearance** (and already in the setup wizard):

- **Portal name** (header, browser title, invitations)
- **Subtitle**
- **Logo** (PNG, JPG or WEBP, up to 1 MB; also becomes the browser tab icon)
- **Accent colour**
- **Text on the sign-in page**
- Light or dark theme and the language are each person's own choice.

The only thing that is fixed and not configurable is the footer "made with ♥ by zerokool.ch · AGPL 3.0 · Source code".

---

## Installation A: local (without Docker)

### Requirement

Python **3.9 or newer**. Check:

```
python --version
```

- **Windows:** install from [python.org](https://www.python.org/downloads/) and tick "Add python.exe to PATH" during setup.
- **Linux:** usually present (`python3 --version`), otherwise e.g. `sudo apt install python3`.
- **macOS:** from python.org or `brew install python`.

### Step by step

1. **Download:** "Code → Download ZIP" above and unpack, or
   ```
   git clone https://github.com/blauersamtt/entwicklerportal.git
   cd entwicklerportal
   ```
2. **Set the address:** open `standalone/start.bat` (Windows) or `standalone/start.sh` (Linux, macOS) in a text editor.
   What matters is `K9_URL`: the address **your people** type into their browser. Invitation links are built from it.
   - Only you on this machine: `http://localhost:8090` (default) is fine.
   - Others on the same network: your machine's address, e.g. `http://192.168.1.20:8090`.
3. **Start:**
   - Windows: double-click `standalone\start.bat`.
   - Linux, macOS: `sh standalone/start.sh`
4. The window shows a line like
   ```
   EINRICHTUNG: Noch kein Admin. Einrichtungscode: AbC…
   Einrichtungslink: http://localhost:8090/#/einladung/AbC…
   ```
   Open the **setup link** ("Einrichtungslink") in your browser, or open `http://localhost:8090` and type the setup code.
   The same link is in the file `standalone/data/ERSTER-ADMIN.txt`.
5. The **setup wizard** takes you through: create admin account → name, logo, colour → done.
6. Invite your people under **Team**.

The portal runs as long as the window is open. Stop with `Ctrl+C` or by closing the window.

### Letting others on the network in

- Allow incoming connections on the port (default 8090) in the machine's firewall.
- Set `K9_URL` to the address the others type (see step 2) and restart.

### Running permanently (Linux, systemd)

`/etc/systemd/system/entwicklerportal.service`:

```
[Unit]
Description=Entwicklerportal
After=network.target

[Service]
User=portal
WorkingDirectory=/opt/entwicklerportal
Environment=K9_URL=http://192.168.1.20:8090
Environment=K9_DATA=/var/lib/entwicklerportal
ExecStart=/usr/bin/python3 /opt/entwicklerportal/server.py
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Then `sudo systemctl enable --now entwicklerportal`. `journalctl -u entwicklerportal` shows the setup code.

---

## Installation B: Docker

### Requirement

Docker with Compose (Docker Desktop on Windows/macOS, `docker` and `docker compose` on Linux).

### With Docker Compose (recommended)

1. Get the repository:
   ```
   git clone https://github.com/blauersamtt/entwicklerportal.git
   cd entwicklerportal/standalone
   ```
2. In `docker-compose.yml` set `K9_URL` to the address your people use (e.g. `http://192.168.1.20:8090`).
   Different port: change the left side of `"8090:8090"`, e.g. `"9000:8090"`, and use the same port in `K9_URL`.
3. Build and start:
   ```
   docker compose up -d --build
   ```
4. Look up the setup code:
   ```
   docker compose logs portal
   ```
   Open the setup link in your browser and follow the wizard.

The data (database `portal.db`, images, builds) lives in the Docker volume `portal-data`. Back up:

```
docker run --rm -v standalone_portal-data:/data -v "$PWD":/backup alpine tar czf /backup/portal-data.tar.gz -C /data .
```

Prefer a plain folder? `docker-compose.yml` contains the `./data` variant; create the folder first and give it to the container user (`mkdir -p data && sudo chown 99:100 data`), otherwise the portal cannot write.

### Without Compose

In the repository's root folder:

```
docker build -f standalone/Dockerfile -t entwicklerportal:latest .
docker run -d --name entwicklerportal --restart unless-stopped \
  -p 8090:8090 \
  -e K9_URL=http://192.168.1.20:8090 \
  -v /path/to/data:/data \
  entwicklerportal:latest
docker logs entwicklerportal
```

The container runs as user `99:100`. The data folder on the host must be writable for it
(`chown -R 99:100 /path/to/data`).

### Unraid

1. Get the repository onto the server (Unraid terminal):
   ```
   cd /mnt/user/appdata
   git clone https://github.com/blauersamtt/entwicklerportal.git entwicklerportal-src
   cd entwicklerportal-src
   docker build -f standalone/Dockerfile -t entwicklerportal:latest .
   ```
   (Without `git`: unpack the ZIP from GitHub to `/mnt/user/appdata/entwicklerportal-src`.)
2. Copy the template:
   ```
   cp standalone/unraid-entwicklerportal.xml /boot/config/plugins/dockerMan/templates-user/
   ```
3. In the Unraid menu **Docker → Add Container**, choose **Entwicklerportal** under "Template".
4. Check: **Web port** (8090), **Data** (`/mnt/user/appdata/entwicklerportal`), **Address** (e.g. `http://tower:8090` or the server's IP). **Apply**.
5. Click the container icon → **Logs**: the setup link is there. Open it and follow the wizard.

`99:100` is `nobody:users` on Unraid, so permissions in appdata fit by themselves.

### Updating

```
git pull
docker compose up -d --build        # or docker build … and restart the container
```

Data in the volume is kept; the portal creates new tables itself on start.

---

## Connecting AI assistants

The portal ships with an MCP endpoint (`<address>/api/mcp`) and an OpenAPI description (`<address>/api/openapi.json`).
In short:

1. Create an account for the AI under **Team** (role Member recommended).
2. Generate a key under **Agents → Connection → More AI access**.
3. Enter it in the AI program, for example Claude Code:
   ```
   claude mcp add --transport http portal https://YOUR-PORTAL/api/mcp --header "X-Api-Key: YOUR-KEY"
   ```

The full guide for Claude (Code, Desktop, claude.ai), ChatGPT (custom GPT, connector), Gemini (CLI, API), Cursor, VS Code
and your own scripts is in **[docs/AI-CONNECTION.md](docs/AI-CONNECTION.md)**.

<!-- gw-installer -->
**Tools on your computer** (runner for agents, story builder bridge, AI test player, test machine, memory sync, AI usage, overview watcher) are set up with the installer in `installer/` – step by step, no programming needed: **[docs/TOOLS-GUIDE.md](docs/TOOLS-GUIDE.md)**. Several developers each install them on their own computer, with their own agent key and their own AI subscription.

## Settings (environment variables)

| Variable | Meaning | Default |
|---|---|---|
| `K9_URL` | Address under which people reach the portal, without trailing slash. Basis of invitation links. | `http://localhost:8090` |
| `K9_PORT` | Port the program listens on | `8090` |
| `K9_DATA` | Data folder (database, images, builds) | `data` next to `server.py`, `/data` in the container |
| `K9_NAME` | Portal name as long as none is set in the portal | `Mein Projekt` in the start scripts |
| `K9_BUILDS` | Separate folder for build packages | `<data>/builds` |
| `K9_SENDMAIL` | Path to `sendmail` for invitations by email (optional; without it you pass the links on yourself) | `/usr/sbin/sendmail` |
| `K9_MAIL_FROM` | Sender of the emails | `noreply@<host from K9_URL>` |

## Operation

- **Backup:** copy the data folder, safest while the portal is stopped.
- **Reachable from the internet:** the portal itself only speaks HTTP. Put a reverse proxy with HTTPS in front
  (Caddy, Nginx Proxy Manager, Traefik or a tunnel) and set `K9_URL` to the public `https://` address.
  Without HTTPS, sign-ins do not belong on the internet.
- **No admin left / password lost:** stop and start the portal – if there is no active admin, a setup code appears again
  in the log and in `ERSTER-ADMIN.txt`.
- **Emails** (invitations, password links) are currently sent in German.

## Rebuild it for yourself

The code is deliberately simple so that you can change it:

| File | Content |
|---|---|
| `server.py` | Everything server-side: tables (section `SCHEMA`), API (function `dispatch`, one `case` per endpoint), sign-in, files, MCP |
| `static/app.js` | The whole interface in plain JavaScript: navigation (`NAV`), one function per page (`…View`), table `VIEWS` |
| `static/style.css` | Looks; colours as CSS variables at the top (`:root`), light theme under `[data-theme="light"]` |
| `static/editor.js`, `widgets.js`, `dictate.js`, `theme.js` | Text editor, charts, dictation, theme switch |
| `static/i18n.js`, `static/lang-en.js` | Language switch and English texts |
| `tools/` | Helper scripts: mark new texts in the code for translation |
| `standalone/` | Start scripts, Dockerfile, Compose file, Unraid template |

Typical changes:

- **Hide a page:** remove its entry from `NAV` in `app.js`.
- **Your own page:** write a function `myView(main)`, add it to `VIEWS` and `NAV`; plus a `case` in `dispatch`.
- **Change terms** (e.g. "Story" → "Documentation"): German in `app.js`, English in `lang-en.js`.
- **Another language:** German is the source language in the code; every visible text sits in `T('…')`. Copy `static/lang-en.js`
  (e.g. to `lang-fr.js`), translate the values, load the file in `index.html` and add it to `LANGS` in `static/i18n.js`.
  Where a translation is missing, the German text shows.

After a change, restarting the program (or `docker compose up -d --build`) is enough.

## License

GNU Affero General Public License, version 3 (`AGPL-3.0-only`), see `LICENSE` and `NOTICE.md`.

In short: you may use, change and pass it on. Whoever passes on a changed version or offers it to others over a network
also puts it under the AGPL 3.0 and offers the source code – the "Source code" link in the footer takes care of that.
The notice **"made with ♥ by zerokool.ch"** stays in every version.
