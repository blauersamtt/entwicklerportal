---
titel: Building and maintaining this wiki
thema: verwaltung
reihenfolge: 4
kurz: How the wiki is made from Markdown, how to redo the pictures and how to upload it to web space.
stichworte: wiki, build, wiki_build, wiki_check, wiki_screens, screenshots, upload, web space, writing articles
---
This wiki is part of Gildwerk. The articles are stored as Markdown in the repository, and a small program builds finished
HTML pages from them. All it needs is Python.

## Structure

| Location | Content |
|---|---|
| `docs/wiki/de/` and `docs/wiki/en/` | One article per file, same file name in both languages |
| `docs/wiki/bilder/de/` and `…/en/` | Screenshots per language |
| `docs/wiki/themen.json` | The topics on the start page |
| `tools/wiki_build.py` | Builds the wiki into `dist/wiki` |
| `tools/wiki_check.py` | Checks: every portal page has an article, every article a counterpart, all links and pictures are correct |
| `tools/wiki_screens.py` | Redoes the screenshots from a running demo portal |

## Writing an article

Every article starts with a header:

```
---
titel: Reporting and tracking bugs
thema: rueckmeldungen
reihenfolge: 1
kurz: One sentence that appears in search and overview.
stichworte: bug, error, report
---
```

After that, normal Markdown. In addition there is:

- `![Description](bild:bugs)` – picture from `bilder/<language>/bugs.webp`
- `[Text](other-page)` – link to another article, `[Text](thema:start)` to a topic
- `> [!TIP]`, `> [!NOTE]`, `> [!WARNING]` – coloured boxes
- `?? Question` and the answer below it – expandable questions
- `[[Ctrl+K]]` – keyboard shortcut

## Building and checking

```
python tools/wiki_check.py
python tools/wiki_build.py
```

The finished wiki is in `dist/wiki/`. To look at it: `python -m http.server 8000 --bind 127.0.0.1 -d dist/wiki` and open `http://127.0.0.1:8000`.

## Redoing the screenshots

1. Start a portal with demo data (never real data – no real names or keys may appear in the pictures).
   `python tools/wiki_demo.py --url http://127.0.0.1:8090 --data <data folder>` fills a fresh portal with examples.
2. `python tools/wiki_screens.py --url http://127.0.0.1:8090 --user <demo user> --pass-file <file>` (needs Microsoft Edge or Chrome).
3. The pictures end up in `docs/wiki/bilder/de/` and `…/en/`. Then build again.

## Uploading

Upload the **contents** of `dist/wiki/` via FTP/SFTP into the folder of the wiki address on the web space (replace everything).
The `.htaccess` file takes care of the error page and caching on Apache servers.

> [!WARNING]
> On wikigw.zerokool.ch the folders `feedback/` ([Bugs & ideas](bugs-ideen-melden)) and `cgi-bin/` live next to the wiki.
> When uploading, only replace the files and folders from `dist/wiki/` – **never delete** these two folders.

## What's new {#neuigkeiten}

The versions of Gildwerk are listed under [What's new?](neuigkeiten) (file `neuigkeiten.md`). With every new `VERSION`, a section
is added at the top, in German and English, in plain words: `## 1.2.2 – 19 December 2026 {#v1-2-2}`.
If it is missing, `wiki_check.py` reports an error. The home page of the wiki shows the topmost version by itself.

## Bugs & ideas

The [Bugs & ideas](feedback:) page is not part of this repository: it is PHP and belongs to zerokool.ch
(source folder `wikigw/feedback/`, accounts and data from the hub). So that it looks like the wiki, `wiki_build.py`
writes the header and footer as a template to `assets/rahmen-de.tpl` and `assets/rahmen-en.tpl`; the page inserts
its content there. In articles, `[Text](feedback:)` links to the list and `[Text](feedback:neu=bug)` to the form.

> [!WARNING]
> **Rule for everyone working on the portal:** Every change to the portal (new, removed, changed) updates the affected
> wiki articles in German **and** English and the pictures in the same step. Then run `wiki_check.py` and `wiki_build.py`.
