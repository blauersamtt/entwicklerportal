---
titel: Statistik
thema: projekt
reihenfolge: 4
kurz: Arbeitszeit, Stoppuhr, Ausgaben und KI-Verbrauch je Projekt – mit Nachweis und CSV-Export.
stichworte: Statistik, Zeit, Stoppuhr, Aufwand, Kosten, Ausgaben, Tokens, KI-Verbrauch, Kontingent, CSV, Live
---
Die **Statistik** zeigt, wie viel Aufwand ein Projekt gekostet hat: Zeit von Menschen und Agenten, Ausgaben und KI-Verbrauch.

![Die Statistik mit Zahlenbändern und Diagrammen](bild:statistik)

## Was gezählt wird

- **Zeit im Portal**: automatisch, solange du im Portal arbeitest (je Projekt).
- **Zeit im Spiel**: meldet das Spiel über die [Anbindung](spiel-anbinden).
- **Zeit von Agenten**: wenn ein Agent einen Auftrag abschliesst.
- **Eigene Einträge**: Zeit von Hand oder per Stoppuhr.
- **Ausgaben und KI-Verbrauch**: trägt die Projektleitung ein oder das Werkzeug [KI-Verbrauch](werkzeug-ki-verbrauch).

## Zeit mit der Stoppuhr erfassen

1. Auf der Seite **Statistik** die Karte **Stoppuhr** suchen.
2. Optional eine Kategorie und Notiz eintragen, dann **Start** drücken.
3. Am Ende **Stopp** drücken. Die Zeit landet als Eintrag im Nachweis. Mit **Abbrechen** verwirfst du die Messung.
   Pause vergessen oder zu spät gestartet? Vor dem Stoppen eine Korrektur in Minuten eintragen (höchstens ±1440, also ein Tag).

## Zeit oder Ausgabe von Hand eintragen

1. Karte **Eintrag von Hand** öffnen.
2. Art wählen (Zeit, Verbrauch oder Ausgabe), Tag, Dauer oder Betrag und eine Notiz eintragen.
3. **Speichern**. Mitarbeitende erfassen nur eigene Zeit; Verbrauch und Ausgaben trägt die Projektleitung ein.

## Karten auf der Seite

- **Zahlenbänder** für Aufwand, Test-Builds und KI-Kosten, dazu ein Jahresfeld (jeder Tag ein Kästchen).
- **Ausgaben** und **KI-Verbrauch** mit den Reitern «Verbrauch» und «Abos»; Kontingente zeigen gross den Rest.
- **KI-Verbrauch je Entwickler und Agent (30 Tage)** – Admins sehen alle Zeilen, alle anderen nur ihre eigenen und die ihrer Agenten.
- **An KI delegiert**: je Person, wie lange KIs für sie gearbeitet haben, und darunter, wie lange sie dafür selbst geschrieben
  hat («selbst gepromptet»). Das **×** sagt, wie viel mehr Arbeit die KI gemacht hat. Die Zahlen kommen vom Werkzeug
  [KI-Verbrauch](werkzeug-ki-verbrauch) oder aus Protokollen der Agenten; dieselben Ströme zeigt der [Braingraph](braingraph).
- **Nachweis**: alle Einträge mit Filter, Seitenwechsel und **CSV-Export**.

Läufe eines Testrechners stehen auf der eigenen Seite [Testrechner](testrechner). Bei den Ausgaben der
Kategorie «ki» steht vor jedem Anbieter sein Symbol (z. B. Claude, ChatGPT). Zeit fürs Melden von Bugs und Ideen erscheint unter der
Kategorie «melden» (gemessen oder im Formular angegeben).

Admins sehen zusätzlich die Unteransicht **Live**: wer gerade im Portal oder im Spiel ist.

> [!TIPP]
> In der Seitenleiste zeigt die Box **«Deine Zeit heute»** deine Zeit im Portal und im Spiel – für das gewählte Projekt.

## Reiter der Statistik

Oben auf der Seite wechselst du zwischen **Übersicht** (alles oben Beschriebene), [Team & Rollen](statistik-team),
[KI-Nutzung](ki-nutzung), **Spiel** (siehe [Spielzeit messen](spielzeit-messen)), [Ausgaben](ausgaben-budget) (nur Admins und
Zusatzrecht «Finanzen»), **Agenten** (siehe [KI-Nutzung](ki-nutzung#agenten)) und **Testrechner** (der laufende Testlauf live, wie
auf der Seite [Testrechner](testrechner); nur wenn du diese Seite sehen darfst). Jeder Reiter ausser Testrechner hat Zeitraum,
Filter und **CSV**. Auf schmalen Bildschirmen brechen die Reiter in eine zweite Zeile um.

Der Kalender **Erfasste Zeit** (hier und im [Cockpit](cockpit) als «Arbeit am Projekt») steht mittig in seiner Karte; auf dem
Handy schiebst du ihn seitlich.

Admins und Konten, die die Statistik bearbeiten dürfen, sehen alle Personen. Wer die Seite nur lesen darf, sieht seine eigenen
Zahlen und die seiner Agenten. Beträge sehen nur Admins und Konten mit dem Zusatzrecht **Finanzen**.
