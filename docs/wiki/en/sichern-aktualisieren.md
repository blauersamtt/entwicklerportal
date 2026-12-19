---
titel: Backing up and updating
thema: verwaltung
reihenfolge: 3
kurz: Back up the data folder, install a new version and move to another computer.
stichworte: backup, back up, update, upgrade, move, migration, data folder, volume, database
---
Everything created in the portal lives in the **data folder** (`K9_DATA`): databases, images, attachments, builds and assets.
Whoever backs up this folder has everything.

## Backing up

| Installation | How to back up |
|---|---|
| **Local** | Stop the portal and copy the folder `standalone/data` (or your `K9_DATA`) |
| **Docker** | Back up the volume `portal-data` as an archive (command under [Docker](installation-docker)) |
| **Unraid** | Include the folder `/mnt/user/appdata/gildwerk` (older installs: `appdata/entwicklerportal`) in your usual backup |

> [!TIP]
> Ideally, back up automatically at night and keep several copies. A copy taken while the portal is running is usually usable;
> a copy taken while the portal is stopped is safer.

## Updating

### Right in the portal

At most every six hours the portal asks GitHub whether there is a new Gildwerk version. If there is, **admins** see a notice
at the top, **New version: Gildwerk …**, with **[What's new?](neuigkeiten)**, **Install now** and **Later**. To check by hand, click
**Updates** at the bottom of the sidebar.

**Install now** downloads the new version, checks it, backs up the old one and restarts the portal. After about a minute the
page reloads by itself. Only the program is replaced (`server.py`, `static`, `tools`, `docs` …), **never the data folder**.
The last three old versions are kept as zip files in `<data folder>/updates/`.

The button only appears when the portal may change itself – that is, when it runs with `start.bat` or `start.sh` from an
unzipped ZIP. Otherwise the notice says what to do:

| How the portal runs | Update |
|---|---|
| `start.bat` / `start.sh` (unzipped ZIP) | **Install now** in the portal |
| Git working copy | `git pull`, restart the portal |
| Docker, Unraid | build the new image, recreate the container (data in the volume stays) |
| Web hosting (CGI) | the operator copies the files by hand |

Switch off: `K9_UPDATE_CHECK=0` (no more checks) or `K9_UPDATE_INSTALL=0` (notice only, no installing).
Your own mirror instead of GitHub: `K9_UPDATE_BASE=https://…` (holding `VERSION` and `gildwerk.zip`).

### By hand

1. Back up the data folder.
2. Get the new version (`git pull` or unzip the new ZIP – do not overwrite the data folder while doing so).
3. Restart the portal (Docker: `docker compose up -d --build`).
4. On startup, the portal adds new tables and settings by itself. Your data is kept.

> [!NOTE]
> **Web hosting without its own service (CGI):** there the portal never runs permanently. Every call of
> `python server.py --claude …` or `--bruecke …` then brings the databases up to date – or once `python server.py --init`
> (sets up the data and exits).

## Moving

Copy the data folder to the new computer, point `K9_DATA` to it, set `K9_URL` to the new address and
start. Invitation links and game connections then use the new address.
