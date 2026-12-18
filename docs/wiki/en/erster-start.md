---
titel: First start and setup wizard
thema: start
reihenfolge: 5
kurz: Create the admin account, choose name, logo and color – the wizard on the very first start.
stichworte: portal wizard, set up Gildwerk, K9_HOST, setup, wizard, admin, setup code, first start, ERSTER-ADMIN.txt, forgot password
---
On the very first start there is no account yet. Gildwerk then shows a **setup code** and a **setup link**.
With these you become the first admin.

![The setup wizard on first start](bild:einrichtung)

## Step by step

1. **Open the link:** open the setup link from the start window, the Docker log or the file `ERSTER-ADMIN.txt` in the data folder in your browser.
   Alternatively, open the portal's address and type in the code.
2. **Create the admin account:** choose a user name, display name, your **country** and a good password. The country sets
   the project currency and the currency you see amounts in (see [Expenses and budget](ausgaben-budget)).
3. **Appearance:** set the portal name, subtitle, logo and accent color. You can change all of this later under
   [Appearance](erscheinungsbild).
4. **Done:** then the **portal wizard** opens.

## Portal wizard «Set up Gildwerk» {#portal-assistent}

![The portal wizard, step «Portal»](bild:portal-assistent)

After the first admin, the wizard guides you through the whole portal in six steps. Admins see it until they finish
it or click **Skip the wizard**; the state applies to the whole portal and is stored on the server. Other accounts
never see it. Open it again: on the [Team](team) page at the top with **Setup wizard** or via the address `#/einrichten`.
If a portal already has several accounts (e.g. after moving an existing portal over), the wizard counts as done
and no longer opens by itself.

1. **Language and look**: German or English, light or dark (applies to you), accent colour (applies to everyone).
2. **Portal**: name, subtitle and logo. Plus the **public address** (`K9_URL`, used in invitations and tool commands),
   whether the portal is reachable **only on this machine** or **on the network** (switchable, applies after a restart) and
   whether **e-mail** is ready.
3. **Your account**: first name, last name, display name and contact.
4. **First project**: name, engine and genre; the standard project is renamed.
5. **Team and roles**: take or view the standard roles ([Roles & rights](teamrollen)) and invite someone right away.
6. **Finish**: overview, then **Next: set up the project** – this opens the [project setup wizard](einrichtungs-assistent).

> [!NOTE]
> You do not set the address in the browser but at start with `K9_URL` (see
> [Installation](installation-lokal#einstellungen-beim-start)). You choose the reachability in the wizard; if `K9_HOST` is
> set, it takes precedence. A new portal is at first reachable only on this machine.

## What next?

- Invite your people under [Team](team).
- Set up the first project under [Projects](projekte) – the [project wizard](einrichtungs-assistent) helps you.
- [Connect the game](spiel-anbinden) so bugs come straight from the game.

> [!NOTE]
> **No admin left or forgot your password?** Stop the portal and start it again. If there is no active admin, a
> setup code appears again in the log and in `ERSTER-ADMIN.txt`.
