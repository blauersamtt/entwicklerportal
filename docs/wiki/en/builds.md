---
titel: Builds
thema: entwicklung
reihenfolge: 1
kurz: Game builds to download, notes per build, the launcher and who may add builds.
stichworte: build, download, version, package, launcher, notes, newest build, current build, earlier builds, connect launcher
---
A **build** is a version of the game to download, e.g. "0.6-beta". Every bug belongs to a build, so you know
in which version it occurred.

![The builds: the current build with launcher at the top, earlier builds below](bild:builds)

The **current build** is shown large at the top: date, commit, size, notes and the buttons **Download launcher** (if there is
a launcher), **Download** (the zip), **Test plan** and **Report bug**. Next to it three steps: download, extract fully,
allow in the firewall on first start. Below are the **earlier builds** as rows; expand their notes when needed.

## Download a build

1. Open **Builds** (or use "Current build" on the [Overview](uebersicht)).
2. **Download launcher** (recommended if available) or **Download** on the build you want. The newest three packages are kept.
3. Unpack and play. Report errors as a [bug](bugs) and fill in the [test plan](testplan).

## Add a build

Admins and accounts with the extra right **Builds** (see [Team roles](teamrollen)):

1. Choose **Add build**.
2. Enter the name (e.g. "0.6-beta"), commit or revision and notes ("What's new?").
3. Upload the package or have a script drop it off.

## Launcher {#starter}

If there is a **launcher** (a small program that always fetches the newest build), **Download launcher** appears – here and on
the [Overview](uebersicht), where **Download** then fetches the launcher and **Only the build (zip)** the package. The launcher
is installed once and then keeps the game up to date by itself: for a new build it only downloads what changed.

Admins set it up under **Set up launcher** (gear at the top; file name per project, file in the subfolder `starter` of the
builds folder). If the file with the configured name is missing, the portal uses another existing `…-Starter.exe` from that folder.

### Connect the launcher {#starter-verbinden}

When a tester presses **Connect to portal** in the launcher, the browser opens the page **Connect launcher**. After a click on
**Connect** the launcher gets its own key **"Starter"** (next to the "Game" key from [Connecting players](spieler-verbinden)).
It may only check which build is the newest and download it.

![The "Connect launcher" page](bild:verbinden-starter)

> [!NOTE]
> **In the menu:** Development › Builds [+] › Builds (tabs: Builds | Changelog).
