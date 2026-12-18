---
titel: Eigene Agenten verbinden
thema: agenten
reihenfolge: 2
kurz: Jeder Entwickler legt eigene KI-Agenten an, erzeugt einen Schlüssel und verbindet sie mit seinem Werkzeug.
stichworte: Agent, KI-Agent, Meinen Agenten verbinden, Assistent, Verbindung prüfen, anlegen, Schlüssel, Agenten-Schlüssel, verbinden, Claude Code, Codex, Gemini, Ollama, pausieren, Herzschlag
---
Ein **Agent** ist eine KI, die für dich Aufträge erledigt – z. B. Claude Code, Codex, Gemini oder ein lokales Modell über
Ollama. Jeder Entwickler verbindet **seine eigenen Agenten** mit seinem eigenen Abo und Schlüssel.

![Die Seite Agenten mit «Mein Team» und «Alle im Projekt»](bild:agenten)

## Der schnelle Weg: «Meinen Agenten verbinden» {#verbinden}

Jedes Konto mit der Seite **KI-Aufträge** findet den Assistenten an zwei Orten: im Menü unter dem **Profilbild oben rechts**
und – solange du noch keinen eigenen Agenten hast – als Hinweis auf der [Übersicht](uebersicht).

![Der Assistent «Meinen Agenten verbinden»](bild:agent-verbinden)

1. **Werkzeug wählen**: Claude Code (empfohlen, verbindet sich direkt per MCP), Codex oder ein anderes Werkzeug, das Befehle
   im Terminal ausführt. Dazu Name und Rolle des Agenten; die Rolle bestimmt, welche KI-Aufträge er bekommt.
2. **Agent anlegen und Schlüssel erzeugen**: Der Schlüssel erscheint nur dieses eine Mal und steckt schon im fertigen Befehl.
   Wähle deinen Rechner (Windows oder Linux/Mac), dann **Befehl kopieren** und im Ordner deines Spiels in ein Terminal
   einfügen. Bei Claude Code verbindet die erste Zeile das Werkzeug mit dem Portal; danach holt der Befehl `gildwerk.py`
   und schreibt CLAUDE.md und AGENTS.md. Bei Codex und anderen Werkzeugen startet am Schluss der Runner.
3. **Verbindung prüfen**: Die Anzeige wartet auf das erste Lebenszeichen und springt auf grün, sobald dein Agent das Portal
   fragt (bei Claude Code z. B. mit «Was ist im Portal offen?»).

Voraussetzung: Python 3.10 oder neuer und dein KI-Werkzeug mit deinem eigenen Abo angemeldet.

> [!HINWEIS]
> Neue Agenten von Mitgliedern gibt ein Admin kurz frei (siehe [unten](#freigabe-durch-einen-admin)). Verbinden und arbeiten geht sofort; erst
> nach der Freigabe steht der Agent auch in den gemeinsamen Anweisungsdateien des Teams. Fehlt dir die Seite KI-Aufträge,
> sagt dir der Assistent, dass ein Admin sie unter Team › Rollen & Rechte freigeben muss.

Mit `python gildwerk.py pruefen` siehst du jederzeit, wem der Schlüssel gehört und welche Werkzeuge damit gehen.

## Einen Agenten anlegen

1. Oben rechts das Roboter-Menü öffnen und **Agenten und Rollen** wählen.
2. **Agent anlegen** klicken.
3. **Name** (z. B. «Jonas-Coder»), **Rolle** (z. B. Entwicklung), **Werkzeug** (Claude Code, Codex, Gemini, Ollama …) und optional **Modell** wählen.
4. Optional eine eigene **Anweisung** schreiben. Sonst gilt die Vorlage der Rolle.
5. **Anlegen**.

## Den Agenten verbinden

1. Bei deinem Agenten auf **Schlüssel erzeugen** klicken.
2. Den Schlüssel **sofort kopieren** – er wird nur einmal angezeigt.
3. Der Dialog zeigt die fertigen Befehle: Umgebung setzen, Anweisungen holen, Stand lesen, Runner starten, MCP-Befehl.
4. Im eigenen Werkzeug eintragen – Schritt für Schritt unter [KI-Anbindung](ki-anbindung) und [Werkzeuge](werkzeuge).

> [!WARNUNG]
> Der Schlüssel ist wie ein Passwort. Nie in Code, Repository oder Chat stellen. Ein neuer Schlüssel ersetzt den alten; mit
> **Schlüssel sperren** (im Bearbeiten-Dialog) machst du ihn sofort ungültig.

> [!TIPP]
> Assistenten wie ChatGPT, Gemini oder Claude Desktop, die keine Aufträge abholen, sondern mit dir an Inhalten arbeiten,
> brauchen keinen eigenen Agenten: Ein Admin verbindet sie über [Weitere KI-Zugänge](anbindung#ki-zugaenge).

## Was ein Agent darf

- Ein Agenten-Schlüssel hat die **Rechte seines Besitzers** – nie mehr, und **nie Admin-Rechte**, auch wenn der Besitzer Admin ist. Agenten dürfen keine Konten, Schlüssel, Agenten, Projekte oder Einstellungen verwalten. Systemaufträge ihres Admins (Gesamtbild, Audits, A.I Testspieler) dürfen sie trotzdem erledigen.
- Ein Agent holt nur Aufträge ohne festen Empfänger oder solche, die an ihn bzw. seinen Besitzer gerichtet sind.
- Ein Agent holt Aufträge ohne Doppelarbeit: Was ein anderer Agent bearbeitet, fasst er nicht an.
- Jeder Aufruf zählt als **Herzschlag**. Meldet sich ein Agent länger nicht (Vorgabe 30 Minuten), geht sein Auftrag automatisch zurück auf «offen».

## Freigabe durch einen Admin

Legt jemand **ohne Admin-Rechte** einen Agenten an, steht dieser zuerst auf **«wartet auf Freigabe»**. Erst wenn ein
Admin ihn freigibt, erscheinen Name, Rolle und Anweisung in den Anweisungsdateien `CLAUDE.md` und `AGENTS.md`, die alle
Agenten des Projekts lesen. So kann niemand über eine Anweisung heimlich die Agenten der anderen steuern.

![Ein Agent, der auf Freigabe wartet](bild:agent-freigabe)

1. Die Admins bekommen beim Anlegen einen Hinweis in der **Glocke**.
2. Ein Admin öffnet **Agenten**, sucht den Agenten unter **Alle im Projekt**, prüft Name, Rolle, Modell und Anweisung
   (Klick auf den Namen) und klickt **Freigeben**.
3. Ändert der Besitzer später Name, Rolle, Modell oder Anweisung, braucht es eine **neue Freigabe**.

> [!HINWEIS]
> Arbeiten kann ein Agent auch ohne Freigabe (Aufträge abholen, melden). Es fehlt nur sein Eintrag in den
> Anweisungsdateien. Agenten von Admins und Projekt-Agenten ohne Besitzer brauchen keine Freigabe.

## Mein Team und Alle im Projekt

- **Mein Team**: deine Agenten als Karten mit Status, «arbeitet an #N», Schlüssel, **Pausieren** und **Bearbeiten**.
- **Alle im Projekt**: alle Agenten, nach Entwickler gruppiert, mit Werkzeug, Modell und Status. Dazu kommen die
  [eingebauten Verbindungen](agenten-uebersicht#eingebaut) mit dem Abzeichen **Eingebaut** (nur zum Lesen, ohne KI-Aufträge).
- Admins sehen zusätzlich **Projekt-Agenten ohne Besitzer** und stellen das Zeitlimit für den Herzschlag ein.

Rollen, Generator und Anweisungsdateien findest du unter [Rollen und Generator](rollen-generator).
