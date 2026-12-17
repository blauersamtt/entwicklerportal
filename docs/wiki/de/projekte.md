---
titel: Projekte und Einrichtungs-Assistent
thema: projekt
reihenfolge: 1
kurz: Mehrere Spiele in einer Installation verwalten und ein neues Projekt in sechs Schritten einrichten.
stichworte: Projekt, neues Projekt, archivieren, wechseln, Assistent, einrichten, Engine
---
Eine Gildwerk-Installation kann **mehrere Projekte** (Spiele) enthalten. Jedes Projekt hat eigene Bugs, Ideen, Story, Builds,
Agenten und Aufträge. **Konten gelten für alle Projekte** – du lädst dein Team also nur einmal ein.

![Die Projekte als Karten](bild:projekte)

## Projekt wechseln

Oben rechts in der Kopfzeile steht die **Projektauswahl**. Wähle dort ein anderes Projekt; das Portal lädt neu und zeigt dessen Inhalte.

## Neues Projekt anlegen

1. Oben rechts das Roboter-Menü **Agenten** öffnen und **Projekte** wählen.
2. **Neues Projekt** anklicken.
3. Name und Engine (Unreal, Unity, Godot oder andere) eintragen und speichern.
4. Danach startet der Einrichtungs-Assistent automatisch.

Jede Projektkarte zeigt Engine, Kurzname, offene Bugs, aktive Agenten, offene Aufträge und den letzten Build.
Mit **Archivieren** blendest du ein Projekt aus, ohne etwas zu löschen; **Zurückholen** macht es wieder sichtbar.

> [!HINWEIS]
> Projekte anlegen, umbenennen und archivieren dürfen nur Admins und Konten mit dem Zusatzrecht **«Projekte verwalten»**
> (siehe [Teamrollen](teamrollen)). Das Recht, die Seite Projekte zu bearbeiten, reicht dafür nicht.

## Einrichtungs-Assistent

Der Assistent führt in **sechs Schritten** durch alles, was ein Projekt braucht – ausführlich im Artikel [Einrichtungs-Assistent](einrichtungs-assistent). Jeder Schritt erklärt, *was passiert*,
*warum* und *was du danach hast*. Erledigte Schritte erkennt das Portal selbst.

![Der Einrichtungs-Assistent eines Projekts](bild:projekt-assistent)

1. **KI-Team**: Engine wählen und entweder mit einem Klick das **Standard-Team** (Chef, Entwicklung, Test, Prüfung) anlegen
   oder mit dem [Generator](rollen-generator) selbst zusammenstellen.
2. **Spiel anbinden**: Spielschlüssel erzeugen und die Meldefunktion einbauen (siehe [Spiel anbinden](spiel-anbinden)).
3. **Anweisungsdateien**: `CLAUDE.md` und `AGENTS.md` automatisch oder von Hand in den Spielordner bringen (siehe [Anweisungsdateien](anweisungsdateien)).
4. **Team einladen**: Leute direkt im Assistenten einladen oder einen Link erzeugen (siehe [Team](team)).
5. **Messen einrichten**: Spielzeit, KI-Nutzung, Arbeitszeit und Ausgaben für Cockpit und Statistik (siehe [Spielzeit messen](spielzeit-messen) und [KI-Nutzung](ki-nutzung)).
6. **Zusammenfassung**: Was erledigt ist und was noch fehlt, mit Knöpfen zum Nachholen.

Mit **Später erledigen** gehst du weiter; der Assistent merkt sich, was fehlt. Du verlässt die Seite dabei nie. Du findest ihn wieder auf der
[Agenten-Übersicht](agenten-uebersicht) und auf jeder Projektkarte unter **Einrichten**.
