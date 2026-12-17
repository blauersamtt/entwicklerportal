# Gildwerk – Agentic Game Development: Produktbeschreibung und Plan (Entwurf)

Stand: 17.12.2026 · Entwurf zur Besprechung, nichts davon ist umgesetzt.
Früherer Arbeitstitel «DevOS» (belegt, siehe Abschnitt 6). Wo unten noch «DevOS» steht, ist Gildwerk gemeint.
6. Logo: Der Entwurf (Amboss mit Funken, `static/favicon.svg`) ist ein Platzhalter. Behalten oder gestalten lassen?
7. Wiki: Wo genau auf zerokool.ch, und wer lädt hoch (der Generator erzeugt nur die Seiten)?


---

## Teil A – Produktbeschreibung

### 1. In einem Satz

Ein Portal, das man selbst betreibt und in dem ein kleines Spielteam und seine KI-Agenten (Claude, Codex, ChatGPT,
Gemini) gemeinsam an Bugs, Ideen, Aufgaben und Testrunden arbeiten. Das Spiel meldet Fehler und Abstürze direkt dorthin.

### 2. Für wen

- **Hauptzielgruppe:** Indie-Spieleentwickler mit 1 bis 10 Personen, die schon mit KI-Agenten arbeiten (Claude Code,
  Codex) und dazu ein paar Testspieler oder Freunde haben.
- **Typisch:** Eine Person leitet das Projekt, die Agenten schreiben einen grossen Teil des Codes, Testspieler melden
  aus dem Spiel. Heute liegt dieses Wissen verstreut in Chatverläufen, Discord, Notizdateien und Tabellen.
- **Nicht die Zielgruppe:** Studios mit Jira-Abläufen, Firmen, die SaaS mit Supportvertrag erwarten.

### 3. Was es besonders macht (Kern)

| # | Merkmal | Warum es zählt |
|---|---|---|
| 1 | **Agenten als Teammitglieder** – eigene Konten und API-Schlüssel, MCP-Zugang, Aufträge abholen, Ergebnisse und Testberichte zurückmelden | Die Agenten sind nicht nur im Werkzeug eingebaut, sie arbeiten im Team mit, und man sieht, wer was gemacht hat. |
| 2 | **Meldungen direkt aus dem Spiel** – Taste drücken: Bug oder Idee mit Bildschirmfoto und Protokoll; gleiche Abstürze werden über eine Signatur zusammengelegt; Spielzeit und Partiedaten | Testspieler müssen nichts installieren und kein Formular ausfüllen. |
| 3 | **Gedächtnis-Abgleich** – die Gedächtnisdateien der Agenten (CLAUDE.md, AGENTS.md, Memory) sind im Portal sichtbar und bearbeitbar und werden in beide Richtungen abgeglichen, mit Fassungen | Der Projektleiter sieht und korrigiert, was die KI über das Projekt «glaubt». Das bietet sonst niemand. |
| 4 | **KI-Testspieler** – Testaufträge in eigenen Worten, ein Agent spielt, Auffälligkeiten werden auf Knopfdruck zu Bugs | Testen geht auch, wenn keine Menschen Zeit haben. |
| 5 | **Lagebild** – eine KI liest Bugs, Ideen, Leistungsheft und Story und fasst zusammen, mit Verweisen und Vorschlägen, was zusammengelegt werden kann | Überblick für jemanden, der nicht programmiert. |
| 6 | **Einfach zu betreiben** – eine Python-Datei mit SQLite, keine Abhängigkeiten, Docker und Unraid, Deutsch und Englisch | Läuft auf jedem kleinen Server oder NAS. |

Dazu die üblichen Bausteine: Leistungsheft, Aufgaben/Entscheide, Builds, Testplan, Umfragen, Story/Weltdossier, Chat,
Statistik (auch KI-Verbrauch).

### 4. Abgrenzung zur Konkurrenz

| Werkzeug | Was es kann | Wo DevOS anders ist |
|---|---|---|
| **Linear, GitHub, Jira** | Bauen eigene Agenten ein (Agent schreibt Code zu einem Ticket) | DevOS ist auf Spiele ausgelegt (Meldung aus dem Spiel, Builds, Testspieler), wird selbst betrieben und gehört dem Team. Es funktioniert mit jedem Agenten über MCP. |
| **Codecks** | Spielespezifisch, Meldungen aus dem Spiel, Karten-Oberfläche; MCP nur über Drittanbieter | Agenten als echte Teammitglieder, Gedächtnis-Abgleich, KI-Testspieler; Open Source und selbst betrieben. |
| **HacknPlan** | Spielespezifisch, Planung und Design-Dokumente; MCP nur von der Community | Wie oben, dazu Absturz-Signaturen und Testberichte. |
| **Neue «agent-native» Boards** (z. B. GitScrum mit MCP-Link) | Agenten können sich per MCP verbinden | Haben keinen Spielbezug und keine Meldungen aus dem Spiel. |

**Ehrliche Einschätzung:** Wer schon Codecks oder Linear nutzt, wechselt deswegen kaum. Die Lücke ist die Kombination
«selbst betrieben + Spiel meldet direkt + Agenten als Team + Gedächtnis sichtbar». Wenn das Konzept trägt, dann als
**Open-Source-Werkzeug**, nicht als SaaS.

### 5. Geschäftsmodell (Vorschlag)

- **Jetzt:** Open Source (AGPL, wie bisher). Jedes Team betreibt sein eigenes Portal, **eine Installation pro Team**.
  Darin kann es mehrere Projekte geben (siehe 11.6). Ein SaaS für viele fremde Kunden gibt es nicht. Damit braucht es
  **keine Mandantentrennung**, und das grösste Sicherheitsrisiko eines SaaS fällt weg.
- **Später, nur wenn Nachfrage da ist:** betriebene Instanzen gegen Gebühr («wir hosten dein Portal») oder bezahlte
  Zusätze (z. B. Engine-Plugins mit Komfortfunktionen). Über SaaS mit mehreren Kunden erst entscheiden, wenn es mindestens
  10 aktive fremde Teams gibt.
- **Aufwand begrenzen:** Dominion hat Vorrang. Das Produkt wächst nur in Schritten, die auch Dominion nützen.

### 6. Name

- **«DevOS» ist stark belegt.** Gefunden wurden unter anderem ein «Unified Control Layer» für Entwickler im Early Access
  (devos.wpsuites.com), ein KI-Programmierwerkzeug `devos-ai` auf GitHub, eine Plattform für «Agent Memory» mit
  gemeinsamem Gedächtnis für KI-Agenten (devos-website.pages.dev, also genau unser Merkmal 3), eine GitHub-Organisation
  «devOS» sowie Einträge auf SourceForge und SaaSHub. Eine Markenprüfung (Swissreg/EUIPO/USPTO) ist noch nicht gemacht.
- **Empfehlung:** «DevOS» nur als Arbeitstitel verwenden und vor einer Veröffentlichung einen eigenen Namen suchen.
  Gute Namen sind kurz, sagen «Spiel + Team/Agenten» und haben eine freie .com/.dev-Domain und einen freien GitHub-Namen.
  Ich kann auf Wunsch 5 bis 10 Vorschläge machen und jeden prüfen (Marken, Domains, GitHub, Steam/itch).
- Der Untertitel «Agentic Developer Portal» ist beschreibend und kann bleiben.


---

## Teil B – Plan: allgemeine Teile ins Repo holen

### 7. Ausgangslage

- **Repo** `C:\Users\nstam\Documents\Entwicklerportal\server.py` (2650 Zeilen): schon allgemein, mit
  Einrichtungsassistent, Erscheinungsbild, Deutsch und Englisch, MCP und REST, Docker und Unraid. **Meldung aus dem Spiel mit
  Absturz-Signatur ist schon drin**, ebenso Bugs, Ideen, Story, Builds, Testplan, Aufgaben, Chat, Team, Assets-Katalog,
  Meilensteine.
- **Live-Portal** `C:\Users\nstam\Documents\Dominion\Portal\patches\up33\server.py` (4168 Zeilen) samt `app.js`,
  `style.css` und `index.html` im selben Ordner: hat seit der Abspaltung viele Bausteine dazubekommen, nur auf Deutsch und mit
  Dominion-Bezug. Die Bausteine liegen einzeln unter `C:\Users\nstam\Documents\Dominion\Portal\patches\<name>\patch.py`.
- **Grundsatz:** Wir holen **Baustein für Baustein ins Repo** und machen ihn dabei allgemein und zweisprachig.
  Das Repo nicht durch `up33` ersetzen, sonst gehen Einrichtungsassistent, Übersetzung und Einstellungen verloren.
  Das Live-Portal bleibt unverändert.

### 8. Bestandsaufnahme der Bausteine, die nur live vorhanden sind

**Gruppe 1 – fast unverändert übernehmen** (kaum Dominion-Bezug)

| Baustein (Quelle) | Was | Arbeit im Repo |
|---|---|---|
| `patches\umfragen\patch.py` | Umfragen (Tabellen polls, poll_options, poll_votes) | Übersetzen, Seitenrecht |
| `patches\testberichte\patch.py` | Testberichte als Notizart, Bildergalerie, Logs als .txt/.json | Übersetzen |
| `patches\spielmeldung\patch.py` | Aus dem Spiel auch eine **Idee** melden (`want: idea`); Spielzeit vs. offene Zeit | Klein, direkt übernehmen |
| `patches\checkliste\patch.py` | Checkliste vor dem Absenden einer Meldung | Übersetzen |
| `patches\assetversionen\patch.py` | Assets mit Fassungen | Übersetzen |

**Gruppe 2 – der Kern «agentic», allgemein machen** (hier entsteht der Produktwert)

| Baustein (Quelle) | Was | Allgemein machen heisst |
|---|---|---|
| `patches\kitest\`, `patches\ktlog\` + `C:\Users\nstam\Documents\Dominion\Tools\k9_kitest.py` | KI-Testspieler: Aufträge, Abholer, Ergebnis, Funde → Bug, Aktivitätslog | Umbenennen zu **«Agent-Aufträge»**: Die Felder Rassen/Karte/Gegner werden zu frei definierbaren Feldern (JSON) je Projekt. Der Abholer wird ein kleines Beispielskript, das jeder an seinen eigenen Agenten anschliesst. |
| `patches\memory\` + `C:\Users\nstam\Documents\Dominion\Tools\k9_memory_sync.py` | Gedächtnis-Abgleich mit Fassungen | Pfade und Dateimuster einstellbar (CLAUDE.md, AGENTS.md, .cursor/rules …); das Abgleich-Skript liegt im Repo unter `tools\`. |
| `patches\gesamtbild\` + `C:\Users\nstam\Documents\Dominion\Tools\k9_gesamtbild.py` | KI-Lagebild, Doppel finden, Auto-Merge | Das Team bringt den eigenen KI-Schlüssel mit oder nutzt einen lokalen Agenten. Die Prompts sind nicht mehr auf Dominion zugeschnitten. |
| `patches\kiverbrauch\`, `patches\kontingentrest\` + Tabellen ledger, timers | Zeit- und KI-Verbrauch, Kontingente | Anbieter allgemein (Claude, Codex, OpenAI, Gemini); Import-Format dokumentieren. |
| `patches\testrechner\` (Tabelle testrig_runs) + `C:\Users\nstam\Documents\Dominion\Tools\k9_testrechner.py` | Was läuft gerade auf dem Testrechner | Als **«Runner»** verallgemeinern: jeder Rechner, auf dem Agenten oder Builds laufen, meldet seinen Status. |
| `patches\audits\` (Tabellen audits, code_snapshots) | Code-Seite mit Audits | Prüfen, ob es sich ohne Dominion-Repo lohnt; sonst später. |
| `C:\Users\nstam\Documents\Dominion\Tools\dominion_portal.py` | Befehlszeilen-Werkzeug für Agenten | Als `tools\portal_cli.py` ins Repo, mit Adresse und Schlüssel aus Umgebungsvariablen und ohne Dominion-Befehle. |

**Gruppe 3 – bleibt Dominion** (nicht ins Produkt)

- `patches\katalog\` (11 Testbereiche von Dominion), `patches\agent\` (Partikel-Figur), `patches\redesign\` (Dominion-Look;
  einzelne Ideen später übernehmen), `patches\spieluhr\` (abgestimmt auf K9Report.cpp), der Storybauer (Tabellen sb_*,
  Brücke über SSH, eher Sonderfall). Kann später als optionales Modul kommen.

**Gruppe 4 – neu fürs Produkt** (gibt es noch nirgends)

- **Engine-Anbindung «Bug melden aus dem Spiel»** als kleine Beispiele: Unreal (C++, aus K9Report.cpp abgeleitet, ohne
  Dominion-Teile), Unity (C#), Godot (GDScript). Das ist der wichtigste Einstieg für fremde Teams.
- **Demo-Daten:** ein erfundenes Beispielspiel mit Bugs, Ideen, einem Agenten-Auftrag und einem Testbericht, per Knopf im
  Einrichtungsassistenten ladbar.
- **Updates und Sicherheit:** Versionsnummer, Datenbank-Migrationen beim Start (gibt es teilweise schon),
  Sicherheitsprüfung vor der ersten öffentlichen Ankündigung, kurze Anleitung zum Aktualisieren.

### 9. Reihenfolge

Ersetzt durch Abschnitt 12, weil Noahs Ideen (Teil C) die Reihenfolge ändern.

### 10. Offene Entscheide

Ersetzt durch Abschnitt 13.


---

## Teil C – Noahs Ideen vom 17.12.2026, eingeordnet

Jede Idee mit Einschätzung: **Kern** (macht das Produkt aus), **Wichtig** oder **Später**.

### 11.1 Seite «Agenten» in den Einstellungen – Kern

KI-Agenten verbinden: Claude Code, Claude API, Codex CLI, OpenAI API, Gemini, weitere.

- **CLI-Agenten** (Claude Code, Codex, Gemini CLI): Das Portal erzeugt pro Agent einen API-Schlüssel und zeigt den
  **fertigen Befehl zum Einfügen**, der den MCP-Zugang einrichtet (z. B. `claude mcp add …`). Ein Klick «Kopieren», fertig.
- **API-Anbieter** (Claude API, OpenAI API, Gemini API): Schlüssel wird im Portal hinterlegt, damit das Portal selbst
  Aufgaben erledigen kann (Lagebild, Doppel finden, Zusammenfassungen). Schlüssel verschlüsselt speichern, nie anzeigen.
- **Selbst betriebene KI** (Ollama, LM Studio, jede «OpenAI-kompatible» Adresse): gleich wie ein API-Anbieter, nur mit
  eigener Adresse statt Schlüssel. Siehe 11.10.
- Pro Agent: Status (zuletzt gesehen), Verbrauch, Rechte (welche Seiten er lesen/schreiben darf).

### 11.2 Rollen und «Chef»-Generator – Kern

- Jeder Agent bekommt eine **Rolle**: Chef (plant, verteilt, entscheidet), Programmierer, Tester, Prüfer (Review),
  Story/Text, Grafik, Buchhalter (Verbrauch).
- **Genau ein Chef.** Der Chef holt Aufträge ab, verteilt an andere Agenten und meldet dem Projektleiter.
- **Generator:** Auswahl aus Vorlagen (Rolle, Engine, Sprache, Arbeitsweise, «was nie tun») plus eigene Zeilen. Daraus
  entstehen die Anweisungen pro Agent (siehe 11.4).
- Vorlagen aus dem eigenen Wissen: Die Regeln, die sich bei Dominion bewährt haben (Übergaben, Nachweis vor «fertig»,
  Projektleiter ohne Programmierkenntnisse, Deutsch CH usw.), werden als **wählbare Bausteine** angeboten, nicht als feste Vorgabe.

### 11.3 Melden direkt aus dem Projekt – Kern

Seite «Anbindung» mit drei Wegen, je Engine (Unreal, Unity, Godot, eigenes Programm/Web):
1. **Fertiger Prompt:** «Baue in mein Projekt ein: F8 öffnet ein Fenster Bug/Idee, Bildschirmfoto, Protokoll, sende an
   <Adresse> mit Schlüssel <…>.» Einfügen in Claude Code oder Codex, der Agent baut es ein. Adresse und Schlüssel sind
   schon eingesetzt.
2. **Beispielcode zum Kopieren** (Unreal C++, Unity C#, Godot GDScript).
3. **Beschreibung der Schnittstelle** (für Leute, die es selbst bauen).
Dazu ein Knopf «Testmeldung senden», der zeigt, ob die Verbindung funktioniert.

### 11.4 Anweisungsdateien (CLAUDE.md, AGENTS.md …) – Kern

- Das Portal **erzeugt** die Dateien aus dem Generator (11.2): `CLAUDE.md` für Claude, `AGENTS.md` für Codex und andere,
  `GEMINI.md`, `.cursor/rules`.
- Sie sind im Portal **bearbeitbar**, mit Fassungen, und werden mit dem Projektordner **abgeglichen** (das ist der
  Gedächtnis-Abgleich aus Gruppe 2, ausgebaut).
- Gemeinsamer Teil einmal schreiben, die Dateien je KI werden daraus erzeugt, damit nichts doppelt gepflegt wird.

### 11.5 Neues Projekt in wenigen Minuten – Kern

Heute ist Dominion über Monate gewachsen. Für andere braucht es einen **Assistenten «Neues Projekt»**:
Name und Logo → Engine → Team einladen → Agenten verbinden (11.1) → Rollen und Chef (11.2) → Anweisungsdateien erzeugen
(11.4) → Melden aus dem Spiel einbauen (11.3) → Leistungsheft-Vorlage wählen (11.8). Am Ende eine Prüfliste, was
funktioniert und was noch fehlt.

### 11.6 Mehrere Projekte mit Auswahl oben rechts – Wichtig

- Oben rechts eine **Projektauswahl**; jedes Projekt hat eigene Bugs, Ideen, Builds, Agenten-Anweisungen.
- Umsetzung (Vorschlag): **eine SQLite-Datei pro Projekt**, Konten und Team gemeinsam. Das ist einfach, Projekte sind
  sauber getrennt, Sicherung und Löschen pro Projekt sind trivial, und der bestehende Code muss kaum umgebaut werden.
- Das ist keine Mandantentrennung zwischen fremden Kunden, sondern mehrere Projekte desselben Teams.

### 11.7 Wiki, das sich selbst aktualisiert, auf zerokool.ch – Wichtig

- Die Anleitungen liegen als `.md` im Repo unter `docs\`. Bei jeder neuen Fassung wird daraus automatisch eine Webseite
  erzeugt und auf zerokool.ch veröffentlicht (z. B. zerokool.ch/devos/wiki).
- Im Portal selbst verweist ein «?» auf jeder Seite auf den passenden Wiki-Artikel.
- Neue Funktion = neuer Artikel ist Teil der Arbeit: Ein Baustein gilt erst als fertig, wenn sein Wiki-Artikel steht.
- Veröffentlichen auf zerokool.ch nur mit Noahs Freigabe.

### 11.8 «Ultimatives Leistungsheft für Games» einbinden – Wichtig

- Als **Vorlage** im Assistenten «Neues Projekt»: Ein Spiel startet mit diesem Leistungsheft als Gerüst.
- Automatisch aktualisieren: Die Vorlage wird aus einer Quelle gelesen (Datei im Repo oder Adresse). Bei neuen Einträgen
  zeigt das Portal «Vorlage hat neue Abschnitte – übernehmen?», statt still zu überschreiben, weil jedes Projekt sein
  Heft verändert.
- Offen: wo die Sitzung «Ultimatives Leistungsheft» ihr Ergebnis ablegt (Pfad nötig).

### 11.9 Name und Logo – Wichtig, vor jeder Veröffentlichung

- «Dominion» verschwindet aus dem Produkt vollständig (Texte, Logo, Beispiele).
- «DevOS» ist belegt (Abschnitt 6), auch für ein Produkt mit KI-Agenten-Gedächtnis. Verwechslung und Ärger sind wahrscheinlich.
- Vorschlag: zuerst 5 bis 10 Namensvorschläge prüfen (Marken CH/EU/US, Domains, GitHub, Steam/itch), Noah wählt, danach Logo.
  «Agentic Development» als Untertitel kann bleiben.
- **Geprüft am 17.12.2026: «ADOS» (Agentic Development OS) ist ebenfalls belegt.** Es gibt bereits «Agentic Delivery OS
  (ADOS)», ein Plugin für Claude Code, das genau KI-gestützte Entwicklung vom Ticket bis zur Veröffentlichung abdeckt
  (remoteopenclaw.com). Dazu gibt es das Python-Paket `ados` (AutoDevOS CLI, ein KI-Programmierwerkzeug), und «ADOS» ist
  weltweit als Name eines bekannten Autismus-Diagnosetests geläufig. Auch «Agent OS» und «Agentic OS» sind schon
  mehrfach vergeben. **Empfehlung:** einen Namen mit Spielbezug suchen, das unterscheidet uns klar von den vielen
  «…OS»-Werkzeugen für allgemeine Softwareentwicklung.

#### 6.1 Namensprüfung vom 17.12.2026

Geprüft wurden rund 30 Namen. Für jeden Namen wurde geprüft, ob die Adressen mit .com, .dev, .gg, .io und .app im
Namensdienst eingetragen sind («belegt» heisst registriert, oft nur von Domainhändlern geparkt), ob der GitHub-Name frei
ist und ob es per Websuche ein Produkt mit diesem Namen gibt. **Eine Markenprüfung in den Registern (Swissreg, EUIPO,
USPTO) ist noch nicht gemacht.** Sie kommt für die zwei Favoriten, bevor etwas veröffentlicht wird.

Alle kurzen englischen .com-Adressen sind registriert. Das ist normal; .dev oder .gg reicht für ein Entwicklerwerkzeug.

| Rang | Name | Bedeutung | .com | .dev | .gg | .io | .app | GitHub | Gleichnamiges Produkt | Einschätzung |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Gildwerk** | Gilde + Werk: ein Team aus Menschen und Agenten, das gemeinsam ein Spiel baut | belegt | frei | frei | frei | frei | frei | keines gefunden | Unverwechselbar, mit Schweizer Klang. Für Englischsprachige etwas ungewohnt («guild work» klingt aber durch). |
| 2 | **Forgeroom** | Schmiede-Raum, in dem das Spiel entsteht | belegt | frei | frei | frei | frei | frei | keines gefunden | Englisch sofort verständlich; «Forge» ist bei Entwicklerwerkzeugen allerdings häufig. |
| 3 | **Questdesk** | Aufträge (Quests) am Arbeitsplatz verteilen | belegt | frei | frei | frei | belegt | frei | keines gefunden (ähnlich: Questmate, ein Checklisten-Produkt) | Passt gut zum Auftragsbrett und zum Spielbezug. |
| 4 | Lootdesk | Ausbeute (Bugs, Ideen) sammeln | belegt | frei | frei | frei | belegt | frei | keines, aber viele «Loot»-Werkzeuge für Rollenspiele | Möglich, eher verspielt. |
| – | Lobbydesk | Lobby | belegt | frei | frei | frei | belegt | frei | Viele «Lobby»-Produkte für Besucherempfang | Verwechslungsgefahr. Verworfen. |
| – | Coopforge | Koop-Schmiede | belegt | frei | frei | frei | frei | frei | «CoForge», ein gemeinsames Spieleprojekt auf itch.io | Zu nah. Verworfen. |
| – | Squadforge, Crewforge, Partyforge, Playbench, Questory, Questhub, Agentguild, Crewbench, Gamecrew, Playcrew, Questboard, Raidroom, Buildparty, Questcrew, Devloot, Agentarium, Bugbard, Crewlo, Dungeondesk | | | | | | | | | GitHub-Name vergeben oder mehrere Endungen belegt. Verworfen. |

**Entscheid Noah 17.12.2026: «Gildwerk – Agentic Game Development».** Das ersetzt den Arbeitstitel «DevOS».

#### 6.2 Markenprüfung «Gildwerk» (17.12.2026)

Abgefragt in der WIPO Global Brand Database (branddb.wipo.int). Sie enthält rund 78 Millionen Einträge aus 90 Ämtern,
darunter die Schweiz (IGE/Swissreg), die EU (EUIPO), Deutschland (DPMA) und die USA (USPTO).

- **Genau «Gildwerk»:** kein Eintrag.
- **Ähnliche Schreibweise (unscharfe Suche, 182 Treffer):** die nächsten Treffer sind alle **abgelaufen** oder betreffen
  ganz andere Branchen:
  - «Gildwork» (EU, Klassen 35/38/42, jc communication gmbh): **abgelaufen am 23.12.2020**. Das ist der nächste
    Treffer und betraf Software/IT (Klasse 42). Da er abgelaufen ist, steht er nicht im Weg.
  - «Geldwerk1» (DE, Finanzen): abgelaufen 2025. «Bildwerk» (DE, Klasse 42): abgelaufen 2014.
  - Aktive, aber andere Wörter und Branchen: «Wildwerk Tools» (Waffen/Spielzeug/Dienstleistungen), «Bildwerk89»,
    «Waldwerk», «Feldwerk», «Galawerk», «Kindwerk». Für Software keine Verwechslungsgefahr erkennbar.
- **Einschätzung:** Kein aktiver Eintrag steht «Gildwerk» für Software und Spiele (Klassen 9, 41, 42) im Weg.
  Das ist eine Recherche, keine Rechtsberatung. Wer die Marke selbst eintragen will (z. B. beim IGE, Klassen 9 und 42),
  sollte vorher eine Fachperson fragen.

**Nächste Schritte zum Namen (jeweils nur mit Noahs Auftrag):**
1. Adressen sichern: gildwerk.dev und gildwerk.gg (beide frei laut Namensdienst am 17.12.2026).
2. GitHub-Organisation «gildwerk» anlegen (frei) und das Repo dorthin umziehen oder umbenennen.
3. Logo entwerfen, alle «Dominion»- und «DevOS»-Texte im Produkt ersetzen.
4. Optional: Marke beim IGE anmelden.
Nächster Schritt: Noah wählt zwei Favoriten, danach folgt die Markenprüfung in den Registern. Erst dann werden Adresse,
GitHub-Name und Logo festgelegt (registrieren nur mit Noahs Auftrag).

### 11.10 Selbst betriebene KI und die Frage «Chef-CLI oder CLI im Portal?» – Kern, Grundsatzentscheid

**Empfehlung: Gearbeitet wird im CLI, das als Chef gewählt ist. Das Portal ist die Zentrale, nicht das Werkzeug.**

- Claude Code, Codex und Co. werden von grossen Firmen jede Woche verbessert. Ein nachgebautes CLI im Portal wäre immer
  hinterher und viel Arbeit.
- Ein CLI, das im Browser auf dem Server läuft, darf Befehle ausführen. Das ist ein grosses Sicherheitsrisiko,
  besonders auf einem öffentlich erreichbaren Server.
- **Was das Portal stattdessen gut kann:**
  - **Auftragsbrett:** Der Projektleiter schreibt im Portal einen Auftrag («Bug 72 beheben»), wählt den Agenten.
  - **Runner auf dem eigenen Rechner:** Ein kleines Programm auf dem Rechner (wie heute der Abholer der KI-Testspieler)
    holt den Auftrag ab und startet dort eine Sitzung im gewählten CLI. Ergebnis und Bericht gehen ans Portal zurück.
  - **Sitzungen sichtbar machen:** Das Portal zeigt laufende und fertige Sitzungen mit ihrem Bericht (lesen, nicht
    steuern). Rückfragen eines Agenten erscheinen als Aufgabe beim Projektleiter.
- **Selbst betriebene KI** (Ollama usw.) wird im Portal wie ein API-Anbieter eingetragen und vom Runner oder vom
  Chef-CLI genutzt, z. B. für günstige Arbeiten (Doppel finden, Zusammenfassen, Testspieler ohne Kosten).
- So fühlt es sich an, als ob man «im Portal arbeitet», die eigentliche Arbeit läuft aber sicher auf dem eigenen Rechner.

**Entscheid Noah 17.12.2026: Chef-CLI passt.**

**Warum nicht nur über die Webseite?** Eine Webseite darf aus Sicherheitsgründen keine Programme auf dem Rechner starten.
Das verhindert der Browser bewusst. Irgendetwas auf dem Rechner muss also beim Portal nachfragen. Darum zwei Stufen:
- **Stufe 1 (zuerst, ohne Runner):** Das Chef-CLI fragt selbst beim Portal nach, über MCP. Zu Beginn jeder Sitzung
  holt es offene Aufträge ab («Was liegt für mich an?»), arbeitet sie ab und meldet zurück. Es muss nichts zusätzlich
  installiert werden. Nachteil: Es passiert nur, solange eine Sitzung offen ist.
- **Stufe 2 (später, freiwillig):** Der Runner, ein kleines Hintergrundprogramm, das alle paar Minuten nachfragt und bei
  Bedarf selbst eine CLI-Sitzung startet. Das braucht nur, wer Aufträge erledigen lassen will, während er nicht am Rechner sitzt
  (z. B. KI-Testspieler über Nacht). Bei Dominion gibt es das im Kleinen schon (Abholer der KI-Testspieler).

### 11.11 Abgleich mit der Sitzung «Entwicklerportal» – Kern, Grundsatzentscheid

Heute gibt es zwei Fassungen: das Live-Portal von Dominion (Sitzung «Entwicklerportal») und dieses Repo. Wenn beide
weiterwachsen, laufen sie auseinander, und jede Änderung muss doppelt gemacht werden.

**Empfehlung: früh zusammenführen, nicht erst am Schluss.**
- **Ziel:** Es gibt nur noch **einen** Code, dieses Repo. Dominion ist eine Installation davon, mit einem
  **Dominion-Zusatz** (Gruppe 3: Katalog, Storybauer, Design, Spieluhr) als eigenes Modul.
- **Übergangszeit bis dahin:** eine Abgleichliste `docs\ABGLEICH.md` mit allen Bausteinen aus
  `C:\Users\nstam\Documents\Dominion\Portal\patches\`: übernommen / offen / bleibt Dominion. Jeder neue Baustein der
  Sitzung «Entwicklerportal» kommt auf die Liste und wird hier übernommen. Umgekehrt meldet diese Sitzung neue
  Produkt-Bausteine dorthin, damit das Live-Portal sie bekommen kann.
- Ab dem Zusammenführen arbeiten beide Sitzungen am selben Repo; Dominion wird aus dem Repo aktualisiert.

**Entscheid Noah 17.12.2026:** Umgestiegen wird, sobald die Schritte hier geklärt und die Punkte umgesetzt sind
(Schritt 8 in Abschnitt 12). Bis dahin gilt die Abgleichliste.

### 12. Reihenfolge (neu)

| Schritt | Inhalt | Stand (17.12.2026) |
|---|---|---|
| 0 | Namensprüfung (11.9) und Abgleichliste (11.11) | **erledigt**: Name Gildwerk, `docs/ABGLEICH.md` |
| 1 | Gruppe 1 übernehmen | **erledigt**: Umfragen, Testberichte, Idee aus dem Spiel, Asset-Fassungen; Checkliste später als einstellbare Liste |
| 2 | Mehrere Projekte (11.6) | **erledigt**: eigene Datenbank je Projekt, Auswahl oben rechts, Schlüssel an Projekte gebunden |
| 3 | Seite «Agenten» mit Rollen und Chef-Generator (11.1, 11.2) | **erledigt**: sechs Rollen, Werkzeug je Agent (auch Ollama) |
| 4 | Anweisungsdateien + Gedächtnis (11.4) | **erledigt**: CLAUDE.md und AGENTS.md, Grundsätze, Projektwissen über `agents/memory` |
| 5 | Seite «Anbindung» mit Prompt und Beispielcode (11.3) | **erledigt**: Unreal, Unity, Godot in `integrations/`, Spielschlüssel nur zum Melden. Nicht in einer Engine kompiliert. |
| 6 | Auftragsbrett + Runner (11.10) | **erledigt**: Auftragsbrett, Chef-CLI `tools/gildwerk.py` mit Runner. KI-Testspieler baut darauf auf (offen). |
| 7 | Assistent «Neues Projekt» (11.5) | **erledigt**: vier Schritte. Leistungsheft-Vorlage (11.8) fehlt, bis das Ergebnis der Leistungsheft-Sitzung vorliegt. |
| 8 | Dominion auf das Repo umstellen (11.11) | **vorbereitet**: `docs/UMSTIEG-DOMINION.md`. Ausführen nur auf Noahs Auftrag. |
| 9 | Wiki, Lagebild, Sicherheitsprüfung, Logo | **teilweise**: Lagebild, Wiki-Generator `tools/wiki_build.py` (ohne Hochladen), Sicherheitsprüfung mit Korrekturen, Logo-Entwurf. Offen: KI-Verbrauch, Demo, Video, Veröffentlichung auf zerokool.ch. |

Jeder Schritt wird lokal getestet. Commit, Push und Veröffentlichung nur auf ausdrücklichen Auftrag.

### 13. Offene Entscheide für Noah

1. ~~Grundsatz 11.10~~ entschieden: Chef-CLI. Zuerst Stufe 1 ohne Runner, Runner später.
2. ~~Grundsatz 11.11~~ entschieden: Umstieg auf einen Code nach Schritt 7. Vorbereitet; wann umgestellt wird, entscheidet Noah.
3. ~~Name~~ entschieden: «Gildwerk – Agentic Game Development». Offen: Adressen und GitHub-Organisation sichern (6.2)?
4. Englisch als Hauptsprache des Produkts, Deutsch als zweite Sprache?
5. Wo liegt das Ergebnis der Sitzung «Ultimatives Leistungsheft für Games»?


---

Quellen für die Abschnitte 4 und 6 (Webrecherche vom 17.12.2026): codecks.io, hacknplan.com, glama.ai (hacknplan-mcp),
gitscrum.com, devos.wpsuites.com, github.com/3289David/dev_os, devos-website.pages.dev, github.com/devOS,
sourceforge.net/projects/devos, saashub.com/devos.
