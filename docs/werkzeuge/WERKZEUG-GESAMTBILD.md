# Werkzeug: Gesamtbild-Wache

**Wofür:** Auf der Seite **Gesamtbild** drückt ein Admin «Neu analysieren». Das legt einen Auftrag «Gesamtbild erstellen»
aufs Auftragsbrett. Die Wache bemerkt ihn innerhalb einer Minute, sammelt alles aus dem Portal (Bugs, Ideen, Aufgaben,
Aufträge, Leistungsheft, Weltdossier, Story, Testberichte), gibt es deiner KI und speichert das Lagebild: was in Arbeit
ist, was offen ist, was vergessen ging, was sich widerspricht und was doppelt ist.

**Wer braucht es:** ein Rechner im Team genügt. Es braucht den Schlüssel eines Admins. Eine Analyse kostet je nach Modell
und Grösse des Projekts etwas Kontingent; die Wache arbeitet nur, wenn jemand sie anfordert.

## Einrichten

Im Installer bei «Gesamtbild-Wache einrichten?» `j`, KI-Befehl z. B. `claude -p`. Die KI muss nichts im Repo ändern;
ein Modell mit grossem Kontext ist gut.

## Starten

Automatisch beim Anmelden (Installer) oder `start-gesamtbild`. Sofort eine Analyse anfordern und erstellen:
`start-gesamtbild -- --jetzt`. Nur ansehen, was die KI bekäme (keine KI, nichts ändern):

```
python ~/.gildwerk/werkzeuge/gildwerk_gesamtbild.py --dry-run --prompt-datei anfrage.txt
```

## So siehst du, dass es läuft

1. Seite **Gesamtbild**: «Neu analysieren» drücken. Der Knopf zeigt «Angefordert …».
2. Im Auftragsbrett steht der Auftrag «Gesamtbild erstellen» kurz «in Arbeit» mit deinem Namen.
3. Nach der Analyse zeigt die Seite das neue Lagebild; der Auftrag ist «erledigt».

## Einstellungen

| Feld | Bedeutung |
|---|---|
| `gesamtbild.cmd` | KI-Befehl |
| `gesamtbild.ordner` | Arbeitsordner |

## Fehlerhilfe

| Was du siehst | Was tun |
|---|---|
| Nichts passiert nach «Neu analysieren» | Läuft die Wache? Schlüssel eines Admins aus diesem Projekt? Protokoll `logs/gesamtbild.log` lesen. |
| Auftrag steht auf «prüfen», kein Lagebild | Die KI hat kein lesbares JSON geliefert. Die Seite versucht es beim nächsten Öffnen selbst zu lesen; sonst neu anfordern. |
| «KI-Befehl fehlgeschlagen», Auftrag «abgebrochen» | KI-Werkzeug nicht angemeldet oder Kontingent aufgebraucht (Meldung steht im Auftrag). Beheben, dann auf der Seite neu anfordern. Die Wache versucht es absichtlich nicht von selbst erneut, damit kein Kontingent verloren geht. |
| Antwort abgeschnitten | Sehr grosses Projekt: Modell mit grösserem Kontext wählen. |

[Zurück zur Übersicht](../ANLEITUNG-WERKZEUGE.md)
