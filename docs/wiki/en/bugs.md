---
titel: Report and track bugs
thema: rueckmeldungen
reihenfolge: 1
kurz: Report bugs with images and steps, track their status, merge duplicates and convert them into ideas.
stichworte: bug, error, report, crash, severity, priority, status, me too, kanban, duplicate, checklist, convert
---
A **bug** is an error in the game. The more precisely it is described, the faster it gets fixed.

![The bug list with filters](bild:bugs)

## Report a bug

1. Click **Report bug** at the top right (works from any page).
2. **Title**: short and precise, e.g. "Camera stutters when zooming in the harbor".
3. Choose the **Build** in which the bug occurred (default: the newest). If there is no build yet, it says "unknown":
   when you send, the portal creates the build **unbekannt** (unknown) once; an admin can rename it later.
4. Fill in **What happens?**, **Steps** (1., 2., 3. …) and **What did you expect?**.
5. Choose the **Severity**: Blocker, High, Medium or Low. Optionally an **Area**.
6. Attach images or logs (drag and drop, or paste with [[Ctrl+V]]).
7. **Send**.

![The "Report bug" form](bild:bug-melden)

> [!TIP]
> If the project lead has set up a **checklist before sending**, it appears below the form. Open items
> hold back sending once; with "Send anyway" you continue.

> [!NOTE]
> Bugs also come **straight from the game** (F8 key) – see [Connect the game](spiel-anbinden). Crashes with the same ID
> end up in the same bug.

## Status of a bug

| Status | Meaning |
|---|---|
| **New** | Reported, not looked at yet |
| **Confirmed** | Reproduced, goes on the list |
| **In progress** | Someone (or an agent) is working on it |
| **Fixed** | Corrected in the next build – please test again |
| **Closed**, **Cannot reproduce**, **Duplicate** | Done |

## The detail page

![A bug with comments and attachments](bild:bug-detail)

- **Me too**: you have the same problem? Click this instead of reporting a second bug.
- **Comments** with images; with `@Name` you mention someone (see [Chat and mentions](chat-erwaehnungen)).
- **Watch**: you get a notification on status changes and new comments.
- **Create job** (at the top of the bug, with the AI jobs page): turns the bug into an [AI job](auftragsbrett) with a link back to the bug.
- **Convert to idea**: was it actually a wish? Comments, attachments and votes move along with it.
- **Duplicate**: point to another bug; the reports are merged.

## List, filters and Kanban

The list can be filtered by status, severity, build, area and assignee. You choose the columns yourself.
You can save your own filters. The **Kanban** view shows the bugs as columns by status.
