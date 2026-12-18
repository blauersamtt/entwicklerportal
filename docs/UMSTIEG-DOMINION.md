# Umstieg des Dominion-Portals auf Gildwerk

**Stand 18.12.2026:** Probelauf mit einer Kopie der Live-Daten bestanden, lokal und auf cyon. Das Live-Portal wird erst
umgestellt, wenn Noah es ausdrücklich in Auftrag gibt.

## Ergebnis des Probelaufs

- **Daten:** Die Umwandlung beim ersten Start ändert und löscht keine bestehende Zeile. Es kommen nur neue, leere Tabellen
  dazu (`projects`, `agents`, `jobs`, `team_roles`, `settings` und andere) und einige Spalten. Die Dominion-Datenbank wird
  das Hauptprojekt «main».
- **Konten und Anmeldung:** Das Anmelde-Cookie heisst weiter `dominion_sitzung`. Konten, Sitzungen und Schlüssel bleiben
  gültig, niemand muss sich neu anmelden.
- **Spiel- und Starter-Schlüssel:** Im Live-Portal galten Schlüssel mit dem Namen «Spiel» oder «Starter» nur für das
  Spiel (Fix up35–up37). Gildwerk übernimmt diese Grenze beim Umwandeln (`scope = game`). Geprüft: Ein solcher Schlüssel
  darf melden, den Testplan lesen und Updates holen, aber keine Bugs-Liste, Konten oder Statistik lesen.
- **Seiten:** Alle 44 Seiten laufen mit den Live-Daten ohne Fehler, auch Bilder und Anhänge.
- **cyon:** Gildwerk läuft über `api.cgi` mit Python 3.11 wie bisher. Es gibt keine Hintergrund-Dienste, die dort fehlen.

Beim Probelauf gefunden und im Repo behoben:

1. Spiel- und Starter-Schlüssel hätten sonst die vollen Rechte ihres Kontos bekommen.
2. Die Tabelle `kitest_jobs` hatte keine Spalte `job_id`; die Seite «A.I Testspieler» stürzte ab.
3. Alte Testspieler-Aufträge nennen die Zahl der Durchläufe `partien`; die Seite zeigte «undefined Durchläufe».
4. Aus dem Spiel liess sich kein Bildschirmfoto an eine Doppelmeldung («Ich auch») hängen; im Live-Portal ging das.
5. Der Testplan im Spiel (`GET playtest`, `POST playtest/result`, `POST playtest/answer`) war für Spielschlüssel gesperrt.

## Wichtig für cyon

- **Umwandeln von Hand:** `api.cgi` richtet die Datenbank nur ein, wenn sie fehlt. Nach jedem Austausch des Programms
  einmal laufen lassen: `K9_DATA=~/dominion-portal/data /opt/alt/python311/bin/python3 ~/dominion-portal/server.py --init`
- **Name:** Die Live-Datenbank kennt keinen gespeicherten Namen. Ohne Einstellung hiesse das Portal «Mein Spiel».
  Beim Umschalten den Namen «Dominion» in den Einstellungen (Erscheinungsbild) setzen.
- **Seitendateien:** Der Webserver liefert die Dateien aus `static/` selbst aus. Sie kommen nach
  `~/public_html/zerokool.ch/dominion/`. `api.cgi`, `.htaccess`, `manifest.webmanifest` und der Ordner `dl-…` bleiben.

## Ablauf (wenn beauftragt)

1. Frische Sicherung von `portal.db` (mit `sqlite3 … ".backup …"`), `files/`, Programm und Seitendateien.
2. Programm austauschen: `server.py`, `tools/`, `integrations/` nach `~/dominion-portal/`.
3. Umwandeln mit `--init` (siehe oben) und Ausgabe prüfen.
4. Seitendateien aus `static/` in den Web-Ordner kopieren.
5. Name «Dominion» setzen, anmelden, Übersicht, Bugs, Ideen, Story, Builds und eine Spielmeldung prüfen.
6. Zurück zum alten Stand: Programm und Seitendateien aus der Sicherung zurücklegen und `portal.db` aus der Sicherung
   einsetzen. Die neuen Tabellen stören den alten Code nicht, das Zurücklegen der Datenbank ist trotzdem der sichere Weg.
