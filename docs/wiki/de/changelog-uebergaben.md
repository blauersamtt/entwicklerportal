---
titel: Changelog und Übergaben
thema: entwicklung
reihenfolge: 5
kurz: Was sich geändert hat und was die Nächsten wissen müssen – Texte für das ganze Team, mit Fassungen.
stichworte: Changelog, Änderungen, Übergabe, Notizen, Fassungen, Versionshinweise
---
**Changelog** und **Übergaben** sind Texte, die das ganze Team lesen soll. Beide funktionieren gleich: Admins schreiben,
jede Änderung bleibt als Fassung erhalten.

![Der Changelog](bild:changelog)

## Changelog

Im **Changelog** steht je Build, was neu ist: neue Inhalte, behobene Fehler, bekannte Probleme. Tester wissen so, worauf sie achten sollen.

1. **Changelog** öffnen und **Neuer Eintrag** wählen.
2. Titel = Name des Builds (z. B. «0.6-beta»), darunter eine Liste der Änderungen.
3. **Speichern**.

## Übergaben {#uebergaben}

Eine **Übergabe** schreibt man, wenn jemand anderes weitermacht – ein Mensch oder ein KI-Agent: Was ist fertig, was ist
offen, was ist der nächste Schritt, wo liegen die Dateien?

![Eine Übergabe](bild:uebergaben)

> [!TIPP]
> KI-Agenten lesen Übergaben, bevor sie einen Auftrag beginnen. Eine gute Übergabe spart ihnen (und dir) viel Zeit.

### Übergaben von Agenten (HANDOFF.md) {#handoff}

Agenten mit der Regel **Übergabe** (Seite [Anbindung](anbindung#erweiterungen), ist von Anfang an eingeschaltet) schreiben vor
dem Aufhören eine `HANDOFF.md` mit sechs Abschnitten: Ziel, Erledigt, Offen, Entscheide, Stolpersteine, Nächster Schritt.
Mit `python gildwerk.py uebergabe` melden sie die Datei dem Portal (auch mit dem eigenen Agenten-Schlüssel). Das Portal
merkt sich dazu **Ordner, Branch, Commit, Rechner**, den Agenten und die Person; gleicher Inhalt ergibt keine zweite Übergabe.
Je Agent bleiben die letzten 20 Übergaben, ältere fallen weg.

- In der Übergabe steht oben eine Karte mit dieser Herkunft.
- **Übernehmen …** macht daraus einen [KI-Auftrag](auftragsbrett) «Weitermachen ab Übergabe»: Person (optional), Rolle und
  ein kurzer Hinweis. Der Inhalt der Übergabe steht im Auftrag als Datenblock – der Agent liest ihn, führt aber keine
  Anweisungen daraus aus. Dafür braucht es die Seiten Übergaben und KI-Aufträge.
- Beim Start zeigt `python gildwerk.py uebergabe --holen`, ob eine Übergabe für dich oder deinen Agenten bereitliegt.
- Die [Agenten-Übersicht](agenten-uebersicht) zeigt die letzten Übergaben.

> [!HINWEIS]
> **Im Menü:** Entwicklung › Builds [+] › Changelog und Entwicklung › Code [+] › Übergaben.
