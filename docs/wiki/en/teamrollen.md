---
titel: Roles & rights
thema: team
reihenfolge: 2
kurz: Who sees what? Admin may do everything; team roles such as Story, Art or QA bundle page rights – with a matrix of all roles at a glance.
stichworte: roles & rights, who sees what, admin, team role, role, rights, page rights, matrix, read, edit, extra right, story builder, builds, manage projects, customised
---
A **team role** bundles rights: which pages someone sees and where they may only read or also edit. Instead of ticking
boxes for each person one by one, you give them a role.

![Roles & rights with the matrix «Who sees what?»](bild:teamrollen)

## Who sees what? The matrix

Under **Team › Roles & rights** the matrix is at the top: **rows are pages, columns are team roles**. A click on a cell
moves on: **not visible → read → edit**. Below it are the extra rights as tick boxes. The **Admin** column is fixed:
admins may always do everything, including team, rights and settings. An account with several roles gets the highest
level. Changes apply at once to all accounts with that role.

You give individual people their roles on the [Team](team) page with **Role & rights**. The sentence
**What may each role do? → Roles & rights** there also leads here.

## Defaults

On first start there are nine roles: **Development, Story & Narrative, Art & Graphics, Game Design, Animation, Audio, QA,
Marketing, Operations**. You can change them, delete them or create your own.

## Editing a role (admins)

1. In the sidebar, expand **Team** and choose **Roles & rights** (only admins see this entry). The Team page has the same tab at the top.
2. Click **Edit** on a role (or **New team role**).
3. Choose name, description, colour and icon.
4. In the **matrix**, set each page to **off**, **read** or **edit**. "All edit / read / off" sets everything at once.
5. Choose **extra rights**: use the **Story builder**, **Add builds**, **Manage projects** (create, rename and archive projects).
6. Save. All accounts with this role get the new rights immediately.

## "All pages" and the five special pages

An account without a team role has the default **"All pages"**. It does **not include A.I test player, A.I Memory,
Overall picture, Team tasks and Projects** – these five pages only apply if they are explicitly set to **read** or **edit** in
the matrix (or in an account's page dialog). A note below the matrix reminds you of this.

| Default role | Special pages |
|---|---|
| **Development** | Edit A.I test player, Overall picture and Team tasks; A.I Memory and Projects **read only** |
| other roles | only what is in their list |

> [!NOTE]
> Even someone who may edit the **Projects** page needs the extra right **"Manage projects"** to create, rename and
> archive projects.

## Several roles and "customised"

- An account can have **several roles**, e.g. Art and QA. The sum applies; "edit" beats "read".
- **Customised**: your own selection instead of a role – only for exceptions, so it is collapsed in the dialog. Role changes then do not affect this account.
- **Admin** is not a team role but the first chip for every person. The last admin cannot be removed or locked.

> [!NOTE]
> Rights apply everywhere – including the account's API and agent keys. An agent can never do more than its owner and
> never has admin rights, even if its owner is an admin.
> Some pages depend on others: audits like code, test plan with builds or bugs, agents with AI jobs.

## Extra right «Finance»

Besides Storybauer, Builds and «Manage projects» there is the extra right **Finance** (in the matrix next to the Statistics page).
It shows [Expenses and budget](ausgaben-budget) and all amounts in the statistics; without it only admins see them.
In the statistics each person counts with their **main role** – the first role of the account (see [Team and roles](statistik-team)).
