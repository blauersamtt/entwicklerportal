---
titel: Dieses Wiki bauen und pflegen
thema: verwaltung
reihenfolge: 4
kurz: Wie das Wiki aus Markdown entsteht, wie man Bilder neu macht und es auf einen Webspace lädt.
stichworte: Wiki, bauen, wiki_build, wiki_check, wiki_screens, Bildschirmfotos, hochladen, Webspace, Artikel schreiben
---
Dieses Wiki ist Teil von Gildwerk. Die Artikel liegen als Markdown im Repository, ein kleines Programm baut daraus fertige
HTML-Seiten. Es braucht nur Python.

## Aufbau

| Ort | Inhalt |
|---|---|
| `docs/wiki/de/` und `docs/wiki/en/` | Ein Artikel je Datei, gleicher Dateiname in beiden Sprachen |
| `docs/wiki/bilder/de/` und `…/en/` | Bildschirmfotos je Sprache |
| `docs/wiki/themen.json` | Die Themen der Startseite |
| `tools/wiki_build.py` | Baut das Wiki nach `dist/wiki` |
| `tools/wiki_check.py` | Prüft: jede Portal-Seite hat einen Artikel, jeder Artikel ein Gegenstück, alle Links und Bilder stimmen |
| `tools/wiki_screens.py` | Macht die Bildschirmfotos neu aus einem laufenden Demo-Portal |

## Einen Artikel schreiben

Jeder Artikel beginnt mit einem Kopf:

```
---
titel: Bugs melden und verfolgen
thema: rueckmeldungen
reihenfolge: 1
kurz: Ein Satz, der in Suche und Übersicht erscheint.
stichworte: Bug, Fehler, melden
---
```

Danach normales Markdown. Zusätzlich gibt es:

- `![Beschreibung](bild:bugs)` – Bild aus `bilder/<sprache>/bugs.webp`
- `[Text](andere-seite)` – Link auf einen anderen Artikel, `[Text](thema:start)` auf ein Thema
- `> [!TIPP]`, `> [!HINWEIS]`, `> [!WARNUNG]` – farbige Kästen
- `?? Frage` und darunter die Antwort – aufklappbare Fragen
- `[[Strg+K]]` – Tastenkürzel

## Bauen und prüfen

```
python tools/wiki_check.py
python tools/wiki_build.py
```

Das fertige Wiki liegt in `dist/wiki/`. Zum Anschauen: `python -m http.server 8000 --bind 127.0.0.1 -d dist/wiki` und `http://127.0.0.1:8000` öffnen.

## Bildschirmfotos neu machen

1. Ein Portal mit Demodaten starten (nie echte Daten – auf den Bildern dürfen keine echten Namen oder Schlüssel stehen).
   `python tools/wiki_demo.py --url http://127.0.0.1:8090 --data <Datenordner>` füllt ein frisches Portal mit Beispielen.
2. `python tools/wiki_screens.py --url http://127.0.0.1:8090 --user <Demo-Benutzer> --pass-file <Datei>` (braucht Microsoft Edge oder Chrome).
3. Die Bilder landen in `docs/wiki/bilder/de/` und `…/en/`. Danach neu bauen.

## Hochladen

Den **Inhalt** von `dist/wiki/` per FTP/SFTP in den Ordner der Wiki-Adresse auf dem Webspace laden (alles ersetzen).
Die Datei `.htaccess` sorgt auf Apache-Servern für die Fehlerseite und die Zwischenspeicherung.

> [!WARNUNG]
> Auf wikigw.zerokool.ch liegen neben dem Wiki die Ordner `feedback/` ([Bugs & Ideen](bugs-ideen-melden)) und `cgi-bin/`.
> Beim Hochladen nur die Dateien und Ordner aus `dist/wiki/` ersetzen – diese beiden Ordner **nie löschen**.

## Was ist neu {#neuigkeiten}

Die Versionen von Gildwerk stehen unter [Was ist neu?](neuigkeiten) (Datei `neuigkeiten.md`). Bei jeder neuen `VERSION` kommt
zuoberst ein Abschnitt dazu, auf Deutsch und Englisch, in einfachen Worten: `## 1.2.2 – 19. Dezember 2026 {#v1-2-2}`.
Fehlt er, meldet `wiki_check.py` einen Fehler. Die Startseite des Wikis zeigt die oberste Version von selbst.

## Bugs & Ideen

Die Seite [Bugs & Ideen](feedback:) ist kein Teil dieses Repositorys: Sie ist PHP und gehört zu zerokool.ch
(Quellordner `wikigw/feedback/`, Konten und Daten vom Hub). Damit sie gleich aussieht wie das Wiki, schreibt
`wiki_build.py` Kopf und Fuss als Vorlage nach `assets/rahmen-de.tpl` und `assets/rahmen-en.tpl`; die Seite setzt
ihren Inhalt dort ein. In Artikeln verlinkt `[Text](feedback:)` die Liste und `[Text](feedback:neu=bug)` das Formular.

> [!WARNUNG]
> **Regel für alle, die am Portal arbeiten:** Jede Änderung am Portal (neu, entfernt, geändert) aktualisiert im selben
> Arbeitsgang die betroffenen Wiki-Artikel auf Deutsch **und** Englisch und die Bilder. Danach `wiki_check.py` und `wiki_build.py` laufen lassen.
