---
titel: Connecting players
thema: spiel
reihenfolge: 2
kurz: How the game connects once via the browser to a tester's account – without typing in any key.
stichworte: connect, player, tester, connection code, browser, game key, device
---
So that a tester can report from the game, the game connects **once** to their account. Nobody has to type in a
key for this.

## How it works

1. Press **F8** in the game. If the game is not connected yet, it opens the browser with the **Connect game** page.
2. Be signed in to the portal (otherwise sign in first).
3. Click **Connect**.
4. Back to the game: after a few seconds it is connected. F8 now opens the report window.

![The "Connect game" page](bild:verbinden)

## Good to know

- The portal creates a **"Game"** key for your account in the process. If you connect a second time, the new key replaces the old one.
- The game may then read your **display name** and profile picture to show "connected as <name>" – nothing else from your account.
- The **launcher** connects the same way, but with its own page **Connect launcher** and its own key **"Starter"**;
  the two keys do not replace each other (see [Builds](builds#starter-verbinden)).
- The key may only send reports. It has the same rights as you – at least "Bugs" with write access is needed.
- A confirmed code can be picked up for **15 minutes**. After that, just press F8 again.
- If the game says "not authorized", the key has been deleted or you lack the right: disconnect in the game and connect again, or ask an admin.
