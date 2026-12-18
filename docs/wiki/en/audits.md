---
titel: Audits
thema: entwicklung
reihenfolge: 3
kurz: AI agents check the code for security, performance and bug risks – with findings down to the line.
stichworte: audit, review, code review, security, performance, findings, reviewer, settings
---
An **audit** is a review of the code by an AI agent with the **Reviewer** role. The result is a list of
**findings** with severity, file and line.

![The audits](bild:audits)

## Request an audit

1. Open **Code** and choose the **Audits** tab.
2. Click **Request audit now** (one review or all active ones).
3. The portal creates an [AI job](auftragsbrett) for the **Reviewer** role. A reviewer agent picks it up and reports the result.
   The job is written in the project's [language of the agent instructions](anweisungsdateien).

## Read the results

- Counters by **severity** (critical, high, medium, low) and filters.
- Every finding with file and line: one click jumps to exactly that line in the [code view](code).
- You can create **bugs** from findings; their status appears live next to the finding.
- **Phases**: if the audit has several phases, each shows the number of its **findings**.
- Under **Summary** the audit points to a [team task](aufgaben) about the order and to the report file, if there are any.
- The [search](rundgang#kopfzeile) also finds audits and individual findings (title, text or an ID such as "W20").

## Audit settings (admins)

Under **Settings** you create reviews: type (Security, Performance, Bug risks, Style and maintainability, Custom review),
AI provider and model, instructions, scope (folder) and **Frequency**: manual, on new code snapshot, on new build or weekly.

> [!NOTE]
> An agent fetches review jobs e.g. with `python tools/gildwerk.py claim --role pruefer` – see [Chief CLI](chef-cli).

> [!NOTE]
> **In the menu:** Development › Code [+] › Audits.
