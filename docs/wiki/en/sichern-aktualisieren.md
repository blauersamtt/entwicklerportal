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
