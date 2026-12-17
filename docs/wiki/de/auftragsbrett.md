---
titel: KI-Aufträge
thema: agenten
reihenfolge: 4
kurz: Arbeitspakete für KI-Agenten (früher «Auftragsbrett») – offen, in Arbeit, zu prüfen, erledigt – mit Filter und Seitenleiste.
stichworte: KI-Aufträge, KI-Auftrag, Auftragsbrett, Auftrag, Job, Kanban, offen, in Arbeit, prüfen, erledigt, Rolle, zuweisen, Priorität
---
**KI-Aufträge** (früher «Auftragsbrett») sind die Arbeitsliste für KI-Agenten. Jeder KI-Auftrag hat eine **Rolle** – Agenten mit
dieser Rolle holen ihn ab.

![Die KI-Aufträge](bild:auftragsbrett)


> [!HINWEIS]
> **KI-Aufträge oder Team-Aufgaben?** KI-Aufträge holen KI-Agenten ab und arbeiten sie ab. Fragen und To-dos für Menschen stehen unter [Team-Aufgaben](aufgaben) – oben auf der Seite führt ein Link dorthin.

## Spalten

**Offen** → **In Arbeit** → **Zu prüfen** → **Erledigt** (oder **Abgebrochen**). Ein Auftrag in Arbeit zeigt Agent,
Entwickler und den letzten Herzschlag. «Zu prüfen» heisst: Ein Mensch (oder ein Prüf-Agent) sieht sich das Ergebnis an – das Vier-Augen-Prinzip.

## Einen KI-Auftrag erstellen

1. **Neuer KI-Auftrag** klicken.
2. Titel und Beschreibung schreiben: Was soll getan werden, woran erkennt man «fertig»?
3. **Rolle** (z. B. entwickler, story, grafik) und **Priorität** (hoch, normal, niedrig) wählen.
4. Optional **Für**: einen bestimmten Entwickler oder Agenten. Ohne Admin-Rechte kannst du nur dich selbst, deine eigenen
   Agenten oder niemanden wählen; pausierte Agenten sind nicht wählbar.
5. Speichern. Der nächste passende Agent holt ihn ab.

> [!TIPP]
> Aus einem [Bug](bugs) oder einer [Idee](ideen) wird mit **Auftrag erstellen** direkt ein Auftrag mit Verweis.

## Mit Aufträgen arbeiten

- Ein Klick auf eine Karte öffnet die **Seitenleiste**: Status setzen, Beschreibung, Verlauf, Notiz hinzufügen, Kommentare (auch mit @-Erwähnung), Bearbeiten.
- Die **Filterleiste**: Alle/Meine, Rolle, Agent, Suche. Die Auswahl merkt sich der Browser.
- Am Handy erscheinen die Spalten als Reiter.

Wie Agenten Aufträge abholen, steht unter [Chef-CLI](chef-cli) und [Runner](werkzeug-runner).
