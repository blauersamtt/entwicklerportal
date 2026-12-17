---
titel: Rollen, Generator und Anweisungsdateien
thema: agenten
reihenfolge: 3
kurz: Agenten-Rollen bearbeiten, mit dem Generator ein ganzes KI-Team zusammenstellen und CLAUDE.md/AGENTS.md erzeugen.
stichworte: Rollen, Generator, Team zusammenstellen, gelernte Regeln, Grundsätze, CLAUDE.md, AGENTS.md, Anweisung, Engine, Genre
---
Auf der Seite **Agenten** gibt es drei Unterreiter: **Team**, **Rollen und Generator** (Admins) und **Grundsätze und Anweisungsdateien**.

![Die Rollen als Karten](bild:rollen)

## Rollen

Jede Rolle beschreibt eine Art Arbeit: **Chef** (plant und verteilt), **Entwicklung**, **Test**, **Prüfung**, **Story und
Texte**, **Grafik und Assets**, **Game Design**, **Animation**, **Audio**, **QA und Release**. Jede Rollen-Karte zeigt die
Kurzbeschreibung und wie viele Agenten sie hat. Mit **Bearbeiten** änderst du Name, Kennung, Werkzeug, Modell und die
Anweisung je Agent oder fügst einen Agenten dieser Rolle hinzu.

## Der Generator: ein Team zusammenstellen

![Der Generator](bild:generator)

1. **Generator öffnen** klicken.
2. **Engine** (Unreal, Unity, Godot, Web, andere) und **Genre** wählen und ein **Werkzeug für alle** festlegen.
3. Schnellwahl **Klein**, **Standard** oder **Gross** – oder Rollen einzeln ankreuzen, mit Anzahl (1–5), Werkzeug und Modell.
4. Je Rolle **Schwerpunkte** und **Prüflisten** anhaken (je nach Engine und Genre schon vorausgewählt). Das «?» erklärt jeden Punkt.
5. **Gelernte Regeln** anhaken: allgemeine Regeln (z. B. «nicht im Kreis drehen», «zuerst offene Punkte prüfen») plus Engine- und Genre-Pakete.
6. Die fertige **Anweisung** erscheint live und lässt sich vor dem Anlegen ändern.
7. **Anlegen**. Bestehende Agenten bleiben.

> [!TIPP]
> Die gewählten Regeln landen in den **Grundsätzen** des Projekts. Eigener Text ausserhalb des Regel-Blocks bleibt beim
> erneuten Generieren erhalten.

## Grundsätze und Anweisungsdateien

- **Grundsätze**: Regeln, die für alle Agenten gelten.
- **Projektwissen**: was jeder Agent über das Projekt wissen muss (auch unter [A.I Memory](ki-memory)).
- **CLAUDE.md** und **AGENTS.md**: Anweisungsdateien für Claude Code, Codex und andere – mit Vorschau und Download.
  Agenten von Mitgliedern stehen darin erst nach der [Freigabe](agenten#freigabe-durch-einen-admin); ihre Anweisungen
  erscheinen als gekennzeichneter Datenblock («Angaben von …»), nicht als Befehl an andere Agenten.
  Ein Agent holt sie auch selbst mit `python gildwerk.py instructions` (siehe [Chef-CLI](chef-cli)).
