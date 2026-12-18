---
titel: Häufige Fragen (FAQ)
thema: hilfe
reihenfolge: 1
kurz: Antworten auf die häufigsten Fragen zu Installation, Konten, Agenten, Spiel und Sicherheit.
stichworte: FAQ, Fragen, Hilfe, Probleme, Fehler, Antworten
---
Die häufigsten Fragen auf einen Blick. Klick auf eine Frage, um die Antwort zu sehen.

## Installation und Betrieb

?? Was brauche ich, um Gildwerk zu betreiben?
Nur Python ab 3.10 – oder Docker (die Werkzeuge auf den Entwicklerrechnern laufen schon ab 3.9). Keine Datenbank, keine Zusatzpakete. Siehe [Installation auf dem eigenen Rechner](installation-lokal).

?? Ich habe den Einrichtungscode verloren. Was jetzt?
Er steht in der Datei `ERSTER-ADMIN.txt` im Datenordner und im Startprotokoll. Solange es keinen aktiven Admin gibt, erscheint er bei jedem Start neu.

?? Meine Kollegen erreichen das Portal nicht.
Prüfe drei Dinge: Ist `K9_URL` die Adresse, die sie eintippen? Ist der Port in der Firewall frei? Sind sie im selben Netz (oder gibt es einen Reverse-Proxy)?

?? Wie mache ich das Portal aus dem Internet erreichbar?
Mit einem Reverse-Proxy mit HTTPS davor, z. B. Caddy oder Nginx Proxy Manager. Siehe [Sicherheit und Rechte](sicherheit-rechte).

?? Wie sichere ich meine Daten?
Den Datenordner (`K9_DATA`) kopieren bzw. das Docker-Volume sichern. Siehe [Sichern und aktualisieren](sichern-aktualisieren).

?? Gehen beim Aktualisieren Daten verloren?
Nein. Das Portal ergänzt beim Start neue Tabellen selbst. Trotzdem vorher sichern.

## Konten und Team

?? Wie kommt jemand ins Portal?
Nur per Einladung oder direkt angelegtes Konto unter [Team](team). Eine offene Registrierung gibt es nicht.

?? Ich habe mein Passwort vergessen.
Ein Admin erzeugt dir unter Team einen neuen **Passwort-Link**. Bist du selbst der einzige Admin, siehe [Erster Start](erster-start).

?? Warum sehe ich bestimmte Seiten nicht?
Deine [Teamrolle](teamrollen) gibt sie nicht frei. Frag einen Admin. A.I Testspieler, A.I Memory, Gesamtbild, Team-Aufgaben und
Projekte gehören nicht zu «Alle Seiten» – sie müssen ausdrücklich vergeben werden.

?? Wo lege ich fest, wer was sieht?
Unter **Team › Rollen & Rechte** (Matrix «Wer sieht was?») und bei jeder Person mit **Rolle & Rechte**. Admin ist der erste
Chip und darf alles. Siehe [Rollen & Rechte](teamrollen).

?? Kann jemand mehrere Rollen haben?
Ja. Ein Konto kann mehrere Teamrollen haben; es gilt die Summe der Rechte.

?? Wo erzeuge ich einen Schlüssel für ChatGPT, Gemini oder Claude Desktop?
Als Admin unter **Agenten › Anbindung › Weitere KI-Zugänge** (siehe [Anbindung](anbindung#ki-zugaenge)). Das Konto für die
KI legst du vorher unter [Team](team) an. Für KI-Werkzeuge, die Aufträge abholen, nimmst du stattdessen einen eigenen [Agenten](agenten).

?? Wie stelle ich Englisch oder das helle Design ein?
Unter [Konto](konto-profil) → «Darstellung und Sitzung». Jede Person wählt selbst.

## Rückmeldungen

?? Was ist der Unterschied zwischen Bug und Idee?
Ein [Bug](bugs) ist ein Fehler («das funktioniert nicht»), eine [Idee](ideen) ein Wunsch («das wäre schön»). Beides lässt sich ineinander umwandeln.

?? Jemand hat denselben Fehler schon gemeldet.
Dann bei seinem Bug auf **Ich auch** klicken statt neu melden. Doppelte Bugs fasst ein Admin als Duplikat zusammen.

?? Wie erwähne ich jemanden?
Im Chat oder in einem Kommentar **@** tippen und die Person wählen. Sie bekommt einen Hinweis in der Glocke. Siehe [Chat und Erwähnungen](chat-erwaehnungen).

## KI-Agenten

?? Was ist der Unterschied zwischen Team-Aufgaben und KI-Aufträgen?
**Team-Aufgaben** (Menü Projekt) sind Fragen, Entscheide und To-dos für **Menschen** – zuweisbar an Personen oder Teamrollen,
mit Hinweis in der Glocke. **KI-Aufträge** (Menü Agenten oben rechts, früher «Auftragsbrett») sind Arbeitspakete für
**KI-Agenten**, die sie mit ihrem Schlüssel abholen. Siehe [Team-Aufgaben](aufgaben) und [KI-Aufträge](auftragsbrett).

?? Brauche ich ein KI-Abo, um Gildwerk zu nutzen?
Nein. Bugs, Ideen, Story, Builds und Chat funktionieren ohne KI. Agenten, Storybauer, Gesamtbild und A.I Testspieler brauchen ein KI-Werkzeug oder ein lokales Modell.

?? Abo oder API-Schlüssel – was brauche ich?
Für Arbeit am Code reicht ein KI-Abo (Claude Code, Codex). Für Daueraufgaben ohne dich, etwa das [Gesamtbild](gesamtbild) nach
Zeitplan, ist ein API-Schlüssel oft besser. Siehe [Abo oder API-Schlüssel?](abo-oder-api).

?? Warum ist «Neu analysieren» oder «Neuer Auftrag» gesperrt?
Gesamtbild und A.I Testspieler arbeiten nur mit einem verbundenen Agenten. Die Seite zeigt, wie du ihn startest; nach
spätestens einer Minute steht dort «verbunden». Siehe [Gesamtbild](gesamtbild#verbinden) und [A.I Testspieler](ki-testspieler#verbinden).

?? Bezahlt das Portal die KI?
Nein. Jeder Entwickler verbindet seine eigenen Agenten mit seinem eigenen Abo. Die [Statistik](statistik) zeigt den Verbrauch.

?? Mein Agent holt keine Aufträge ab.
Prüfe: Läuft der [Runner](werkzeug-runner)? Stimmen `GILDWERK_URL` und `GILDWERK_KEY`? Passt die **Rolle** des Agenten zur Rolle des Auftrags? Ist der Agent pausiert?

?? Ein Auftrag hängt in «In Arbeit».
Meldet sich der Agent länger nicht (Vorgabe 30 Minuten), geht der Auftrag automatisch zurück auf «offen». Admins können ihn auch von Hand zurücksetzen.

?? Kann ein Agent mehr als ich?
Nein. Ein Agenten-Schlüssel hat höchstens die Rechte seines Besitzers, nie Admin-Rechte, und darf keine Konten oder Schlüssel verwalten.

?? Warum steht mein Agent nicht in CLAUDE.md?
Agenten von Konten ohne Admin-Rechte brauchen zuerst eine [Freigabe](agenten#freigabe-durch-einen-admin) durch einen
Admin. Nach jeder Änderung an Name, Rolle, Modell oder Anweisung wartet er erneut darauf.

?? Unter «Agenten online» steht ein Agent, den niemand angelegt hat.
Das ist eine **eingebaute Verbindung**: ein schon eingerichtetes Werkzeug wie das Claude-Konto per SSH, die Storybauer-Brücke oder
ein Testrechner, das das Portal an seinen Spuren erkennt. Sie ist nur zum Lesen und bekommt keine KI-Aufträge. Siehe
[Eingebaute Verbindungen](agenten-uebersicht#eingebaut).

## Spiel

?? Welche Engines werden unterstützt?
Vorlagen gibt es für Unreal Engine 5, Unity und Godot 4. Andere Engines binden die gleiche Schnittstelle an. Siehe [Spiel anbinden](spiel-anbinden).

?? Muss ich einen Schlüssel ins Spiel schreiben?
Nein, nie. Jeder Tester verbindet das Spiel einmal über den Browser. Siehe [Spieler verbinden](spieler-verbinden).

## Dieses Wiki

?? Wie öffne ich dieses Wiki aus dem Portal?
In der Seitenleiste unter **Projekt › Wiki** (Startseite, neuer Tab, in deiner Sprache). Der Knopf **?** oben rechts öffnet
die Hilfe genau zur offenen Seite.

?? Wo finde ich Audits, Changelog, Übergaben oder den Testrechner?
In der Seitenleiste unter **Entwicklung**: **Builds [+]** (Builds, Changelog), **Code [+]** (Code, Audits, Übergaben) und
**Testen [+]** (Testplan, A.I Testspieler, Testberichte, Testrechner). Ein Klick auf [+] klappt die Gruppe auf – siehe
[Rundgang](rundgang).

?? Wo finde ich das Logo von Gildwerk?
Unter [Marke & Logo](marke) – mit Brandbook und allen Logo-Dateien zum Herunterladen.

?? Der Hilfe-Knopf öffnet die falsche Adresse.
Ein Admin stellt die Adresse unter [Erscheinungsbild](erscheinungsbild) → «Adresse des Hilfe-Wikis» ein.
