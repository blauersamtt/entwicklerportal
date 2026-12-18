# Handoff mod for Claude Code

Saves tokens in long chats: Claude writes a short handover (`HANDOFF.md`),
the chat is cleared, and the fresh chat continues from the handover.

## Install

1. Unpack this folder and put it in a fixed place (e.g. `Documents\handoff-mod`).
2. In the terminal, with the path to this folder:

       claude plugin marketplace add "C:\Path\to\handoff-mod"
       claude plugin install handoff@handoff-mod

3. Restart Claude Code or the Claude app.

## Use

A line appears above the input field:

    Handoff: 31% (310k)  [Save only]  [Save & clear]  [Pick up (3h ago)]

- **Number:** how full the chat is. Yellow from 50 % or 200'000 tokens, red from 75 % or 400'000.
- **Save only:** writes `HANDOFF.md` to the project folder; the chat stays.
- **Save & clear:** writes `HANDOFF.md` and then clears the chat on its own.
- **Pick up:** appears only when a `HANDOFF.md` exists, and continues the work with it.

The previous handover is kept as `HANDOFF.prev.md` each time.
The same works by command: `/handover [note]` and `/pickup [note]`.

The mod runs only locally and sends nothing to the network.

---

## Deutsch

### Handoff-Mod für Claude Code

Spart Tokens in langen Chats: Claude schreibt eine kurze Übergabe (`HANDOFF.md`),
der Chat wird geleert, und im frischen Chat geht es mit der Übergabe weiter.

#### Installieren

1. Diesen Ordner entpacken und an einen festen Ort legen (z. B. `Dokumente\handoff-mod`).
2. Im Terminal, mit dem Pfad zu diesem Ordner:

       claude plugin marketplace add "C:\Pfad\zu\handoff-mod"
       claude plugin install handoff@handoff-mod

3. Claude Code bzw. die Claude-App neu starten.

#### Benutzen

Über dem Eingabefeld erscheint eine Zeile:

    Handoff: 31% (310k)  [Save only]  [Save & clear]  [Pick up (3h ago)]

- **Zahl:** wie voll der Chat ist. Gelb ab 50 % oder 200'000 Tokens, rot ab 75 % oder 400'000.
- **Save only:** schreibt `HANDOFF.md` in den Projektordner, der Chat bleibt.
- **Save & clear:** schreibt `HANDOFF.md` und leert danach den Chat von selbst.
- **Pick up:** erscheint nur, wenn eine `HANDOFF.md` da ist, und setzt die Arbeit damit fort.

Die vorherige Übergabe bleibt jeweils als `HANDOFF.prev.md` erhalten.
Dasselbe geht per Befehl: `/handover [Notiz]` und `/pickup [Notiz]`.

Die Mod läuft nur lokal und sendet nichts ins Netz.
