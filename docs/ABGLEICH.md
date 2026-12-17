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
| spielmeldung | Idee aus dem Spiel (`want: "idea"`); Spielzeit vs. offene Zeit | **übernommen** (17.12.2026), Teil Idee | Der Teil Spielzeit braucht die Statistik (ledger), deshalb **später**. |
| umfragen | Seite «Umfragen» | **übernommen** (17.12.2026) | Zweisprachig; Beispieltext ohne Dominion-Bezug. |
| testberichte | Notizart «Testbericht», Bildergalerie | **übernommen** (17.12.2026) | Neu im Repo: `PUT api/media/<name>` zum Hochladen von Bildern und Logs per API-Schlüssel (Dominion lädt per SSH). Der Teil «Berichte auf der Seite eines KI-Auftrags» kommt mit kitest. |
| assetversionen | Assets mit bis zu vier Fassungen | **übernommen** (17.12.2026) | |
| checkliste | Checkliste vor dem Absenden einer Meldung | **später** | Mechanismus allgemein, Inhalt aber Dominion (Rassen, Grundsätze G1–G14, Weltdossier). Kommt als Checkliste, die jedes Projekt selbst einstellt (Generator, Abschnitt 11.2). |
| ideenbild | Bildschirmfoto zu einer Idee aus dem Spiel | **offen** | Braucht im Repo zuerst Dateianhänge an Ideen (Tabelle files hat noch keine idea_id). |
| kitest, ktlog | A.I-Testspieler, Aktivitätslog | **offen** | Wird allgemein als «Agent-Aufträge» gebaut (Abschnitt 11.10). |
| memory | Gedächtnis-Abgleich | **offen** | Wird Teil des Anweisungsdateien-Generators (11.4). |
| gesamtbild | KI-Lagebild, Auto-Merge | **offen** | Schritt 9. |
| kiverbrauch, kontingentrest, kisymbole | KI-Verbrauch in der Statistik | **später** | Braucht Statistik/ledger (im Repo noch nicht vorhanden). |
| testrechner | Testrechner live | **offen** | Wird als «Runner» verallgemeinert. |
| audits | Code › Audits | **offen** | Prüfen, ob es ohne Dominion-Repo Sinn ergibt. |
| aktivitaet | Karte «Aktivität» auf der Übersicht | **offen** | Rein Darstellung, einfach. |
| ideenueberblick | Überblick In Arbeit / Offen / Erledigt bei den Ideen | **offen** | Wandert bei Dominion ins Gesamtbild; mit diesem übernehmen. |
| editorfold | Editoren auf- und zuklappen | **offen** | Hängt am Re-Design. |
| mobil | Handy-Ansicht, App-Manifest | **offen** | Allgemein nützlich, gute Kandidatin für die nächste Runde. |
| ohnewho | Kontoblock unten in der Seitenleiste weg | **offen** | Hängt am Re-Design. |
| shafix | Eigenes Anmelde-Cookie u. a. | **prüfen** | Ist im Repo teilweise schon (eigenes Cookie); Rest vergleichen. |
| redesign | Neues Erscheinungsbild | **später** | Mit dem neuen Gildwerk-Logo zusammen entscheiden. |
| katalog | 11 Testbereiche als Vorlagen | **Dominion** | Als Beispiel-Vorlage für Agent-Aufträge denkbar. |
| agent | Partikel-Figur unten links | **Dominion** | |
| spieluhr | Spieluhr auf K9Report.cpp abgestimmt | **Dominion** | |
| Storybauer (sb_*) | KI-Gespräche über die Geschichte, Brücke per SSH | **Dominion** | Später evtl. als Modul. |

## Nur im Repo (für Dominion zum Übernehmen)

| Was | Seit | Bemerkung |
|---|---|---|
| `PUT api/media/<name>` | 17.12.2026 | Bilder/Logs per API-Schlüssel hochladen statt per SSH. |
| Einrichtungsassistent, Erscheinungsbild, Deutsch/Englisch | 11.12.2026 | Bestand des Repos. |
