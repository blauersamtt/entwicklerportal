---
titel: Audits
thema: entwicklung
reihenfolge: 3
kurz: KI-Agenten prüfen den Code auf Sicherheit, Leistung und Fehlerrisiken – mit Funden bis auf die Zeile.
stichworte: Audit, Prüfung, Code-Prüfung, Sicherheit, Leistung, Funde, Prüfer, Einstellungen
---
Ein **Audit** ist eine Prüfung des Codes durch einen KI-Agenten mit der Rolle **Prüfer**. Das Ergebnis ist eine Liste von
**Funden** mit Schwere, Datei und Zeile.

![Die Audits](bild:audits)

## Ein Audit anfordern

1. **Code** öffnen und den Reiter **Audits** wählen.
2. **Audit jetzt anfordern** klicken (eine Prüfung oder alle aktiven).
3. Das Portal legt einen [KI-Auftrag](auftragsbrett) für die Rolle **Prüfer** an. Ein Prüf-Agent holt ihn ab und meldet das Ergebnis.
   Der Auftrag steht in der [Sprache der Agenten-Anweisungen](anweisungsdateien) des Projekts.

## Die Ergebnisse lesen

- Zähler nach **Schwere** (kritisch, hoch, mittel, niedrig) und Filter.
- Jeder Fund mit Datei und Zeile: Ein Klick springt in die [Code-Ansicht](code) genau auf die Zeile.
- Aus Funden lassen sich **Bugs** anlegen; ihr Status erscheint live beim Fund.
- **Phasen**: Hat das Audit mehrere Phasen, steht bei jeder die Zahl ihrer **Funde**.
- Unter **Zusammenfassung** verweist das Audit auf eine [Team-Aufgabe](aufgaben) zur Reihenfolge und auf die Berichtsdatei, wenn es sie gibt.
- Die [Suche](rundgang#kopfzeile) findet auch Audits und einzelne Funde (Titel, Text oder Kennung wie «W20»).

## Audit-Einstellungen (Admins)

Unter **Einstellungen** legst du Prüfungen an: Art (Sicherheit, Leistung, Fehlerrisiken, Stil und Wartbarkeit, Eigene),
KI-Anbieter und Modell, Anweisung, Bereich (Ordner) und **Häufigkeit**: manuell, bei neuem Code-Stand, bei neuem Build oder wöchentlich.

> [!HINWEIS]
> Ein Agent holt Prüfaufträge z. B. mit `python tools/gildwerk.py claim --role pruefer` – siehe [Chef-CLI](chef-cli).

> [!HINWEIS]
> **Im Menü:** Entwicklung › Code [+] › Audits.
