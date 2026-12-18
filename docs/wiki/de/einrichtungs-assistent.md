---
titel: Einrichtungs-Assistent eines Projekts
thema: start
reihenfolge: 7
kurz: Sechs Schritte auf einer Seite: KI-Team, Spiel anbinden, Anweisungsdateien, Team einladen, Messen und Zusammenfassung.
stichworte: Einrichtungs-Assistent, Assistent, Projekt einrichten, Schritte, erledigt, Wieder öffnen, Pflicht, empfohlen, freiwillig, Zusammenfassung
---
Der **Einrichtungs-Assistent** führt durch alles, was ein Projekt braucht. Du bleibst dabei immer auf derselben Seite:
Einladen, Formulare und Vorschauen öffnen sich im Assistenten selbst oder als Fenster darüber (schliessen mit [[Esc]]).

![Schritt «Anweisungsdateien» im Einrichtungs-Assistenten](bild:assistent-dateien)

## So ist jeder Schritt aufgebaut

- Oben steht **Was du tun musst** – oder **Nichts zu tun, wenn …**, falls der Schritt vielleicht schon erledigt ist.
- Ein Abzeichen sagt, wie wichtig er ist: **Pflicht**, **empfohlen** oder **freiwillig**.
- Was das Portal selbst erkennt (Agenten angelegt, Spielschlüssel da, Dateien abgeholt, erste Sitzung aus dem Spiel),
  hakt es selbst ab. Nur wo das nicht geht, gibt es **Als erledigt markieren**.
- Ein erledigter Schritt zeigt, **wann** und **von wem** er erledigt wurde. **Wieder öffnen** nimmt eine Markierung zurück.
- Die Markierungen speichert das Portal je Projekt auf dem Server; alle Admins sehen denselben Stand.

## Die sechs Schritte

1. **KI-Team** (empfohlen): mit einem Klick das Standard-Team anlegen oder mit dem [Generator](rollen-generator) selbst zusammenstellen.
2. **Spiel anbinden** (empfohlen): Spielschlüssel erzeugen und den fertigen Auftrag deinem KI-Werkzeug geben (siehe [Spiel anbinden](spiel-anbinden)).
3. **Anweisungsdateien** (Pflicht): `CLAUDE.md` und `AGENTS.md` in den Spielordner bringen – automatisch oder von Hand (siehe [Anweisungsdateien](anweisungsdateien)).
4. **Team einladen** (freiwillig): Name, E-Mail, Sprache der Einladung und Rollen eintragen, **Einladung per Mail senden** oder **Nur Link erzeugen**.
   Darunter stehen alle Konten und offenen Einladungen. Wer allein arbeitet, klickt **Ich arbeite vorerst allein – erledigt**.
5. **Messen einrichten** (empfohlen): drei Dinge messen, siehe unten.
6. **Zusammenfassung**: Stand mit Fortschrittsbalken, je Schritt **erledigt**, **offen – empfohlen** oder **offen – freiwillig**,
   **Jetzt erledigen** springt zum Schritt. Darunter **Wie geht es weiter?** mit den nächsten Schritten und
   **Einrichtung abschliessen**.

![Schritt «Team einladen»](bild:assistent-einladen)

## Schritt 5: Messen einrichten {#messen}

![Schritt «Messen einrichten» mit drei Teilaufgaben](bild:assistent-messen)

Drei Dinge messen. Nur das erste braucht Arbeit am Spiel; die anderen laufen fast von selbst.

| Teilaufgabe | Wer | Erledigt, wenn |
|---|---|---|
| **Spielzeit aus dem Spiel** (Pflicht) | Entwickler des Spiels bzw. dessen KI-Agent | die erste echte Sitzung aus dem Spiel ankommt. Die Probe zeigt nur «Verbindung geprüft». |
| **KI-Nutzung** (freiwillig) | automatisch | die erste Meldung von einem Agenten ankommt |
| **Ausgaben und Budget** (freiwillig) | Admin | ein Budget gesetzt ist (Formular direkt im Schritt) |

Fehlt noch ein Spielschlüssel, führt **Zurück zu Schritt 2** dorthin – ein zweiter Schlüssel wird nicht erzeugt.
Die Probe von Hand mit PowerShell steht unter **Für Fortgeschrittene**. Mehr unter [Spielzeit messen](spielzeit-messen).

## Zusammenfassung

![Die Zusammenfassung mit nächsten Schritten](bild:assistent-zusammenfassung)

Der Satz oben sagt, wie viel erledigt ist und was noch fehlt. **Einrichtung abschliessen** fragt kurz nach und führt dann
ins [Cockpit](cockpit). Offene Punkte holst du jederzeit nach.

> [!HINWEIS]
> Du findest den Assistenten auf der [Agenten-Übersicht](agenten-uebersicht), auf jeder Projektkarte unter **Einrichten**
> und nach dem [Portal-Assistenten](erster-start#portal-assistent) über **Weiter: Projekt einrichten**.
