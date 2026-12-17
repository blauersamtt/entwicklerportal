# Umstieg des Dominion-Portals auf Gildwerk (Schritt 8, vorbereitet)

**Stand:** vorbereitet, nicht ausgeführt. Das Live-Portal wird erst umgestellt, wenn Noah es ausdrücklich in Auftrag gibt.
Es braucht dazu ein Wartungsfenster und eine Sicherung.

## Was gleich bleibt

- Die Dominion-Datenbank (`portal.db`) wird das Hauptprojekt «main». Die Tabellen bleiben gleich, neu kommen
  `projects`, `agents` und `jobs` sowie die Spalte `api_keys.project` dazu. Das geschieht beim ersten Start von selbst.
- Konten, Sitzungen und API-Schlüssel bleiben gültig. Niemand muss sich neu anmelden.
- Adressen bleiben gleich (`/#/bugs/12` usw.).

## Was vorher noch fehlt

Bausteine, die nur Dominion hat, stehen in `docs/ABGLEICH.md` mit dem Status «offen», «später» oder «Dominion». Vor dem
Umstieg sind zu klären:

1. **Dominion-Zusätze** (Katalog, Agent-Figur, Spieluhr, Storybauer): als zuschaltbare Module ins Repo holen oder als
   Zusatzpatch neben Gildwerk weiterführen.
2. **Spielzeit und Bild zur Idee:** erledigt (17.12.2026). `POST game/session` und `PUT game/idea-file/<id>` sind im Repo
   und verhalten sich wie bei Dominion (gleiche Felder, gleiche Grenzen). Die Spielzeit landet in derselben Tabelle `ledger`;
   Dominions bisherige Einträge bleiben also gültig. Noch offen ist die Statistik-Seite selbst (Auswertung, Zeiterfassung,
   KI-Kosten): Bis sie übernommen ist, zeigt Gildwerk die Spielzeit nur im Lagebild.
3. **Name:** In der Umgebung `K9_NAME=Dominion` setzen (die Vorgabe im Repo ist jetzt «Mein Spiel»). Untertitel und Logo
   in den Einstellungen setzen, damit Dominion wie bisher aussieht.
4. **Spiel-Schlüssel:** Neue Schlüssel beginnen mit `gw_` statt `dom_`. Bestehende `dom_`-Schlüssel bleiben gültig, weil
   nur der Hashwert zählt.

## Ablauf (wenn beauftragt)

1. Sicherung von `portal.db`, `files/` und `builds/` anlegen und prüfen, dass sie sich lesen lässt.
2. Testlauf: die Sicherung mit dem Repo-Stand lokal starten (`K9_DATA=<Kopie>`), alle Seiten durchklicken, Spielmeldung
   und Testbericht ausprobieren.
3. Live: Dienst anhalten, Code austauschen, starten, die Startmeldung im Protokoll prüfen.
4. Zurück zum alten Stand: alten Code wieder einsetzen. Die neuen Tabellen stören den alten Code nicht.
