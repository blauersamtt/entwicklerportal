---
titel: Rollen & Rechte
thema: team
reihenfolge: 2
kurz: Wer sieht was? Admin darf alles; Teamrollen wie Story, Art oder QA bündeln Seitenrechte – mit Matrix für alle Rollen auf einen Blick.
stichworte: Rollen & Rechte, Wer sieht was, Admin, Teamrolle, Rolle, Rechte, Seitenrechte, Matrix, lesen, bearbeiten, Zusatzrecht, Storybauer, Builds, Projekte verwalten, angepasst
---
Eine **Teamrolle** bündelt Rechte: welche Seiten jemand sieht und wo er nur lesen oder auch bearbeiten darf. Statt bei jeder
Person einzeln Häkchen zu setzen, gibst du ihr eine Rolle.

![Rollen & Rechte mit der Matrix «Wer sieht was?»](bild:teamrollen)

## Wer sieht was? Die Matrix

Unter **Team › Rollen & Rechte** steht oben die Matrix: **Zeilen sind Seiten, Spalten sind Teamrollen**. Ein Klick auf eine
Zelle schaltet weiter: **nicht sichtbar → lesen → bearbeiten**. Darunter stehen die Zusatzrechte als Häkchen. Die Spalte
**Admin** ist fest: Admins dürfen immer alles, auch Team, Rechte und Einstellungen. Ein Konto mit mehreren Rollen bekommt
jeweils das Höchste. Änderungen gelten sofort für alle Konten mit dieser Rolle.

Einzelnen Personen gibst du ihre Rollen auf der Seite [Team](team) mit **Rolle & Rechte**. Dort führt auch der Satz
**Was darf welche Rolle? → Rollen & Rechte** hierher.

## Vorgaben

Beim ersten Start gibt es neun Rollen: **Entwicklung, Story & Narrative, Art & Grafik, Game Design, Animation, Audio, QA,
Marketing, Betrieb**. Du kannst sie ändern, löschen oder eigene anlegen.

## Eine Rolle bearbeiten (Admins)

1. In der Seitenleiste **Team** aufklappen und **Rollen & Rechte** wählen (nur Admins sehen den Eintrag). Oben auf der Team-Seite gibt es denselben Reiter.
2. Bei einer Rolle **Bearbeiten** klicken (oder **Neue Teamrolle**).
3. Name, Beschreibung, Farbe und Symbol wählen.
4. In der **Matrix** je Seite **aus**, **lesen** oder **bearbeiten** setzen. «Alle bearbeiten / lesen / aus» setzt alles auf einmal.
5. **Zusatzrechte** wählen: **Storybauer** benutzen, **Builds** eintragen, **Projekte verwalten** (Projekte anlegen, umbenennen und archivieren).
6. Speichern. Alle Konten mit dieser Rolle bekommen die neuen Rechte sofort.

## «Alle Seiten» und die fünf Sonderseiten

Ein Konto ohne Teamrolle hat die Vorgabe **«Alle Seiten»**. Sie umfasst **A.I Testspieler, A.I Memory, Gesamtbild,
Team-Aufgaben und Projekte nicht** – diese fünf Seiten gelten nur, wenn sie in der Matrix (oder im Seitendialog eines Kontos)
ausdrücklich auf **lesen** oder **bearbeiten** stehen. Ein Hinweis unter der Matrix erinnert daran.

| Vorgabe-Rolle | Sonderseiten |
|---|---|
| **Entwicklung** | A.I Testspieler, Gesamtbild und Team-Aufgaben bearbeiten; A.I Memory und Projekte **nur lesen** |
| übrige Rollen | nur, was in ihrer Liste steht |

> [!HINWEIS]
> Auch wer die Seite **Projekte** bearbeiten darf, braucht zum Anlegen, Umbenennen und Archivieren das Zusatzrecht
> **«Projekte verwalten»**.

## Mehrere Rollen und «angepasst»

- Ein Konto kann **mehrere Rollen** haben, z. B. Art und QA. Es gilt die Summe; «bearbeiten» schlägt «lesen».
- **Angepasst**: eigene Auswahl statt Rolle – nur für Ausnahmen, darum im Dialog zugeklappt. Rollenänderungen wirken dann nicht auf dieses Konto.
- **Admin** ist keine Teamrolle, sondern der erste Chip bei jeder Person. Der letzte Admin lässt sich nicht entfernen oder sperren.

> [!HINWEIS]
> Rechte gelten überall – auch für API- und Agenten-Schlüssel des Kontos. Ein Agent kann nie mehr als sein Besitzer und hat
> nie Admin-Rechte, auch wenn sein Besitzer Admin ist.
> Einige Seiten hängen an anderen: Audits wie Code, Testplan mit Builds oder Bugs, Agenten mit KI-Aufträgen.

## Zusatzrecht «Finanzen»

Neben Storybauer, Builds und «Projekte verwalten» gibt es das Zusatzrecht **Finanzen** (in der Matrix bei der Seite Statistik).
Es zeigt [Ausgaben und Budget](ausgaben-budget) und alle Beträge in der Statistik; ohne dieses Recht sehen sie nur Admins.
In der Statistik zählt jede Person mit ihrer **Hauptrolle** – der ersten Rolle im Konto (siehe [Team und Rollen](statistik-team)).
