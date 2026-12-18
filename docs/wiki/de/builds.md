---
titel: Builds
thema: entwicklung
reihenfolge: 1
kurz: Spielstände zum Herunterladen, Notizen je Build, Starter und wer Builds eintragen darf.
stichworte: Build, Download, Version, Paket, herunterladen, Starter, Notizen, neuster Build, Aktueller Build, Frühere Builds, Starter verbinden
---
Ein **Build** ist ein Spielstand zum Herunterladen, z. B. «0.6-beta». Jeder Bug gehört zu einem Build, damit man weiss,
in welcher Fassung er auftrat.

![Die Builds: oben der aktuelle Build mit Starter, darunter frühere Builds](bild:builds)

Oben steht der **aktuelle Build** gross: Datum, Commit, Grösse, Hinweise und die Knöpfe **Starter herunterladen** (falls es einen
Starter gibt), **Herunterladen** (das Zip), **Testplan** und **Bug melden**. Daneben drei Schritte: herunterladen, ganz entpacken,
beim ersten Start die Firewall erlauben. Darunter stehen die **früheren Builds** als Zeilen; ihre Hinweise klappst du bei Bedarf auf.

## Einen Build herunterladen

1. **Builds** öffnen (oder auf der [Übersicht](uebersicht) bei «Aktueller Build»).
2. **Starter herunterladen** (empfohlen, wenn vorhanden) oder beim gewünschten Build **Herunterladen**. Die neusten drei Pakete bleiben gespeichert.
3. Entpacken und spielen. Fehler als [Bug](bugs) melden und den [Testplan](testplan) ausfüllen.

## Einen Build eintragen

Admins und Konten mit dem Zusatzrecht **Builds** (siehe [Teamrollen](teamrollen)):

1. **Build eintragen** wählen.
2. Name (z. B. «0.6-beta»), Commit oder Revision und Notizen («Was ist neu?») eintragen.
3. Das Paket hochladen oder über ein Skript ablegen lassen.

## Starter {#starter}

Gibt es einen **Starter** (ein kleines Programm, das immer den neusten Build holt), erscheint **Starter herunterladen** – hier und
auf der [Übersicht](uebersicht), wo **Herunterladen** dann den Starter lädt und **Nur den Build (Zip)** das Paket. Der Starter
wird einmal installiert und hält das Spiel danach selbst aktuell: Bei einem neuen Build lädt er nur, was sich geändert hat.

Admins richten ihn unter **Starter einrichten** ein (Zahnrad oben; Dateiname je Projekt, Datei im Unterordner `starter` des
Build-Ordners). Fehlt die Datei mit dem eingestellten Namen, nimmt das Portal eine andere vorhandene `…-Starter.exe` aus diesem Ordner.

### Starter verbinden {#starter-verbinden}

Drückt ein Tester im Starter auf **Mit Portal verbinden**, öffnet sich im Browser die Seite **Starter verbinden**. Nach einem Klick
auf **Verbinden** bekommt der Starter einen eigenen Schlüssel **«Starter»** (neben dem Schlüssel «Spiel» aus
[Spieler verbinden](spieler-verbinden)). Er darf nur nachsehen, welcher Build der neuste ist, und ihn herunterladen.

![Die Seite «Starter verbinden»](bild:verbinden-starter)

> [!HINWEIS]
> **Im Menü:** Entwicklung › Builds [+] › Builds (Reiter: Builds | Changelog).
