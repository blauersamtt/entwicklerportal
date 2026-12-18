---
titel: Team-Aufgaben
thema: projekt
reihenfolge: 6
kurz: Entscheide, Prüfpunkte und Fragen mit Bildern und der Meldung dazu – zugewiesen an Personen oder Teamrollen, mit Hinweis in der Glocke.
stichworte: Team-Aufgaben, Aufgaben, To-do, Entscheid, Prüfen, Frage, zuweisen, zuständig, Teamrolle, Meine Aufgaben, Zähler, Bilder, Bildbetrachter, Mehrfachwahl, Speichern und weiter, wartet auf Claude
---
**Team-Aufgaben** sind Fragen, Entscheide und To-dos für Menschen im Team – kleine Dinge, die ein Mensch entscheiden oder prüfen muss – oft gestellt von einem KI-Agenten oder vom
[Gesamtbild](gesamtbild). Jede Aufgabe kann einer **Person** oder einer **Teamrolle** zugewiesen werden.

![Die Team-Aufgaben: links die Liste nach Gruppen, rechts die gewählte Aufgabe mit Bug-Karte und Bild](bild:aufgaben)


> [!HINWEIS]
> **Team-Aufgaben oder KI-Aufträge?** Team-Aufgaben sind für Menschen (Fragen, Entscheide, To-dos). Arbeitspakete für KI-Agenten stehen unter [KI-Aufträge](auftragsbrett) – oben auf der Seite führt ein Link dorthin.

## Arten von Aufgaben

| Art | Wofür |
|---|---|
| **Entscheid** | Zwischen Möglichkeiten wählen, z. B. «Soll die Figur schon in Kapitel 1 auftreten?» |
| **Prüfen** | Etwas ansehen und abhaken, z. B. «Dialoge im Hafen prüfen» |
| **Frage** | Eine offene Frage beantworten |

## Aufbau der Seite

- Oben ein Kasten mit der Zahl der **offenen Aufgaben**, einem **Fortschrittsbalken** («3 von 8 erledigt») und dem Hinweis,
  wie viele Antworten noch **auf Claude warten** (noch nicht von einem Agenten übernommen). Daneben die Reiter **Offen** und **Erledigt**
  und darunter die Bereiche (z. B. «Story», «Bugs») mit der Zahl offener Aufgaben. Es stehen höchstens 12 Bereiche da
  (die mit den meisten offenen zuerst); die übrigen öffnet **Mehr**.
- **Links** die Liste, nach Gruppen geordnet. Jede Zeile zeigt Art, Zuständige, verknüpfte Bugs oder Ideen und die Zahl der Bilder.
- **Rechts** die gewählte Aufgabe: Art, Gruppe, **«2 von 8»** und die Pfeile **‹ ›** zum Blättern, der Stift zum Bearbeiten,
  dann Titel, Beschreibung, Karten und Bilder.

## Bilder und verknüpfte Meldungen

- **Karten** zu verknüpften Bugs und Ideen zeigen Nummer, Titel und Status; ein Klick öffnet die Meldung. Das Portal erkennt
  sie am **Link** der Aufgabe (z. B. `#/bugs/12`) oder an «Bug 12» bzw. «Idee 7» im **Titel**. Zeigt der Link auf eine andere
  Seite (z. B. das Leistungsheft), erscheint eine Karte «Die Stelle öffnen».
- **Eigene Bilder** der Aufgabe (z. B. Skizzen oder Vergleichsbilder) stehen gross und unbeschnitten unter dem Text.
  Sie kommen aus dem **Medienordner** des Projekts.
- **Bildschirmfotos** der verknüpften Bugs und Ideen folgen als Reihe kleiner Vorschauen.
- Ein Klick auf ein Bild öffnet den **Bildbetrachter**: mit **‹ ›** oder den Pfeiltasten blätterst du durch alle Bilder der
  Aufgabe, [[Esc]] schliesst ihn.

![Der Bildbetrachter mit ‹ › zum Blättern](bild:aufgaben-bildbetrachter)

## Eine Aufgabe beantworten

1. In der Seitenleiste **Team-Aufgaben** öffnen (die Zahl daneben zeigt deine offenen Aufgaben).
2. Links eine Aufgabe wählen – oder mit **‹ ›** blättern.
3. Eine Antwort anklicken. Bei **Mehrfachwahl** steht «Deine Antwort · mehrere möglich» und du kannst mehrere ankreuzen,
   sonst «eine wählen». Ins Feld darunter passt eine Bemerkung oder freie Antwort (bis 1200 Zeichen).
4. **Speichern und weiter** (bei Prüfpunkten **Geprüft – speichern und weiter**): Die Aufgabe ist erledigt und die nächste
   offene erscheint. **Überspringen** lässt eine Aufgabe für später offen.

![Eine Frage mit Mehrfachwahl und zwei Bildern](bild:aufgaben-mehrfach)

Unter **Erledigt** siehst du deinen Entscheid, wer ihn wann getroffen hat und ob er **von Claude übernommen** wurde oder noch
**wartet auf Claude**. Mit **Wieder öffnen** holst du eine Aufgabe zurück.

## Eine Aufgabe stellen und zuweisen

1. **Neue Team-Aufgabe** wählen.
2. Titel, Art und Beschreibung eintragen. Steht «Bug 12» oder «Idee 7» im Titel, zeigt die Aufgabe die Meldung samt ihren Bildern.
   Unter **Auswahl** die möglichen Antworten, getrennt mit `|`; unter **Mehrfachwahl** «Automatisch» (mehrere Antworten bei Entscheid
   und Frage, eine bei Prüfen), «Ja» oder «Nein».
3. Unter **Zuständig** eine Person oder eine Teamrolle wählen – oder «Niemand (Admins)».
4. Speichern. Die zuständige Person (bzw. alle Konten der Rolle) bekommt einen Hinweis in der **Glocke**.

## Filter «Anzeigen»

- **Meine Team-Aufgaben** (Standard): mir zugewiesen, einer meiner Teamrollen zugewiesen oder – für Admins – niemandem zugewiesen.
- **Alle**, **Niemandem zugewiesen**, **je Person** oder **je Teamrolle**.

> [!TIPP]
> Admins können einstellen, ob der Zähler in der Seitenleiste nur ihre eigenen oder alle offenen Aufgaben zählt.

> [!HINWEIS]
> Wer nur «lesen» darf, kann eigene Aufgaben trotzdem beantworten und abhaken. Fremde Aufgaben zeigt die Seite dann nur zum Lesen.
> Agenten stellen Aufgaben mit `POST tasks/sync` und `assignee_role` (z. B. `story`) oder `assignee_user` – siehe [KI-Anbindung](ki-anbindung).
> Bilder geben sie mit `images` an (Dateien `.jpg` aus dem Medienordner, je mit `caption`), die Mehrfachwahl mit `multi` (`true`/`false`).
