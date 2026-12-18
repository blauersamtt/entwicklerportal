---
titel: Gesamtbild
thema: rueckmeldungen
reihenfolge: 3
kurz: Eine KI fasst alles zusammen: Was läuft, was ist offen, was kommt als Nächstes, wo gibt es Widersprüche?
stichworte: Gesamtbild, Lagebild, Zusammenfassung, Analyse, Widerspruch, Doppelt, zu klären, nächste Schritte
---
Das **Gesamtbild** liest alles, was im Projekt steht – Bugs, Ideen, Team-Aufgaben, KI-Aufträge, Leistungsheft, Story und
Testberichte – und schreibt daraus eine Zusammenfassung. Geschrieben wird es von einem KI-Agenten mit der Rolle **Chef**.

![Das Gesamtbild mit Zusammenfassung und Reitern](bild:gesamtbild)

## Pflicht: einen Agenten verbinden {#verbinden}

Ohne verbundenen Agenten ist **Neu analysieren** gesperrt; die Seite zeigt dann die Karte **Agent verbinden – Pflicht für das
Gesamtbild** mit zwei Wegen:

![Die Karte «Agent verbinden» beim Gesamtbild](bild:gesamtbild-verbinden)

- **(a) KI-Abo über die Kommandozeile**: `python tools/gildwerk_gesamtbild.py --dauernd --cmd "claude -p"` (oder mit Codex `--cmd "codex exec -"`).
- **(b) API-Schlüssel**: Schlüssel in der Umgebung setzen und `python tools/gildwerk_gesamtbild.py --dauernd --api anthropic`
  (oder `--api openai`). Modell wählen mit `--modell`. Der Schlüssel bleibt auf deinem Rechner – siehe [Abo oder API-Schlüssel?](abo-oder-api).

Verbunden ist, wer sich in den letzten zehn Minuten gemeldet hat: die [Gesamtbild-Wache](werkzeug-gesamtbild) (meldet sich
jede Minute) oder ein freigegebener Agent mit der Rolle **Chef**, der online ist. Oben steht dann grün
**verbunden: <Name>, zuletzt gesehen vor …**. Admins können mit **Trotzdem vormerken** einen Auftrag anlegen, der wartet,
bis ein Agent kommt.

**Dritter Weg: direkt aus dem Portal lesen.** Ein Werkzeug, das das Gesamtbild per `server.py --claude …` (über SSH) oder mit einem
Schlüssel liest oder schreibt, gilt ebenfalls als verbunden – jedes Lesen zählt als Lebenszeichen. Auch eine Analyse des
Claude-Kontos, die jünger als 26 Stunden ist, reicht. Die Zeile oben endet dann mit **liest direkt aus dem Portal**. Auf diesem Weg
legt **Neu analysieren** keinen KI-Auftrag an, sondern merkt nur die Anfrage vor; das Werkzeug sieht sie beim nächsten Lesen.
Die Wache erscheint unter den [eingebauten Verbindungen](agenten-uebersicht#eingebaut).

## Zeitplan: wie oft analysiert wird {#zeitplan}

![Der Zeitplan des Gesamtbilds](bild:gesamtbild-zeitplan)

Admins legen fest, wie oft die Wache das Portal ansieht: **nur auf Knopfdruck**, **alle N Stunden** (1, 2, 4, 6, 12 oder 24),
**täglich um …** oder **werktags um …** (mit Uhrzeit und Zeitzone). Ist es so weit, legt das Portal den Auftrag selbst an –
nie doppelt, solange einer offen ist, und nur, wenn ein Agent verbunden ist. Die Karte zeigt **Nächste Analyse** und
**Letzte**. Jede Analyse kostet KI-Nutzung.

## Ein neues Gesamtbild anfordern

1. **Gesamtbild** öffnen und **Neu analysieren** klicken (geht nur mit verbundenem Agenten, siehe oben).
2. Das Portal legt einen [KI-Auftrag](auftragsbrett) für die Rolle **Chef** an.
3. Ein verbundener Chef-Agent (oder das Werkzeug [Gesamtbild-Wache](werkzeug-gesamtbild)) holt ihn ab und liefert die Analyse.
4. Die Seite zeigt das neue Gesamtbild, sobald es da ist.

## Was du siehst

- Oben die **Zusammenfassung** der KI, darunter das Zahlen-Lagebild.
- Reiter: **Zu klären**, **In Arbeit**, **Noch offen**, **Nächste Schritte**, **Erledigt**, **Doppelt** und **Direkt aus dem Portal**.
- **Zu klären** zeigt Widersprüche und Vergessenes, jeweils mit der Frage «Was gilt nun?». Daraus entstehen [Team-Aufgaben](aufgaben).
- **Doppelt** schlägt Bugs oder Ideen vor, die zusammengehören. Zusammenführen geht einzeln oder für alle.

> [!HINWEIS]
> Wer das Gesamtbild sehen und anfordern darf, legt die [Teamrolle](teamrollen) fest (Seite «Gesamtbild»: lesen oder bearbeiten).
