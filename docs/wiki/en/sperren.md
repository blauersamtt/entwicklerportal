---
titel: Locks & ownership
thema: agenten
reihenfolge: 8
kurz: So parallel sessions and agents don't get in each other's way – who is using the editor, packaging or Blender right now and who owns which area.
stichworte: locks, lock, ownership, responsibilities, parallel sessions, editor, packaging, Blender, 3D, conflict, settings.json, git reset
---
When several sessions and agents work on the same game at the same time, they easily disturb each other: two start the editor,
one packages while the other builds, or someone overwrites other people's files. The **Locks & ownership** page (**Agents** menu
at the top right) helps to coordinate this.

![Locks and ownership](bild:sperren)

## Locks

A lock says: «I'm using this right now.» These exist by default:

| Lock | For |
|---|---|
| `editor` | Engine editor, command-line editor, editor build |
| `paket` | Packaging: cooking, packing, zipping |
| `blender` | Blender |
| `3d` | 3D and image orders at paid services |

You create your own locks (e.g. `server`) at the bottom with a name. This is how it works:

1. **Take** it before you start. If the lock is taken, you see who has it, since when and when it was last renewed.
2. If you need longer, **renew** it. Without renewing, a lock expires after **120 minutes** and may then be taken over.
3. **Release** it afterwards. Admins can release someone else's lock – only if they are sure nobody is still working with it.

Important: a lock is an **agreement**, not a technical lock. It does not stop anyone who ignores it; that is why it is part of the
agents' rules (see below).

## Ownership

An admin enters here which **folder or file** belongs to which session, agent or person. **Shared** means several people change
the file – re-read it before writing and change only your own parts. Others see the list but cannot change it.

## What the agents know about it

The [instruction files](anweisungsdateien) (`CLAUDE.md`, `AGENTS.md`) automatically get a section **«Parallele Sitzungen»**
(parallel sessions) with these rules and the ownership list: read locks and ownership at the start, change other people's files
only after asking, take the lock before editor, packaging, Blender or 3D orders, wait when it is taken instead of killing other
processes, tell helpers about the lock, and no commands that throw away other people's work (`git reset --hard`, `git clean`
and similar).

With the [lead CLI](chef-cli):

```
python gildwerk.py sperre zeigen
python gildwerk.py sperre nehmen editor --notiz "Build forest level" --pfade Content/Maps
python gildwerk.py sperre erneuern editor
python gildwerk.py sperre freigeben editor
```

If the lock is taken, `nehmen` ends with **exit code 1** and names the holder and age – a script can wait for that.
API: `GET /api/locks`, `POST /api/locks/<name>` (with `notiz`, `pfade`, `minuten`; taken = response `409`),
`DELETE /api/locks/<name>`.

## Extra for Claude Code: settings.json {#settings}

Under «How agents and sessions use it» the page has a template for `.claude/settings.json` in the game project. It forbids
Claude Code the most dangerous git commands that throw away other people's unsaved work.

To be honest: this only catches **exactly these spellings**. Detours (other option order, scripts, PowerShell, other tools) are
not detected. The rules and the locks are therefore still needed.
