# Handoff-Mod für Claude Code

Spart Tokens in langen Chats: Claude schreibt eine kurze Übergabe (`HANDOFF.md`),
der Chat wird geleert, und im frischen Chat geht es mit der Übergabe weiter.

## Installieren

1. Diesen Ordner entpacken und an einen festen Ort legen (z. B. `Dokumente\handoff-mod`).
2. Im Terminal, mit dem Pfad zu diesem Ordner:

       claude plugin marketplace add "C:\Pfad\zu\handoff-mod"
       claude plugin install handoff@handoff-mod

3. Claude Code bzw. die Claude-App neu starten.

## Benutzen

Über dem Eingabefeld erscheint eine Zeile:

    Handoff: 31% (310k)  [Save only]  [Save & clear]  [Pick up (3h ago)]

- **Zahl:** wie voll der Chat ist. Gelb ab 50 % oder 200'000 Tokens, rot ab 75 % oder 400'000.
- **Save only:** schreibt `HANDOFF.md` in den Projektordner, der Chat bleibt.
- **Save & clear:** schreibt `HANDOFF.md` und leert danach den Chat von selbst.
- **Pick up:** erscheint nur, wenn eine `HANDOFF.md` da ist, und setzt die Arbeit damit fort.

Die vorherige Übergabe bleibt jeweils als `HANDOFF.prev.md` erhalten.
Dasselbe geht per Befehl: `/handover [Notiz]` und `/pickup [Notiz]`.

Die Mod läuft nur lokal und sendet nichts ins Netz.
