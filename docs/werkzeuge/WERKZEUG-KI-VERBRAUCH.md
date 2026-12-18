# Werkzeug: KI-Verbrauch melden

**Wofür:** Liest die Protokolle deiner KI-Werkzeuge auf diesem Rechner und meldet die Zahlen an die Seite **Statistik**:
Anfragen und Tokens je Tag und Modell, die Arbeitszeit der Claude-Code-Sitzungen, deine eigene Zeit beim Prompten und den Stand
des Codex-Kontingents.
Nur Zahlen verlassen den Rechner, keine Inhalte deiner Gespräche.

**Wer braucht es:** jeder Entwickler mit KI-Abo, damit die Statistik zeigt, was die KIs im Projekt verbraucht haben.
Es reicht dein eigener Schlüssel (kein Spielschlüssel): Die Zahlen zählen für dich und deine Teamrolle und erscheinen unter
Statistik › KI-Nutzung. Auch mit einem Agenten-Schlüssel zählen sie für **dich** (Person), nicht für den Agenten: Was ein
Agent selbst verbraucht, melden Runner und Agent getrennt. Mit `--abrechnung abo` oder `--abrechnung api` sagst du, ob du ein Abo hast oder nach Verbrauch bezahlst.

## Was gelesen wird

| Quelle | Ort | Was |
|---|---|---|
| Claude Code | `~/.claude/projects/` | Anfragen, Tokens (Eingabe, Ausgabe, Cache neu, Cache gelesen) je Tag und Modell; Arbeitszeit je Sitzung (Lücken über 5 Minuten zählen nicht); deine Zeit beim Prompten (Blöcke aus deinen Nachrichten, Abstände bis 10 Minuten, 2 Minuten Vorlauf) |
| Codex | `~/.codex/sessions/` | Anfragen und Tokens je Tag und Modell; Kontingent (5-Stunden-Fenster und Woche) in Prozent |

Jeder Eintrag trägt deinen Namen (Einstellung «name»). Ein zweiter Lauf ersetzt die Zahlen, statt sie zu verdoppeln, und
die Zahlen mehrerer Entwickler kommen sich nicht in die Quere.

## Einrichten

Im Installer bei «KI-Verbrauch melden einrichten?» `j`. Frage «Nur diese Repo-Ordner zählen»: leer lassen, wenn du auf
diesem Rechner nur an diesem Projekt arbeitest; sonst den Ordner deines Spiel-Repos angeben (mehrere mit `;`), damit
Sitzungen anderer Projekte nicht mitgezählt werden. Frage «Diese Ordner NICHT zählen»: Ordner, die schon ein anderes Werkzeug
meldet. Frage «Welche Protokolle»: `claude`, wenn Codex schon anders gemeldet wird.

## Starten

Automatisch stündlich (Installer) oder `start-ki-verbrauch`. Erst nur ansehen: `start-ki-verbrauch -- --dry-run`.

## So siehst du, dass es läuft

1. `start-ki-verbrauch -- --dry-run` zeigt z. B. «Claude Code 12 Protokolle, 5 Tage, 380 Anfragen, 4'100'000 Tokens».
2. Der echte Lauf meldet «Gemeldet: 40 neu, 0 aktualisiert», der nächste «0 neu, 40 aktualisiert».
3. Seite **Statistik**: unter KI erscheinen Tokens und Kontingent, unter Zeit die Arbeitszeit der KI-Agenten und deine Zeit
   «prompten». Die Karte **An KI delegiert** zeigt, wie lange Claude für dich gearbeitet hat; im [Braingraph](braingraph)
   fliesst ein Strom von dir zu Claude.

## Einstellungen

| Feld | Bedeutung |
|---|---|
| `ki-verbrauch.repo` | nur Sitzungen in diesen Ordnern (Liste mit `;`) |
| `ki-verbrauch.ohne` | Sitzungen in diesen Ordnern NICHT zählen, z. B. weil ein anderes Werkzeug sie schon meldet (Liste mit `;`) |
| `ki-verbrauch.quelle` | welche Protokolle: `alle` (Vorgabe), `claude` oder `codex` |
| `ki-verbrauch.wer` | Name in der Statistik (Vorgabe: dein Name) |
| `ki-verbrauch.preise` | Datei mit Listenpreisen für den API-Gegenwert in USD |

Preisdatei (JSON, USD je Million Tokens: Eingabe, Cache neu, Cache gelesen, Ausgabe), z. B.
`{"claude-sonnet-5-5": [2, 2.5, 0.10, 10]}`. Das ist nur der Gegenwert; ein Abo kostet einen festen Betrag.
Monatspreise von Abos und Kontingente, die nicht in den Protokollen stehen (z. B. das Claude-Abo), trägst du auf der Seite
Statistik von Hand ein.

## Fehlerhilfe

| Was du siehst | Was tun |
|---|---|
| «0 Protokolle» | Das KI-Werkzeug hat auf diesem Rechner noch nichts gespeichert, oder es speichert woanders (`CLAUDE_CONFIG_DIR`, `CODEX_HOME`). |
| Zu viel gezählt | Mit `ki-verbrauch.repo` auf den Ordner deines Spiels begrenzen. Alte Einträge auf der Seite Statistik löschen. |
| Doppelt gezählt | Ein anderes Werkzeug meldet dieselben Ordner schon. Diese Ordner mit `ki-verbrauch.ohne` weglassen, Codex mit `ki-verbrauch.quelle` = `claude`. |
| «Fehler 403» | Der Schlüssel ist ein Spielschlüssel, oder das Portal ist älter (dort braucht es noch einen Admin-Schlüssel). |
| «--seit im Format JJJJ-MM-TT» | Datum so schreiben: `2026-12-01`. |

[Zurück zur Übersicht](../ANLEITUNG-WERKZEUGE.md)
