---
titel: Bugs melden und verfolgen
thema: rueckmeldungen
reihenfolge: 1
kurz: Fehler mit Bild und Schritten melden, Status verfolgen, Duplikate zusammenführen und in Ideen umwandeln.
stichworte: Bug, Fehler, melden, Absturz, Schweregrad, Priorität, Status, Ich auch, Kanban, Duplikat, Checkliste, umwandeln, Zeitaufwand, Bildbetrachter, Details, Vermerk, Dort ergänzen
---
Ein **Bug** ist ein Fehler im Spiel. Je genauer er beschrieben ist, desto schneller ist er behoben.

![Die Bug-Liste mit Filtern](bild:bugs)

## Einen Bug melden

1. Oben rechts auf **Bug melden** klicken (geht von jeder Seite aus).
2. **Titel**: kurz und genau, z. B. «Kamera ruckelt beim Zoomen im Hafen».
3. **Build** wählen, in dem der Fehler auftrat (Vorgabe: der neuste; zur Wahl stehen die drei neusten). Gibt es noch keinen Build, steht dort «unbekannt»:
   Das Portal legt beim Senden einmalig den Build **unbekannt** an, den ein Admin später umbenennen kann.
4. **Was passiert?**, **Schritte** (1., 2., 3. …) und **Was hättest du erwartet?** ausfüllen.
5. **Schweregrad** wählen: Blocker, Hoch, Mittel oder Niedrig. Optional einen **Bereich**.
6. Bilder oder Protokolle anhängen (ziehen und ablegen oder einfügen mit [[Strg+V]]).
7. **Zeitaufwand in Minuten**: leer lassen – dann trägt das Portal die Zeit ein, die das Formular offen war. Oder selbst
   eintragen, wenn es mehr oder weniger war. Die Zeit erscheint in der [Statistik](statistik) unter «melden».
8. **Senden**.

![Das Formular «Bug melden»](bild:bug-melden)

> [!TIPP]
> Hat die Projektleitung eine **Checkliste vor dem Absenden** eingerichtet, erscheint sie unter dem Formular. Offene Punkte
> halten das Absenden einmal an; mit «Trotzdem senden» geht es weiter.

> [!TIPP]
> Rechts neben dem Formular zeigt das Portal beim Tippen **ähnliche Bugs**. Ist deiner schon dabei, wähle **Dort ergänzen**:
> Titel, Beschreibung, Schritte, Build und gewählte Dateien wandern als Entwurf in den Kommentar des bestehenden Bugs.
> Nichts ist gesendet, bis du dort **Kommentar senden** drückst.

> [!HINWEIS]
> Bugs kommen auch **direkt aus dem Spiel** (Taste F8) – siehe [Spiel anbinden](spiel-anbinden). Abstürze mit gleicher Kennung
> landen dabei im selben Bug.

## Status eines Bugs

| Status | Bedeutung |
|---|---|
| **Neu** | Gemeldet, noch nicht angesehen |
| **Bestätigt** | Nachvollzogen, kommt auf die Liste |
| **In Arbeit** | Jemand (oder ein Agent) arbeitet daran |
| **Behoben** | Im nächsten Build korrigiert – bitte nachtesten |
| **Geschlossen**, **Nicht reproduzierbar**, **Duplikat** | Erledigt |

## Die Detailseite

![Ein Bug: links Beschreibung und Anhänge, rechts die Spalte «Details»](bild:bug-detail)

Links stehen Beschreibung, Schritte, erwartetes Verhalten, **Anhänge**, Verknüpfungen und Kommentare. Rechts fasst die Spalte
**Details** alles Wichtige zusammen: Status, Schwere, Priorität, Zuständig, Build, Behoben in, Bereich, Vermerk, wer gemeldet hat,
«Ich auch» und Herkunft. Admins ändern diese Werte direkt in der Spalte.

- **Nummer** oben (z. B. **#12**): Ein Klick kopiert «Bug #12», um in Chat oder Kommentaren darauf zu verweisen.
- **Anhänge**: Ein Klick auf ein Bild öffnet den **Bildbetrachter** im Portal; mit **‹ ›** oder den Pfeiltasten blätterst du, [[Esc]] schliesst ihn.
- **Vermerk** (z. B. «✓ Gelesen · Schritt 4»): zeigt, dass Claude den Bug gelesen und eingeplant hat. Ein Klick öffnet die passende
  Stelle im [Leistungsheft](leistungsheft).

- **Ich auch**: Du hast den Fehler ebenfalls? Klick darauf, statt einen zweiten Bug zu melden.
- **Kommentare** mit Bildern; mit `@Name` erwähnst du jemanden (siehe [Chat und Erwähnungen](chat-erwaehnungen)).
- **Beobachten**: Du bekommst eine Mitteilung bei Statuswechseln und neuen Kommentaren.
- **Auftrag erstellen** (oben beim Bug, mit Seite KI-Aufträge): macht aus dem Bug einen [KI-Auftrag](auftragsbrett) mit Verweis auf den Bug.
- **In Idee umwandeln**: War es eigentlich ein Wunsch? Kommentare, Anhänge und Stimmen wandern mit.
- **Duplikat**: Auf einen anderen Bug verweisen; die Meldungen werden zusammengeführt.

## Liste, Filter und Kanban

Die Liste lässt sich nach Status, Schweregrad, Build, Bereich und Zuständigen filtern. Spalten wählst du selbst aus.
Eigene Filter kannst du speichern. Die Ansicht **Kanban** zeigt die Bugs als Spalten nach Status.
