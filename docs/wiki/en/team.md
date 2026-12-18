---
titel: Team, accounts and invitations
thema: team
reihenfolge: 1
kurz: Invite people or create accounts directly, assign admin and team roles, reset passwords and delete accounts.
stichworte: team, account, invitation, invite, user, password, rights, role & rights, permissions, delete, lock, admin, team member, team role, search, filter, multi-select, account list
---
Under **Team** you manage who has access to the portal. Accounts only exist **by invitation** or when created directly –
there is no open registration.

![The accounts in the Team](bild:team)

## Who may do what? Admin and team roles

There is no «Admin / Member» dropdown any more. Instead you choose **chips** for every person:

- **Admin – everything, including team, rights and settings.** The first chip. Admins see and edit everything.
- **Team roles** such as Development, Story & Narrative or QA. They decide which pages someone sees and where they may read
  or edit. An account can have several roles.

Below the chips is the sentence **What may each role do? → Roles & rights**. It opens the overview of all roles with the
matrix «Who sees what?» (see [Roles & rights](teamrollen)).

> [!NOTE]
> **Only for exceptions: own page selection** is collapsed. It only applies to accounts without a team role or with «Customised».
> Normally the team roles decide what someone sees.

## Inviting someone

1. Open **Team**.
2. In the **Invite someone** card, enter a name and email, pick the **Invitation language** (Deutsch or English) and choose
   chips: **Admin** and/or **team roles**. The language applies to the email and to the page the link opens; it defaults to
   the language you are using the portal in.
3. **Send invitation by email** – or just **Generate link only** and pass it on yourself (chat, messenger).
4. The person opens the link and only has to choose their country (for the currency) and their password.

The list of open invitations shows the roles and, if chosen, the **Admin** badge.
The [setup wizard](einrichtungs-assistent) has the same invitation in short form (step «Invite the team»).

## Creating an account directly

In the **Create account** card, enter a username, display name and **Role in the team** (chips as above). The portal
generates a link with which the person sets their password.

## The account list

Above the list there are a **search field** (name or username), the filters **Role** (admin or member) and **Status**
(active, locked, never signed in) and the number of accounts. Each row shows the person, **Role in the team** (**Admin** badge
and team roles), status and "Last seen". Your own account is marked "you", the built-in AI account "AI".

![Account list with two selected accounts, the preview "2 accounts block" and the row menu](bild:team-konten)

### The ⋯ menu per account

- **Role & rights …**: switch admin on or off, tick team roles. Below it, collapsed, the exception «Customised / visible pages», then profile and contact.
- **View profile**: the profile card.
- **Set password …** or **Create password link** (the person chooses a new one).
- **Lock** / **Unlock**: prevent sign-in without deleting anything.
- **Delete account …**: sessions and keys are removed; contributions remain under the display name.

### Several accounts at once

1. Tick the boxes of the accounts on the left (the box in the header selects all shown).
2. In the bar choose **Change role**, **Lock**, **Unlock** or **Delete**.
3. The portal first shows a **preview**, e.g. "2 accounts block", and names who is **skipped** and why
   (your own account, the built-in AI account, already locked …).
4. Only **Apply to 2** (or **Delete: 2**) carries it out. **Cancel** or **× Clear selection** stops it.

> [!WARNING]
> **The last admin cannot be removed or locked.** The portal refuses this so that someone can always manage everything.
> You cannot remove your own admin role yourself. Your own account and the built-in AI account cannot be deleted.

> [!TIP]
> Clicking a name opens the **profile card** with role / title, local time, team role and visible contact details.
> You set the portal's name, logo and color here under **Appearance** – see [Appearance](erscheinungsbild).
> Open the [portal wizard](erster-start#portal-assistent) at the top right with **Setup wizard**.

## AI access

Keys for ChatGPT, Gemini, Claude Desktop and other assistants are not here but under
**Agents › Connection › More AI access** (see [Connection](anbindung#ki-zugaenge)). You create the account for the AI here
under **Create account** – without admin and with a suitable team role: then the AI makes suggestions you decide on.
