---
titel: Anbindung (Schritt-Assistent)
thema: agenten
reihenfolge: 5
kurz: Spiel und KI-Agenten in vier Schritten mit dem Projekt verbinden – erledigte Schritte erkennt das Portal selbst.
stichworte: Anbindung, Spielschlüssel, Meldefunktion, verbinden, Werkzeuge herunterladen, MCP, Assistent
---
Die Seite **Anbindung** führt dich in vier Schritten durch alles, was das Projekt mit der Aussenwelt verbindet. Haken setzt
das Portal selbst, nur der nächste offene Schritt ist aufgeklappt.

![Die Anbindung mit vier Schritten](bild:anbindung)

1. **Spielschlüssel erzeugen**: Damit darf dein Spiel Bugs und Ideen an dieses Projekt schicken.
2. **Meldefunktion ins Spiel einbauen**: Engine wählen, fertigen Auftrag (Prompt) kopieren und von Claude Code oder Codex
   einbauen lassen; Beispielcode und ein PowerShell-Test sind dabei. Details: [Spiel anbinden](spiel-anbinden).
3. **KI-Agenten verbinden**: Jeder Entwickler verbindet eigene Agenten mit eigenem Schlüssel (siehe [Agenten](agenten)). Hier stehen auch die MCP-Adresse und die Befehle für Claude Code und die Chef-CLI.
4. **Werkzeuge installieren**: Pakete für Windows sowie Mac/Linux mit Installer herunterladen (siehe [Werkzeuge](werkzeuge)).

> [!WARNUNG]
> Der Spielschlüssel darf nur Meldungen schicken (Bugs, Ideen, Abstürze, Spielzeit). Trotzdem: nie in den Quelltext oder in
> einen ausgelieferten Build schreiben. Spieler verbinden sich über den Browser (siehe [Spieler verbinden](spieler-verbinden)).

## Weitere KI-Zugänge {#ki-zugaenge}

Ganz unten auf der Seite steht – nur für Admins – der Schritt **Weitere KI-Zugänge (ChatGPT, Gemini, Claude Desktop …)**.
Früher lag er als Karte «KI-Zugänge» auf der Seite [Team](team). Die Adresse `#/anbindung/ki` öffnet ihn direkt.

![Weitere KI-Zugänge auf der Seite Anbindung](bild:ki-zugaenge)

**Eigener Agent oder KI-Zugang?**

- **Eigener Agent** (Seite [Agenten](agenten)): für KI-Werkzeuge, die [KI-Aufträge](auftragsbrett) abholen und
  im Code arbeiten (Claude Code, Codex, Gemini CLI …). Jeder Entwickler verbindet seine Agenten mit eigenem
  Agenten-Schlüssel; der hat nie Admin-Rechte.
- **KI-Zugang** (hier): für Assistenten im Chat, die mit dir an Inhalten arbeiten – z. B. ChatGPT als eigener GPT, Gemini
  oder Claude Desktop an Story, Story-Ideen und Weltdossier. Der Schlüssel gehört zu einem Konto und hat genau dessen Rechte.

So richtest du einen KI-Zugang ein:

1. Unter [Team](team) ein Konto für die KI anlegen, z. B. `chatgpt`. Rolle **Mitarbeiter** empfohlen: Die KI macht
   Vorschläge, über die du entscheidest; als **Admin** dürfte sie Kapitel direkt ändern.
2. Auf **Anbindung** den Schritt **Weitere KI-Zugänge** aufklappen, das Konto wählen, dem Schlüssel einen Namen geben und
   **Schlüssel erzeugen**.
3. Schlüssel, Schema-Adresse und MCP-Adresse kopieren – der Schlüssel wird nur dieses eine Mal angezeigt. Wie es im
   jeweiligen Programm weitergeht, steht unter [KI-Anbindung](ki-anbindung).

Darunter stehen die **KI-Zugänge in diesem Projekt**. Unter **Alle Schlüssel des Projekts** siehst du zusätzlich jeden
anderen Schlüssel mit seiner **Art**: Spielschlüssel, «Agent: Name», Projekt-Schlüssel für Agenten oder KI-Zugang. Mit dem
Feld **Art** filterst du die Liste. **Widerrufen** macht einen Schlüssel sofort ungültig; Agenten-Schlüssel erneuerst oder
sperrst du am besten auf der Karte des Agenten.

## Messen einrichten

Schritt 5 der Anbindung richtet ein, was [Cockpit](cockpit#kennzahlen) und [Statistik](statistik) messen:

1. **Spielzeit**: Engine wählen, Auftrag für das KI-Werkzeug kopieren, Probe-Sitzung senden (siehe [Spielzeit messen](spielzeit-messen)).
2. **KI-Nutzung**: Werkzeug [KI-Verbrauch](werkzeug-ki-verbrauch) auf jedem Entwicklerrechner; Agenten und Runner melden selbst (siehe [KI-Nutzung](ki-nutzung)).
3. **Arbeitszeit**: misst sich im Portal selbst; Stoppuhr und Einträge von Hand ergänzen (siehe [Team und Rollen](statistik-team)).
4. **Ausgaben**: nur mit Recht «Finanzen» (siehe [Ausgaben und Budget](ausgaben-budget)).

Eine Checkliste zeigt, was schon ankommt.
