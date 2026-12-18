---
titel: Project setup wizard
thema: start
reihenfolge: 7
kurz: Six steps on one page: AI team, connect the game, instruction files, invite the team, measuring and summary.
stichworte: setup wizard, wizard, set up project, steps, done, reopen, required, recommended, optional, summary
---
The **setup wizard** guides you through everything a project needs. You always stay on the same page: inviting, forms
and previews open inside the wizard or as a window on top of it (close with [[Esc]]).

![Step «Instruction files» in the setup wizard](bild:assistent-dateien)

## How every step is built

- At the top it says **What you need to do** – or **Nothing to do if …** when the step may already be done.
- A badge shows how important it is: **Required**, **recommended** or **optional**.
- What the portal detects by itself (agents created, game key there, files fetched, first session from the game) it ticks
  by itself. Only where that is not possible is there **Mark as done**.
- A finished step shows **when** and **by whom** it was done. **Reopen** removes a mark.
- The portal stores the marks per project on the server; all admins see the same state.

## The six steps

1. **AI team** (recommended): create the standard team with one click or put it together with the [generator](rollen-generator).
2. **Connect the game** (recommended): create a game key and give the ready job to your AI tool (see [Connect your game](spiel-anbinden)).
3. **Instruction files** (required): get `CLAUDE.md` and `AGENTS.md` into the game folder – automatically or by hand (see [Instruction files](anweisungsdateien)).
4. **Invite the team** (optional): enter name, e-mail, invitation language and roles, **Send invitation by email** or **Generate link only**.
   Below it are all accounts and open invitations. If you work alone, click **I work alone for now – done**.
5. **Set up measuring** (recommended): measure three things, see below.
6. **Summary**: state with a progress bar, per step **done**, **open – recommended** or **open – optional**,
   **Do it now** jumps to the step. Below it **What next?** with the next steps and **Finish setup**.

![Step «Invite the team»](bild:assistent-einladen)

## Step 5: set up measuring {#messen}

![Step «Set up measuring» with three subtasks](bild:assistent-messen)

Measure three things. Only the first needs work on the game; the others run almost by themselves.

| Subtask | Who | Done when |
|---|---|---|
| **Play time from the game** (required) | the game's developer or their AI agent | the first real session arrives from the game. The probe only shows «Connection checked». |
| **AI usage** (optional) | automatic | the first report from an agent arrives |
| **Expenses and budget** (optional) | admin | a budget is set (form right in the step) |

If there is no game key yet, **Back to step 2** takes you there – no second key is created.
The manual probe with PowerShell is under **For advanced users**. More in [Measure play time](spielzeit-messen).

## Summary

![The summary with next steps](bild:assistent-zusammenfassung)

The sentence at the top says how much is done and what is still missing. **Finish setup** asks briefly and then takes you
to the [cockpit](cockpit). You can catch up on open points at any time.

> [!NOTE]
> You find the wizard on the [agents overview](agenten-uebersicht), on every project card under **Set up** and
> after the [portal wizard](erster-start#portal-assistent) via **Next: set up the project**.
