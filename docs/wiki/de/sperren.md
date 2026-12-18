---
titel: Sperren & Zuständigkeiten
thema: agenten
reihenfolge: 8
kurz: Damit parallele Sitzungen und Agenten sich nicht in die Quere kommen – wer gerade Editor, Paketbau oder Blender benutzt und wem welcher Bereich gehört.
stichworte: Sperren, Sperre, Lock, Zuständigkeiten, Ownership, parallele Sitzungen, Editor, Paketbau, Blender, 3D, Konflikt, settings.json, git reset
---
Arbeiten mehrere Sitzungen und Agenten gleichzeitig am selben Spiel, stören sie sich leicht: zwei starten den Editor, einer packt,
während der andere baut, oder jemand überschreibt fremde Dateien. Die Seite **Sperren & Zuständigkeiten** (Menü **Agenten** oben
rechts) hilft dabei, das abzusprechen.

![Sperren und Zuständigkeiten](bild:sperren)

## Sperren

Eine Sperre sagt: «Ich benutze das gerade.» Fest vorhanden sind:

| Sperre | Für |
|---|---|
| `editor` | Editor der Engine, Editor auf der Kommandozeile, Editor-Build |
| `paket` | Paketbau: Kochen, Packen, Zippen |
| `blender` | Blender |
| `3d` | 3D- und Bild-Bestellungen bei bezahlten Diensten |

Eigene Sperren (z. B. `server`) legst du unten mit einem Namen an. So geht es:

1. **Nehmen**, bevor du loslegst. Ist die Sperre belegt, siehst du, wer sie hat, seit wann und wann sie zuletzt erneuert wurde.
2. Wer länger braucht, **erneuert** sie. Ohne Erneuern läuft eine Sperre nach **120 Minuten** ab und darf dann übernommen werden.
3. Danach **freigeben**. Admins können eine fremde Sperre lösen – nur, wenn sicher niemand mehr damit arbeitet.

Wichtig: Eine Sperre ist eine **Absprache**, keine technische Sperre. Sie hält niemanden auf, der sie nicht beachtet; darum steht
sie in den Regeln der Agenten (siehe unten).

## Zuständigkeiten

Hier trägt ein Admin ein, welcher **Ordner oder welche Datei** welcher Sitzung, welchem Agenten oder welcher Person gehört.
**Geteilt** heisst: mehrere ändern die Datei – vor dem Schreiben neu lesen und nur die eigenen Stellen ändern. Andere sehen die
Liste, können sie aber nicht ändern.

## Was die Agenten davon wissen

Die [Anweisungsdateien](anweisungsdateien) (`CLAUDE.md`, `AGENTS.md`) bekommen automatisch einen Abschnitt **«Parallele Sitzungen»**
mit diesen Regeln und der Liste der Zuständigkeiten: zu Beginn Sperren und Zuständigkeiten lesen, fremde Dateien nur nach Rückfrage
ändern, vor Editor, Paketbau, Blender oder 3D-Bestellungen die Sperre nehmen, bei «belegt» warten statt fremde Prozesse zu beenden,
Helfern die Sperre nennen und keine Befehle, die fremde Arbeit verwerfen (`git reset --hard`, `git clean` und ähnliche).

Mit der [Chef-CLI](chef-cli):

```
python gildwerk.py sperre zeigen
python gildwerk.py sperre nehmen editor --notiz "Level Wald bauen" --pfade Content/Maps
python gildwerk.py sperre erneuern editor
python gildwerk.py sperre freigeben editor
```

Ist die Sperre belegt, endet `nehmen` mit **Fehlercode 1** und nennt Inhaber und Alter – ein Skript kann darauf warten.
Schnittstelle: `GET /api/locks`, `POST /api/locks/<name>` (mit `notiz`, `pfade`, `minuten`; belegt = Antwort `409`),
`DELETE /api/locks/<name>`.

## Zusatz für Claude Code: settings.json {#settings}

Auf der Seite steht unter «So benutzen es Agenten und Sitzungen» eine Vorlage für `.claude/settings.json` im Spielprojekt. Sie
verbietet Claude Code die gefährlichsten git-Befehle, die fremde, nicht gespeicherte Arbeit verwerfen.

Ehrlich gesagt: Das fängt nur **genau diese Schreibweisen** ab. Umwege (andere Reihenfolge der Optionen, Skripte, PowerShell,
andere Werkzeuge) erkennt es nicht. Die Regeln und die Sperren bleiben deshalb nötig.
