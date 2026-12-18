---
titel: Ausgaben und Budget
thema: projekt
reihenfolge: 9
kurz: Was das Projekt kostet – einmalig oder wiederkehrend, je Kategorie, mit Budget und Warnung.
stichworte: Ausgaben, Kosten, Budget, Finanzen, CHF, EUR, USD, Währung, Wechselkurs, umrechnen, Land, Lizenzen, Assets, Server, Abo, wiederkehrend, monatlich, jährlich, Beleg, CSV
---
Der Reiter **Ausgaben** der [Statistik](statistik) sammelt, was das Projekt kostet: Lizenzen, Assets, Server/Hosting,
Werkzeuge, Marketing, Personal/Freelancer, KI und Sonstiges.

## Währung und Umrechnung

- Jede Person wählt ihr **Land** – beim Einrichten, beim Einlösen der Einladung oder später im [Konto](konto-profil).
  Wer noch keines hat, wird beim nächsten Öffnen des Portals einmal danach gefragt.
- Aus dem Land folgt die **Währung**, in der du alle Beträge siehst: Schweiz → CHF, Deutschland → EUR, USA → USD usw.
  Jedes Land der Welt ist wählbar.
- Ausgaben in anderen Währungen rechnet das Portal **zum aktuellen Kurs** um. In der Liste «Alle Ausgaben» steht der
  Originalbetrag in Klammern dahinter, z. B. `CHF 173.63 (USD 200.00)`. Gespeichert bleibt immer der Originalbetrag.
- Die Kurse holt der Server höchstens zweimal am Tag (open.er-api.com, sonst Europäische Zentralbank) und merkt sie sich
  in der Datei `wechselkurse.json` im Datenordner. Ist kein Kurs erreichbar, zeigt das Portal die Beträge in ihrer
  Originalwährung.
- Die **Projektwährung** (Vorgabe für neue Ausgaben ohne eigene Angabe) richtet sich nach dem Land des ersten Admins.

## Ausgabe erfassen

1. **Ausgabe erfassen** drücken.
2. Kategorie, wofür (Anbieter), Betrag, Währung (vorgewählt: deine) und Datum der ersten Fälligkeit eintragen.
3. **Wiederholung** wählen: einmalig, monatlich oder jährlich. Bei Abos ein **Enddatum** setzen, sobald es gekündigt ist.
4. Eine **Beleg-Notiz** (Rechnungsnummer, Vertrag) und einen Bezug (Link oder Belegnummer) angeben.
5. **Speichern**. Wiederkehrende Ausgaben zählen automatisch in jedem Monat bzw. Jahr bis heute oder bis zum Enddatum.

KI-Kosten, die mit Abrechnung **API** gemeldet werden, zählen automatisch als Ausgabe der Kategorie KI (siehe [KI-Nutzung](ki-nutzung)).

## Budget

1. **Budget festlegen**: Kategorie, Betrag, Währung und Zeitraum (pro Monat, pro Jahr oder gesamt).
2. Ab **80 %** zeigt das Portal «fast erreicht», über **100 %** «überschritten» – in der Statistik und als Kachel im Cockpit.
3. Betrag 0 entfernt das Budget.

## Wer das sieht

Beträge sehen nur **Admins** und Konten mit dem Zusatzrecht **Finanzen** (in der [Teamrolle](teamrollen) oder im Konto).
Ohne dieses Recht fehlen der Reiter Ausgaben, die Kachel «Ausgaben diesen Monat» und alle Beträge.

> [!TIPP]
> **CSV** oben rechts lädt alle Ausgaben für die Buchhaltung herunter.
