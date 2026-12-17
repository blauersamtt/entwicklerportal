# Werkzeuge auf deinem Rechner – Anleitung

Das Portal läuft auf einem Server. Einige Dinge kann es aber nicht selbst tun, weil sie **auf deinem Rechner** passieren:
Dort liegt dein Spiel, dort ist dein KI-Abo angemeldet (Claude Code, Codex …), dort läuft der Testrechner. Dafür gibt es
kleine Werkzeuge. Diese Anleitung zeigt Schritt für Schritt, wie du sie einrichtest – auch ohne Programmierkenntnisse.

> Kurz gesagt: Python installieren, Schlüssel im Portal holen, `install.cmd` (Windows) bzw. `install.sh` (Mac/Linux)
> starten, Fragen beantworten. Fertig. Den Rest erledigt der Installer.

## Welches Werkzeug wofür?

| Werkzeug | Was es tut | Wer braucht es | Anleitung |
|---|---|---|---|
| Runner (Agenten) | holt Aufträge vom Auftragsbrett und lässt sie von deiner KI erledigen | jeder Entwickler, der Agenten arbeiten lässt | [Runner](werkzeuge/WERKZEUG-RUNNER.md) |
| Storybauer-Brücke | beantwortet Fragen auf der Seite «Storybauer» mit deiner KI | wer die Geschichte mit KI entwickelt | [Storybauer-Brücke](werkzeuge/WERKZEUG-BRUECKE.md) |
| A.I Testspieler | holt freigegebene Testaufträge ab und lässt eine KI das Spiel spielen | der Rechner, auf dem das Spiel getestet wird | [A.I Testspieler](werkzeuge/WERKZEUG-TESTSPIELER.md) |
| Testrechner live | startet einen Testlauf und zeigt ihn live auf der Seite «Testrechner» | wer Leistungstests fährt | [Testrechner](werkzeuge/WERKZEUG-TESTRECHNER.md) |
| Memory-Abgleich | gleicht das Gedächtnis der Agenten (CLAUDE.md, AGENTS.md, Claude-Memory) mit dem Portal ab | jeder Entwickler mit Agenten | [Memory-Abgleich](werkzeuge/WERKZEUG-MEMORY.md) |
| Assets push | lädt neue und geänderte Bilder, Töne, Modelle ins Portal | wer Assets baut | [Assets push](werkzeuge/WERKZEUG-ASSETS.md) |
| KI-Verbrauch | meldet Tokens, Anfragen und Kontingente deiner KI-Werkzeuge an die Statistik | jeder Entwickler mit KI-Abo | [KI-Verbrauch](werkzeuge/WERKZEUG-KI-VERBRAUCH.md) |
| Gesamtbild-Wache | erstellt das Lagebild der Seite «Gesamtbild», wenn jemand es anfordert | ein Rechner im Team genügt | [Gesamtbild-Wache](werkzeuge/WERKZEUG-GESAMTBILD.md) |

Du musst nicht alles einrichten. Der Installer fragt bei jedem Werkzeug, ob du es willst.

## Was du selbst mitbringen musst

- **Python 3.9 oder neuer** (kostenlos, Schritt 1). Das Portal selbst braucht 3.10; die Werkzeuge laufen schon ab 3.9.
- **Einen Schlüssel aus dem Portal** (Schritt 2).
- **Dein KI-Werkzeug**, wenn ein Agent arbeiten soll: z. B. Claude Code (`claude`), Codex (`codex`) oder ein lokales Modell
  mit Ollama. Es muss auf deinem Rechner installiert und angemeldet sein. Gildwerk benutzt dein eigenes Abo; es schickt
  keine KI-Anfragen in deinem Namen an einen Anbieter.
- **Dein Spiel-Repo** (der Ordner mit dem Code deines Spiels), wenn ein Agent darin arbeiten soll.

## Schritt 1: Python installieren

**Windows:** Startmenü › «Eingabeaufforderung» öffnen und eingeben:

```
winget install Python.Python.3.12
```

Oder von https://www.python.org/downloads/ herunterladen; beim Installieren unbedingt **«Add python.exe to PATH»** ankreuzen.

**Mac:** https://www.python.org/downloads/ › «Download Python» › Paket öffnen. Oder mit Homebrew: `brew install python`.

**Linux:** meist schon da. Sonst `sudo apt install python3` (Debian/Ubuntu) bzw. `sudo dnf install python3` (Fedora).

**So siehst du, dass es geklappt hat:** Ein neues Fenster der Eingabeaufforderung bzw. des Terminals öffnen und
`python --version` (Mac/Linux: `python3 --version`) eingeben. Es erscheint z. B. `Python 3.12.8`.

## Schritt 2: Schlüssel im Portal holen

1. Im Portal oben rechts das richtige Projekt wählen.
2. Oben rechts auf dein **Profilbild** klicken und **Meinen Agenten verbinden** wählen (oder Seite **Agenten** › bei deinem
   Agenten **Schlüssel erzeugen**).
3. Den Schlüssel kopieren. Er wird nur dieses eine Mal angezeigt.

Ein **Agenten-Schlüssel** hat die Seitenrechte deines Kontos in diesem Projekt, aber nie Admin-Rechte. Das genügt für alle
Werkzeuge: Runner und Brücke brauchen die Seite KI-Aufträge, Memory-Abgleich die Seite Memory, Testrechner die Seite
Testrechner, A.I Testspieler die Seite A.I Testspieler, Gesamtbild die Seite Gesamtbild. Welche Seiten dein Konto hat, legt
ein Admin unter Team › Rollen & Rechte fest. Leg den Schlüssel nie ins Repo, nie ins Spiel und schick ihn niemandem – jeder
Entwickler erzeugt seinen eigenen.

## Schritt 3: Installer holen und starten

Der Installer liegt im Gildwerk-Repo im Ordner `installer/` (oder als Paket `Gildwerk-Werkzeuge-windows.zip` bzw.
`Gildwerk-Werkzeuge-linux-mac.zip`, wenn dein Portal es zum Herunterladen anbietet). Ein Paket zuerst ganz entpacken.

**Windows:** Im Ordner `installer\windows` (bzw. im entpackten Paket) doppelt auf **`install.cmd`** klicken.
Fragt Windows «Möchten Sie diese App ausführen?», mit «Ausführen» bestätigen.

**Mac/Linux:** Terminal im Ordner `installer/linux-mac` öffnen und eingeben:

```
bash install.sh
```

Auf Englisch: `install.cmd -Sprache en` bzw. `bash install.sh --lang en`.

## Schritt 4: Die Fragen beantworten

Der Installer prüft zuerst Python und kopiert die Werkzeuge nach `<Benutzerordner>/.gildwerk/werkzeuge`. Dann fragt er:

| Frage | Was eintragen |
|---|---|
| Adresse des Portals | die Adresse, die du im Browser benutzt, z. B. `https://portal.example.com` |
| API-Schlüssel | den Schlüssel aus Schritt 2 einfügen (Rechtsklick bzw. Strg+V). Man sieht beim Tippen nichts – das ist Absicht. |
| Kurzname des Projekts | leer lassen, wenn der Schlüssel von der Seite Anbindung stammt (er kennt sein Projekt) |
| Dein Name bzw. Name dieses Rechners | so erscheinst du im Portal als Bearbeiter, z. B. `Noah-Laptop` |
| Sprache der Werkzeuge | `de` oder `en` |
| Werkzeug … einrichten? | `j` für die Werkzeuge, die du willst, sonst `n`. Danach folgen je zwei, drei Fragen (siehe Seite des Werkzeugs). |
| … automatisch starten? | `j`: das Werkzeug startet bei jeder Anmeldung von selbst (KI-Verbrauch: stündlich) |

Die Antworten stehen danach in `<Benutzerordner>/.gildwerk/config.json`. Diese Datei gehört nur dir; sie liegt nicht im
Repo und wird nie hochgeladen.

**Ohne Fragen (für Skripte und Testrechner):** Den Schlüssel in die Umgebungsvariable `GILDWERK_KEY` legen (nie in die
Befehlszeile) und den Installer so starten:

```
install.cmd -Unbeaufsichtigt -Url https://portal.example.com -Werkzeuge runner,memory -Aufgaben runner
bash install.sh --unbeaufsichtigt --url https://portal.example.com --werkzeuge runner,memory --dienste runner
```

Weitere Angaben: `-Projekt`/`--projekt`, `-Name`/`--name`. Fehlt etwas Nötiges, bricht der Installer mit einer Meldung ab,
statt zu warten. Dasselbe direkt: `python gildwerk_config.py einrichten --ja --werkzeuge runner,memory`.

## Schritt 5: Prüfen, ob alles läuft

**So siehst du, dass es läuft:**

1. Am Ende des Installers prüft er jedes eingerichtete Werkzeug: `OK  <Werkzeug> …` oder `--  <Werkzeug> … – geht nicht: <Grund>`
   (z. B. fehlt dem Konto eine Seite). Zum Schluss steht `Bereit fuer die eingerichteten Werkzeuge.`
2. Später jederzeit: im Ordner `<Benutzerordner>/.gildwerk` doppelt auf `start-pruefen.cmd` klicken (Mac/Linux: `bash ~/.gildwerk/start-pruefen.sh`).
3. Automatisch gestartete Werkzeuge: Windows › Aufgabenplanung › Ordner **Gildwerk** › Status «Wird ausgeführt». Linux: `systemctl --user status 'gildwerk-*'`. Mac: `launchctl list | grep gildwerk`.
4. Protokolle: `<Benutzerordner>/.gildwerk/logs/<werkzeug>.log` – dort steht jede Aktion mit Uhrzeit.
5. Im Portal: Auf dem **Auftragsbrett** steht dein Name als Bearbeiter, sobald dein Runner einen Auftrag übernommen hat.

## Werkzeuge von Hand starten

Im Ordner `<Benutzerordner>/.gildwerk` liegen Startdateien: `start-runner`, `start-bruecke`, `start-testspieler`,
`start-memory`, `start-ki-verbrauch`, `start-gesamtbild`, `start-testrechner` (Windows `.cmd`, Mac/Linux `.sh`),
dazu `start-pruefen` (Verbindung testen) und `start-einrichten` (Einstellungen ändern). Ein Fenster bleibt offen, solange
das Werkzeug läuft; schliessen beendet es.

Einzelne Einstellungen ändern, ohne alles neu zu beantworten:

```
python ~/.gildwerk/werkzeuge/gildwerk_config.py setzen runner.cmd "claude -p --permission-mode acceptEdits"
python ~/.gildwerk/werkzeuge/gildwerk_config.py zeigen
```

## Mehrere Entwickler mit eigenen Agenten

Gildwerk ist dafür gebaut, dass mehrere Entwickler gleichzeitig am selben Projekt arbeiten, **jeder mit seinen eigenen
Agenten und seinem eigenen KI-Kontingent**. So geht es:

1. **Jeder installiert die Werkzeuge auf seinem eigenen Rechner** (diese Anleitung, Schritte 1 bis 5).
2. **Jeder erzeugt seinen eigenen Schlüssel** im Portal (Anbindung › «Schlüssel für Agenten erzeugen»), angemeldet mit seinem eigenen Konto. Schlüssel nie teilen.
3. **Jeder gibt seinem Rechner einen eigenen Namen** (Frage «Dein Name bzw. Name dieses Rechners»). So sieht man im Auftragsbrett, wessen Agent woran arbeitet, und die Statistik zählt den Verbrauch je Entwickler.
4. **Jeder benutzt sein eigenes KI-Abo**: Der Runner ruft das KI-Werkzeug auf, das auf dem jeweiligen Rechner angemeldet ist. Noahs Runner verbraucht Noahs Claude-Kontingent, Lauras Runner Lauras Codex-Kontingent.
5. **Rollen aufteilen**, damit sich die Agenten nicht im Weg stehen: z. B. Noahs Runner mit Rolle `entwickler`, Lauras mit Rolle `tester`. Ein Auftrag wird immer nur von einem Runner übernommen – zwei Runner mit derselben Rolle teilen sich die Arbeit, ohne etwas doppelt zu machen.
6. **Alle kennen den Stand**: Auftragsbrett, Bugs, Ideen und das Projektwissen liegen im Portal. Mit dem [Memory-Abgleich](werkzeuge/WERKZEUG-MEMORY.md) bekommen alle Agenten dieselben Anweisungsdateien (CLAUDE.md, AGENTS.md) und das, was sich andere Agenten gemerkt haben.
7. **Nur einer** muss die [Gesamtbild-Wache](werkzeuge/WERKZEUG-GESAMTBILD.md) laufen lassen; das Lagebild gilt für alle.

Der Code selbst wird wie gewohnt über Git geteilt (jeder Agent arbeitet in der Kopie des Repos seines Entwicklers).

## Mehrere Projekte auf einem Rechner

Für ein zweites Projekt mit eigenem Schlüssel: `install.cmd -Profil zweitesSpiel` bzw. `bash install.sh --profil zweitesSpiel`.
Die Einstellungen stehen dann in `config-zweitesSpiel.json`, die Aufgaben heissen z. B. «Gildwerk runner (zweitesSpiel)».

## Aktualisieren

Neue Fassung des Repos bzw. Pakets holen und den Installer noch einmal starten. Er übernimmt deine Antworten (Enter
drücken) und ersetzt nur die Werkzeuge.

## Entfernen

Windows: `<Benutzerordner>\.gildwerk\uninstall.cmd` doppelklicken. Mac/Linux: `bash ~/.gildwerk/uninstall.sh`.
Es entfernt die automatischen Starts und die Werkzeuge. Die Einstellungen mit deinem Schlüssel löscht es nur, wenn du
zustimmst. Danach den Schlüssel im Portal zurücknehmen (Team › KI-Zugänge).

## Sicherheit

- Der Schlüssel steht nur in `<Benutzerordner>/.gildwerk/config.json` (unter Mac/Linux nur für dich lesbar) und wird nie angezeigt (`zeigen` kürzt ihn).
- Umgebungsvariablen `GILDWERK_URL`, `GILDWERK_KEY`, `GILDWERK_PROJECT` gelten vor der Datei – praktisch für Server und Skripte.
- Benutze `https://`. Bei `http://` zu einem anderen Rechner warnen die Werkzeuge, weil der Schlüssel sonst lesbar übers Netz geht.
- Aufträge können Text von Spielern enthalten. Der Runner kennzeichnet ihn für die KI als Daten. Gib deinem Agenten trotzdem nur die Rechte, die er braucht.

## Fehlerhilfe

| Meldung | Was tun |
|---|---|
| «Python 3.9 oder neuer wurde nicht gefunden» | Schritt 1. Danach das Fenster schliessen und den Installer neu starten. Unter Windows hilft oft ein Neustart des Rechners. |
| Windows öffnet beim Wort `python` den Microsoft Store | Python wie in Schritt 1 installieren; der Installer benutzt dann `py -3`. |
| «Keine Verbindung eingerichtet» | `start-einrichten` ausführen bzw. den Installer noch einmal. |
| «Portal nicht erreichbar» | Adresse im Browser testen. Stimmt `https://` und der Name? Läuft das Portal? Firmen-VPN nötig? |
| «Der Schlüssel wird nicht angenommen» / «Fehler 401» | Schlüssel falsch kopiert, gelöscht oder von einem anderen Portal: neuen erzeugen und `start-einrichten` ausführen. |
| «Fehler 403 … keine Rechte» | Ein Spielschlüssel, oder deinem Konto fehlt die Seite des Werkzeugs. `start-pruefen` zeigt, welche; ein Admin gibt sie unter Team › Rollen & Rechte frei. |
| «Fehler 404 … Weg nicht gefunden» | Das Portal ist älter als die Werkzeuge, oder der Kurzname des Projekts ist falsch. |
| «Für runner fehlt die Einstellung cmd» | `gildwerk_config.py setzen runner.cmd "claude -p"` oder `start-einrichten`. |
| Aufgabe in der Aufgabenplanung startet nicht | Protokoll `logs/<werkzeug>.log` lesen; das Fenster `start-<werkzeug>` von Hand starten und die Meldung lesen. |
| Linux: Dienst stoppt beim Abmelden | `loginctl enable-linger $USER` einmal ausführen. |

Jede Seite eines Werkzeugs hat zusätzlich eine eigene Fehlerhilfe.

## Für Fortgeschrittene

Alle Werkzeuge sind einfache Python-Dateien ohne Zusatzpakete und haben eine Hilfe: `python gildwerk_ki_usage.py --help`
(Englisch: `--lang en`). Wo es sinnvoll ist, zeigt `--dry-run`, was passieren würde, ohne etwas zu ändern. Der Starter
`gildwerk_start.py <werkzeug>` liest die Einstellungen und startet das Werkzeug; `--waechter` startet es nach einem Fehler
neu, `--protokoll auto` schreibt in `~/.gildwerk/logs/`. Die Pakete zum Herunterladen baut `python tools/gildwerk_paket.py`.

English version: [TOOLS-GUIDE.md](TOOLS-GUIDE.md)
