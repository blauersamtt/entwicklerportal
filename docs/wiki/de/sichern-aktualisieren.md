---
titel: Sichern und aktualisieren
thema: verwaltung
reihenfolge: 3
kurz: Datenordner sichern, eine neue Fassung einspielen und auf einen anderen Rechner umziehen.
stichworte: Sicherung, Backup, aktualisieren, Update, Umzug, Datenordner, Volume, Datenbank
---
Alles, was im Portal entsteht, liegt im **Datenordner** (`K9_DATA`): Datenbanken, Bilder, Anhänge, Builds und Assets.
Wer diesen Ordner sichert, hat alles.

## Sichern

| Installation | So sicherst du |
|---|---|
| **Lokal** | Portal stoppen und den Ordner `standalone/data` (bzw. deinen `K9_DATA`) kopieren |
| **Docker** | Volume `portal-data` als Archiv sichern (Befehl unter [Docker](installation-docker)) |
| **Unraid** | Ordner `/mnt/user/appdata/gildwerk` (ältere Installationen: `appdata/entwicklerportal`) mit deiner üblichen Sicherung erfassen |

> [!TIPP]
> Sichere am besten nachts automatisch und bewahre mehrere Stände auf. Ein Stand im laufenden Betrieb ist meist brauchbar,
> sicherer ist eine Kopie bei gestopptem Portal.

## Aktualisieren

1. Datenordner sichern.
2. Neue Fassung holen (`git pull` oder neue ZIP entpacken – den Datenordner dabei nicht überschreiben).
3. Portal neu starten (Docker: `docker compose up -d --build`).
4. Beim Start ergänzt das Portal neue Tabellen und Einstellungen selbst. Deine Daten bleiben erhalten.

> [!HINWEIS]
> **Webhosting ohne eigenen Dienst (CGI):** Dort startet das Portal nie dauerhaft. Die Datenbanken bringt dann jeder Aufruf
> von `python server.py --claude …` oder `--bruecke …` auf den neusten Stand – oder einmalig `python server.py --init`
> (richtet die Daten ein und beendet sich).

## Umziehen

Den Datenordner auf den neuen Rechner kopieren, `K9_DATA` darauf zeigen lassen, `K9_URL` auf die neue Adresse setzen und
starten. Einladungslinks und Spiel-Verbindungen nutzen danach die neue Adresse.
