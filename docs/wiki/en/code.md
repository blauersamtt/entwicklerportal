---
titel: Code
thema: entwicklung
reihenfolge: 2
kurz: Upload code snapshots as a ZIP and view them in the browser – with a file tree and line numbers.
stichworte: code, source code, snapshot, ZIP, commit, view files, syntax colors, file icons
---
**Code** holds the game's **code snapshots**: a ZIP of the source code for a commit. In the browser you see the
file tree and every file with line numbers – no programming tool needed.

![A code snapshot in the browser](bild:code)

## View a code snapshot

1. Open **Code** and choose a snapshot at the top.
2. Click a file in the **file tree** on the left. Folders start collapsed; click one to open it.
3. The file appears on the right as a tab with line numbers and **syntax colors** (C++, C#, Python, PowerShell, JavaScript,
   GDScript, JSON, INI and more). Every file in the tree has an icon in the color of its type. The bar at the bottom shows commit,
   lines, size and language. With **ZIP** you download the whole snapshot.

## Upload a code snapshot (admins)

With the **Upload** form: choose a ZIP, enter the commit (or changelist/revision), message and date. Up to 64 MB.
The newest 20 snapshots are kept. Usually a script or agent uploads the snapshot automatically.

> [!TIP]
> Use the **Audits** tab to have the code checked by AI agents – see [Audits](audits). The **Handovers** tab
> leads to the [handovers](changelog-uebergaben#uebergaben).

> [!NOTE]
> **In the menu:** Development › Code [+] › Code (tabs: Code | Audits | Handovers).
