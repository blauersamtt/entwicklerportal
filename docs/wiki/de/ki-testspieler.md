---
titel: A.I Testspieler
thema: rueckmeldungen
reihenfolge: 8
kurz: Eine KI spielt das Spiel nach einem Auftrag, meldet Ergebnisse und legt bei Bedarf Bugs an.
stichworte: KI-Testspieler, Testspieler, automatisch spielen, Zeitplan, Bot, Testauftrag, Ergebnis
---
Der **A.I Testspieler** lässt eine KI (oder einen eingebauten Bot) das Spiel spielen. Du beschreibst, was getestet werden
soll; ein Abholer auf einem Rechner spielt und meldet die Ergebnisse zurück.

![Der A.I Testspieler mit Aufträgen](bild:kitest)

## Zuerst: Testspieler-Agent verbinden {#verbinden}

Gespielt wird nur, wenn ein **Testspieler-Agent verbunden** ist: der Abholer auf einem Testrechner mit deinem Spiel.
Solange er sich nicht meldet, zeigt die Seite die Karte **1. Testspieler-Agent verbinden** und sperrt **Neuer Auftrag**,
**Jetzt spielen**, **Im Zeitplan spielen** und **automatisch spielen**. Berichte lesen geht immer.

![Die Karte «Testspieler-Agent verbinden»](bild:kitest-verbinden)

1. Auf dem Testrechner die [Werkzeuge](werkzeuge) installieren.
2. Den Abholer dauerhaft starten: `python tools/gildwerk_kitest.py --dauernd --cmd "<Spieler-Befehl>"` (oder `start-testspieler`).
3. Er meldet sich jede Minute. Spätestens nach einer Minute steht oben grün **verbunden: <Name>, zuletzt gesehen vor …**.

Meldet er sich zehn Minuten nicht, gilt er wieder als nicht verbunden. Der Server lehnt neue oder freigegebene Aufträge
dann ab (Meldung «Kein Testspieler-Agent verbunden»).

> [!HINWEIS]
> **Nur für Admins: Trotzdem vormerken.** Damit legst du Aufträge an und gibst sie frei, obwohl gerade niemand spielt.
> Sie warten, bis ein Abholer kommt. Ob dafür ein KI-Abo oder ein API-Schlüssel besser passt: [Abo oder API-Schlüssel?](abo-oder-api)

## Einen Testauftrag anlegen

1. **A.I Testspieler** öffnen und **Neuer Auftrag** wählen.
2. **Titel** und **Ziel** schreiben, z. B. «Speichere dreimal und lade wieder. Achte auf verlorene Gegenstände.»
3. Was erfasst werden soll: Werte, Aktionen, Notizen, Fehler, Bilder.
4. **Spiel-Einstellungen** wählen (z. B. Level, Schwierigkeit) und die **KI** (Anbieter, Modell, Denkstufe) oder «ohne» für den eingebauten Bot.
5. Status: **Entwurf** (wartet), **Offen** (sofort spielen) oder **Geplant** (im nächsten Zeitfenster).

## Zeitplan und Abholer

- Unter **Plan** legst du Zeitfenster fest (z. B. nachts), mit Zeitzone. Geplante Aufträge laufen nur darin.
- Der Abholer ist das Werkzeug [A.I Testspieler](werkzeug-testspieler) auf einem Rechner mit dem Spiel.
- Jeder Durchgang erscheint auch unter [KI-Aufträge](auftragsbrett) (Rolle «tester»).

## Ergebnisse

Jeder Durchgang zeigt Werte, Aktionen, Notizen, Fehler, Bilder und die gebrauchte KI-Zeit. Mit **Bug anlegen** wird aus
einem Fund direkt ein [Bug](bugs).

> [!HINWEIS]
> Unter **Einstellungen** passt du die Felder der Spiel-Einstellungen und den Katalog der Testbereiche an dein Spiel an.

> [!HINWEIS]
> **Im Menü:** Entwicklung › Testen [+] › A.I Testspieler.
