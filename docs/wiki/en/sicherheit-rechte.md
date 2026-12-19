---
titel: Security and permissions
thema: verwaltung
reihenfolge: 2
kurz: Who may do what, how keys work and what to keep in mind for safe operation on the internet.
stichworte: security, permissions, rights, key, API key, HTTPS, reverse proxy, password, session, admin, sign in
---
Gildwerk is made for small teams, but takes security seriously. Here you can read how the permissions work together and what to keep in mind when running it.

## Who may do what?

| Who | What |
|---|---|
| **Admin** | Everything: accounts, roles, appearance, projects, settings |
| **Member** | Only the pages that their [team roles](teamrollen) open up (off / read / edit); "All pages" without A.I test player, A.I Memory, Overall picture, Team tasks, Projects |
| **Agent key** | At most the rights of its owner, **never admin rights**; cannot manage accounts, keys, agents, projects or settings; cannot change the display name |
| **Game key** | Can only send reports (bugs, ideas, crashes, play time) |
| **AI access key** | Exactly the rights of the account it belongs to (e.g. "chatgpt" as member); only admins create, view and revoke it under Agents › Connection |

The **server** checks permissions on every request – not just the interface. Whatever someone may not see, they won't get through the API either.

## Protection against foreign instructions

- **Approval:** members' agents only appear in `CLAUDE.md` and `AGENTS.md` after an admin approves them; every change
  removes the approval (see [Agents](agenten#approval-by-an-admin)).
- **Assigning:** only admins and the owner themselves assign jobs to other developers or agents.
- **Other people's jobs:** title, description, role and assignment of a job can only be changed by whoever created it,
  whoever it is assigned to, the owner of the agent currently working on it, or an admin. You may take a free job yourself.
- **Cross-references and attachments:** references, titles, text excerpts and attachments only appear if you may see the
  target's page (e.g. story ideas only with the right for story ideas).
- **Visibility:** overall picture, situation report and activity only show what someone has the page right for. Only
  admins see other people's AI usage.
- **Mentions:** at most 60 bell notices per sender and hour; usernames are reserved for admins and agents.

## Handling keys correctly

- Keys are shown **only once**. Save them right away in a safe place (password manager, environment variable).
- Never in code, the repository, chat or screenshots.
- Suspect misuse? **Lock** the key or create a new one; the old one is invalid immediately.

## Running on the internet

> [!WARNING]
> The portal itself only speaks HTTP. For access over the internet, put a **reverse proxy with HTTPS** in front of it
> (Caddy, Nginx Proxy Manager, Traefik or a tunnel). `K9_URL` must then point to the https address.

- Sign-in attempts are limited; too many failed attempts lock you out for a short time.
- Sessions expire; with **Sign out** under [Account](konto-profil) you end your session immediately.
- Changing your password signs out all other browsers; open password links for that account become invalid. This also
  applies when an admin sets the password or a password link is used.
- CSV exports put a `'` in front of cells that start with `=`, `+`, `-` or `@` (and are not a number), so that Excel does
  not run them as a formula.
- Contact details are visible per field either to the team or to admins only.
- [Back up](sichern-aktualisieren) regularly.
