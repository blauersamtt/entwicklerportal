---
titel: Instruction files CLAUDE.md and AGENTS.md
thema: agenten
reihenfolge: 4
kurz: What is in CLAUDE.md and AGENTS.md, how they get into the game folder automatically or by hand, and how the portal notices.
stichworte: CLAUDE.md, AGENTS.md, instruction files, instructions, gildwerk.py, dauernd, download, game folder, Claude Code, Codex
---
AI tools like Claude Code or Codex read an instruction file in your game's folder when they start: **CLAUDE.md**
(Claude Code) or **AGENTS.md** (Codex and others). The portal writes both for you from project, AI team, roles,
principles and [own points](rollen-generator#eigene-punkte).

![The two ways in the setup wizard](bild:assistent-dateien)

## Way A: automatic (recommended)

The Gildwerk tool on the computer with your game fetches the files and puts them into the game folder. Run in the main
folder of your game repo:

```
python gildwerk.py instructions
```

Keep them up to date permanently (checks every 10 minutes, writes only on changes; interval with `--minuten`):

```
python gildwerk.py instructions --dauernd
```

Address and key come from `~/.gildwerk/config.json` (installer) – see [Tools](werkzeuge) and [Chief CLI](chef-cli).

## Way B: by hand

1. Download both files in the setup wizard (step 3) or under **Agents › Principles and instruction files**.
2. Put them into the main folder of your game repo (where `.git` is).
3. Click **I put them into the game folder**.

If team, roles or rules change, download them again. You can check the content first under **View content (optional)**.

## Language of the agent instructions {#sprache}

![The language in the generator, step 1](bild:anweisungen-sprache)

The instructions for the agents come in **German** or **English**. The setting applies to the **whole project**, not per
user – otherwise two people would generate different files for the same repo. The default is the language of the admin who
sets up the project. An admin changes it in the generator (step 1 **Basics**) or in the project wizard (step
**Instruction files**).

The language applies to everything the portal writes for agents:

- CLAUDE.md and AGENTS.md (preview, download, `python gildwerk.py instructions`, sync under [A.I Memory](ki-memory)),
  including the line «Respond and write your reports in English» or «Antworte und schreibe Berichte auf Deutsch»,
- the rules and role instructions from the [generator](rollen-generator) and the [«Handover»](changelog-uebergaben#handoff) rule,
- jobs the portal creates itself (for example from a bug, from the [asset workshop](asset-werkstatt), «Continue from handover», overall picture),
- the prompts for building in the reporting feature and play-time measuring, and the prompts of the tools (runner, overall picture, story builder).

When you switch, the portal also translates the texts the generator has already saved. **Your own points** and the
**project knowledge** stay as they were written. If a line differs from the chosen language, the **preview** shows a note
listing those lines; you adjust them yourself. The jobs for [code audits](audits) and the
[AI test player](ki-testspieler) follow this setting too; your own check instructions stay as they were written.

> [!NOTE]
> The language of the interface (profile picture › language) is separate: everyone sees the portal in their own language,
> the agents get the instructions in the language of the project.

## Parallel sessions {#parallel}

Both files contain a section **«Parallele Sitzungen»** (parallel sessions): rules so that several sessions and agents can work at
the same time without disturbing each other, and the ownership list. You maintain both on the
[Locks & ownership](sperren) page.

## How the portal knows it is done

| Way | What the portal stores |
|---|---|
| Tool (`instructions`) | «fetched by the tool», time and account |
| Download in the browser | «downloaded», time and account |
| Button **I put them into the game folder** | «put into the game folder by hand», time and account |

> [!NOTE]
> Members' agents and own points that still wait for an admin's approval are not in the files yet.
> See [Agents](agenten#approval-by-an-admin).
