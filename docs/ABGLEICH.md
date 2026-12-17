# Abgleichliste Dominion-Portal ↔ Gildwerk

Diese Liste hält fest, welche Bausteine des Dominion-Live-Portals schon im Gildwerk-Repo sind. Sie gilt, bis Dominion auf
dieses Repo umsteigt (siehe `docs\PRODUKT-GILDWERK.md`, Abschnitt 11.11).

- **Quelle Dominion:** `C:\Users\nstam\Documents\Dominion\Portal\patches\<name>\` (Bausteine) und `…\patches\up33\` (letzter Gesamtstand).
- **Ziel:** dieses Repo, `server.py` und `static\`.
- **Regel:** Jeder neue Baustein, den die Sitzung «Entwicklerportal» für Dominion baut, kommt hier als neue Zeile dazu.
  Umgekehrt werden neue Produkt-Bausteine von hier unten im Abschnitt «Nur im Repo» eingetragen, damit Dominion sie
  übernehmen kann.

Status: **übernommen** · **offen** (soll ins Produkt) · **später** (soll ins Produkt, braucht aber zuerst etwas anderes) ·
**Dominion** (bleibt Dominion-Zusatz)

## Bausteine aus Dominion

| Baustein | Inhalt | Status | Bemerkung |
|---|---|---|---|
| spielmeldung | Idee aus dem Spiel (`want: "idea"`); Spielzeit vs. offene Zeit | **übernommen** (17.12.2026) | Idee und Spielzeit |
| umfragen | Seite «Umfragen» | **übernommen** (17.12.2026) | Zweisprachig; Beispieltext ohne Dominion-Bezug. |
| testberichte | Notizart «Testbericht», Bildergalerie | **übernommen** (17.12.2026) | Neu im Repo: `PUT api/media/<name>` zum Hochladen von Bildern und Logs per API-Schlüssel (Dominion lädt per SSH). Der Teil «Berichte auf der Seite eines KI-Auftrags» kommt mit kitest. |
| assetversionen | Assets mit bis zu vier Fassungen | **übernommen** (17.12.2026) | |
| checkliste | Checkliste vor dem Absenden einer Meldung | **übernommen** (17.12.2026) | Je Projekt einstellbare Liste |
| ideenbild | Bildschirmfoto zu einer Idee aus dem Spiel | **übernommen** (17.12.2026) | Auch im Portal (Bild anhängen) |
| kitest, ktlog | A.I-Testspieler, Aktivitätslog | **übernommen** (17.12.2026) | Allgemeine Spiel-Einstellungen, Testbereiche statt Katalog; Läufe gespiegelt aufs Auftragsbrett |
| memory | Gedächtnis-Abgleich | **übernommen** (17.12.2026) | Projektwissen erscheint als Gildwerk/Projektwissen.md |
| gesamtbild | KI-Lagebild, Auto-Merge | **übernommen** (17.12.2026) | Mit dem Lagebild zusammengeführt; Analyse als Auftrag an den Chef-Agenten |
| kiverbrauch, kontingentrest, kisymbole | KI-Verbrauch in der Statistik | **übernommen** (17.12.2026) | In der Statistik, Anbieter allgemein |
| testrechner | Testrechner live | **übernommen** (17.12.2026) | Eigene Unterseite (Reiter bei Testplan) |
| audits | Code › Audits | **übernommen** (17.12.2026) | Mit Audit-Einstellungen: welche KI, was, wie oft |
| aktivitaet | Karte «Aktivität» auf der Übersicht | **übernommen** (17.12.2026) | Rein Darstellung, einfach. |
| ideenueberblick | Überblick In Arbeit / Offen / Erledigt bei den Ideen | **übernommen** (17.12.2026) | Im Gesamtbild |
| editorfold | Editoren auf- und zuklappen | **übernommen** (17.12.2026) | Hängt am Re-Design. |
| mobil | Handy-Ansicht, App-Manifest | **übernommen** (17.12.2026) | Manifest mit Projektname |
| ohnewho | Kontoblock unten in der Seitenleiste weg | **übernommen** (17.12.2026) | Konto über das Profilbild oben rechts |
| shafix | Eigenes Anmelde-Cookie u. a. | **übernommen** (17.12.2026) | Ist im Repo teilweise schon (eigenes Cookie); Rest vergleichen. |
| redesign | Neues Erscheinungsbild | **übernommen** (17.12.2026) | Akzentfarbe und Logo aus dem Erscheinungsbild |
| katalog | 11 Testbereiche als Vorlagen | **übernommen** (17.12.2026) | Als allgemeine Testbereiche |
| agent | Partikel-Figur unten links | **übernommen** (17.12.2026) | Abschaltbar im Erscheinungsbild |
| spieluhr | Spieluhr auf K9Report.cpp abgestimmt | **übernommen** (17.12.2026) |  |
| Storybauer (sb_*) | KI-Gespräche über die Geschichte, Brücke per SSH | **übernommen** (17.12.2026) | Brücke über normalen Schlüssel statt SSH |

| statistik (stats, puls, Zeit heute) | Statistik, Zeiterfassung, Puls | **übernommen** (17.12.2026) | Portal- und Spielzeit je Projekt. |
| code | Code-Stände | **übernommen** (17.12.2026) | |
| starter | Starter-Programm, game/update | **übernommen** (17.12.2026) | Dateiname aus Projektname oder Einstellung. |
| umwandeln, Konto löschen | Bug ↔ Idee, DELETE users | **übernommen** (17.12.2026) | |

Stand 17.12.2026: Alle Bausteine aus Dominion `up34` sind im Repo. Abgeglichen wurde Stück für Stück, getestet mit 464 Prüfungen.

## Nur im Repo (für Dominion zum Übernehmen)

| Was | Seit | Bemerkung |
|---|---|---|
| `PUT api/media/<name>` | 17.12.2026 | Bilder/Logs per API-Schlüssel hochladen statt per SSH. |
| Mehrere Projekte (`projects`, `X-K9-Project`) | 17.12.2026 | Dominion wird beim Umstieg das Hauptprojekt «main». |
| Agenten und Rollen, Anweisungsdateien, Projektwissen | 17.12.2026 | Ersetzt bei Dominion später «memory». |
| Auftragsbrett und Chef-CLI mit Runner | 17.12.2026 | Grundlage für kitest/ktlog und testrechner. |
| Seite «Anbindung», `integrations/` (Unreal, Unity, Godot) | 17.12.2026 | Spielschlüssel nur zum Melden (`api_keys.scope = game`). |
| Lagebild | 17.12.2026 | Erste Fassung von «gesamtbild» (ohne KI-Zusammenfassung). |
| Assets: vier Wege (Browser, Schnittstelle, `gildwerk.py assets push`, Grafik-Agent mit Freigabe) | 17.12.2026 | Fassungen per Prüfsumme. |
| Agenten-Menü oben rechts, Konto über das Profilbild | 17.12.2026 | Wunsch Noah. |
| Sicherheitskorrekturen (Spielschlüssel nur lesen am Konto, Uploads erst nach Anmeldung, System-Aufträge nur vom Portal) | 17.12.2026 | Auch für Dominion empfohlen. |
| `POST game/session`, `PUT game/idea-file/<id>` | 17.12.2026 | Wie bei Dominion; Spielzeit in `ledger`, im Lagebild als Stunden der letzten 7 Tage. |
| Wiki-Generator `tools/wiki_build.py` | 17.12.2026 | Baut Seiten nach `dist/wiki`, lädt nichts hoch. |
| Spielschlüssel `gw_` statt `dom_`; bekannter Absturz nimmt 7000 Zeichen | 17.12.2026 | Alte `dom_`-Schlüssel bleiben gültig. |
| Einrichtungsassistent, Erscheinungsbild, Deutsch/Englisch | 11.12.2026 | Bestand des Repos. |
