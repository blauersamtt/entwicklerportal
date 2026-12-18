---
titel: Braingraph
thema: projekt
reihenfolge: 5
kurz: Wer mit wem arbeitet und wer wem was gibt – Menschen, Agenten und Projekte als lebendiges Netz aus Partikeln.
stichworte: Braingraph, Netz, Netzwerk, Zusammenarbeit, Ströme, Partikel, Entität, Stimme, Sprachausgabe, Agenten, Rollen, Projekte
---
Der **Braingraph** zeigt das Projekt als lebendiges Netz: wer mit wem arbeitet, und in welche Richtung etwas fliesst – wer wem
Aufträge gibt, wer Ergebnisse zurückliefert, wer Bugs meldet, wer antwortet. Du öffnest ihn im Menü unter **Projekt → Braingraph**
oder mit einem Klick auf die Partikel-Figur unten links in der Seitenleiste.

![Der Braingraph mit dem Projekt in der Mitte und den Strömen zwischen Menschen und Agenten](bild:braingraph)

## Was du siehst

- **Wolken aus Partikeln** sind Menschen, Agenten und Projekte. Die Farbe zeigt die Art:
  grün (Akzentfarbe) = Mensch, blau = Agent, gelb = Projekt. Unter dem Namen steht die Teamrolle (z. B. QA) oder die Agentenrolle.
- **In der Mitte** lebt das aktuelle Projekt – die **Entität**: dieselbe Partikel-Figur wie unten links in der Seitenleiste, hier
  gross, umgeben von einer ruhigen Wolke aus Partikeln. Sie folgt deinem Mauszeiger mit dem Blick, zuckt ab und zu
  und schaut weg, wenn man sie lange in Ruhe lässt – bis du dich wieder bewegst.
- **Ströme** zwischen zwei Wolken zeigen eine Übergabe. Die Partikel fliessen immer **von dem, der gibt, zu dem, der bekommt**;
  ein kleiner Pfeil vor dem Ziel zeigt die Richtung. Je mehr Übergaben, desto dichter der Strom.
- Ein **Ring** um einen Menschen heisst Admin, eine **Welle** heisst gerade aktiv, **blass** heisst pausiert (Agent).
- **Bereiche** des Projekts (violett) liegen nah am Kern: Bugs, Spielideen, Story, KI-Aufträge, KI-Testspieler, Assets, Code,
  Builds, Umfragen, Chat, Audits, Testen, Übergaben, Testberichte und Changelog. Menschen und Agenten geben hinein, jeder Bereich
  fliesst ins Projekt. Ein Bereich erscheint, sobald im Zeitraum dort etwas passiert ist.
- Andere Projekte, an denen jemand mitarbeitet, liegen am Rand.

## Welche Ströme es gibt

| Strom | Von → zu |
|---|---|
| Aufträge | wer einen KI-Auftrag anlegt → KI-Aufträge → Agent oder zuständige Person |
| Ergebnisse | Agent → wer den Auftrag gegeben hat (sobald er geprüft oder erledigt ist) |
| meldet, zugewiesen | wer einen Bug meldet → Bugs → wer ihn bearbeitet |
| Ideen, schreibt, lädt hoch, testet … | Person → Bereich (Spielideen, Story, Assets, Testen …) |
| fliesst ein | Bereich → Projekt |
| Antworten | wer kommentiert → wer den Eintrag geschrieben hat |
| Erwähnungen | wer jemanden mit @ erwähnt → die erwähnte Person |
| delegiert, entwickelt | Person → KI (z. B. Claude), die für sie gearbeitet hat → Projekt; Stärke = KI-Stunden (Karte «An KI delegiert» der [Statistik](statistik)) |
| führt | Besitzer → sein Agent |
| arbeitet mit | Mensch → anderes Projekt, in dem er mitarbeitet |

## Bedienen

- **Zeitraum** oben wählen (7 Tage bis 1 Jahr). **Menschen, Agenten, Bereiche, Projekte** blendest du mit den Knöpfen ein und aus.
- **Antippen** einer Wolke zeigt rechts, was sie **gibt** und **bekommt**; alles andere wird blass. Nochmals antippen hebt das auf.
- **Ziehen** verschiebt eine Wolke; sie findet danach ihren Platz wieder.
- Mit der Maus über einem Strom siehst du, was und wie viel fliesst.

## Die Stimme

Mit **Stimme** (oder einem Tipp auf den Kern in der Mitte) erzählt die Entität, was gerade los ist: wie viele mit ihr arbeiten,
welcher Strom am stärksten ist und wer gerade wach ist. Ist eine Wolke ausgewählt, erzählt sie über diese. Während sie spricht,
bewegt sich die Figur, und ihre Stimme ist tief und langsam. Die Stimme kommt aus der **Sprachausgabe deines Browsers** – es geht nichts ins Netz, und sie spricht nur auf
Knopfdruck. Hat der Browser keine Sprachausgabe, ist der Knopf ausgegraut.

## Gut zu wissen

- Der Braingraph liest nur, was im Portal ohnehin steht; er ändert nichts. Jede Person mit Zugang zum Portal sieht ihn.
- Wer als KI-Konto gilt, legst du in der [Statistik](statistik) fest; diese Konten erscheinen als Agent.
- Wer «Bewegung reduzieren» im Betriebssystem eingestellt hat, bekommt einen ruhigeren Graphen.
