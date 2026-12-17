---
titel: Statistik: Team und Rollen
thema: projekt
reihenfolge: 7
kurz: Arbeitszeit je Person und Teamrolle – im Portal, mit Stoppuhr, von Hand und beim Testen im Spiel.
stichworte: Statistik, Teamrolle, Rolle, Arbeitszeit, Zeit je Rolle, Mitarbeiter, Entwickler, Hauptrolle, Mehrfachrollen, CSV
---
Der Reiter **Team & Rollen** der [Statistik](statistik) zeigt, wie viel Zeit jede Person und jede [Teamrolle](teamrollen)
ins Projekt gesteckt hat: Admin, Entwicklung, Story & Narrative, Art & Grafik, Game Design, Animation, Audio, QA,
Marketing & Betrieb und eigene Rollen.

## Woher die Zeit kommt

| Quelle | Wie |
|---|---|
| **Portal** | automatisch, solange jemand im Portal arbeitet (je Projekt) |
| **Stoppuhr** und **von Hand** | auf der Übersicht der Statistik |
| **Spiel** | Spielzeit beim Testen, sobald das Spiel meldet (siehe [Spielzeit messen](spielzeit-messen)) |
| **KI-Agenten** | Arbeitszeit der Agenten, die für diese Person arbeiten – eigene Spalte, nicht als menschliche Zeit |

Überschneidungen am selben Tag zählen nur einmal (wer gleichzeitig im Portal und mit der Stoppuhr misst, bekommt die Zeit nicht doppelt).

## Mehrere Rollen

Hat jemand mehrere Teamrollen, zählt seine Zeit in den Summen bei der **Hauptrolle** – das ist die erste Rolle im Konto.
So ergeben alle Rollen zusammen genau die Teamzeit. Die Spalte **inkl. Mehrfachrollen** zählt die Person zusätzlich in jeder
ihrer Rollen und zeigt, wie viel Zeit insgesamt in einer Rolle steckt.

Admins ohne Teamrolle erscheinen als **Admin**, Mitglieder ohne Teamrolle als **Ohne Teamrolle**, KI-Konten als **KI-Agenten**.

## Filter und Export

- Zeitraum oben: 7 Tage, 30 Tage, Monat, gesamt oder eigene Daten.
- Filter nach **Rolle** und **Person**.
- **CSV** lädt die Tabelle für Excel herunter (Semikolon).

## Wer was sieht

- Admins und Konten, die die Seite Statistik **bearbeiten** dürfen: alle Personen und Rollen.
- Alle anderen (auch nur lesen): nur die eigene Zeit und die der eigenen Agenten.

> [!TIPP]
> Die Kacheln **Deine Zeit heute** und **Team, 7 Tage** stehen auch im [Cockpit](cockpit) und auf der [Übersicht](uebersicht).
