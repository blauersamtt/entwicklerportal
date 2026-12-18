# Contributing to Gildwerk

Thanks for helping! **Bugs and ideas without code?** Report them under [Bugs & ideas](https://wikigw.zerokool.ch/feedback/?lang=en)
in the wiki ([Deutsch](https://wikigw.zerokool.ch/feedback/)).

For code, the essentials in short:

1. **Keep changes small and clear.** The server stays a single file using only the Python standard library; the interface
   needs no build step.
2. **Bilingual.** Every visible text goes through `T('…')` and gets its English version in `static/lang-en.js`.
   German uses Swiss spelling («ss»).
3. **Check before submitting:**
   ```
   python -c "import ast; ast.parse(open('server.py', encoding='utf-8').read())"
   node --check static/app.js
   python tools/wiki_check.py
   ```
4. **Keep the wiki up to date.** Every change to the portal (new, removed, changed) updates the affected wiki articles in
   German **and** English (`docs/wiki/de/`, `docs/wiki/en/`) and the screenshots (`tools/wiki_screens.py`, demo data only)
   in the same step. Then run `python tools/wiki_build.py`. How articles are structured is described in the wiki article
   «Building and maintaining this wiki» (`docs/wiki/en/wiki-pflegen.md`).
5. **No secrets.** No passwords, keys or tokens in code, commits, images or the wiki.

By contributing, you agree that your contribution is licensed under the project's licence (AGPL-3.0).

---

## Deutsch

### Mitarbeiten an Gildwerk

Danke fürs Mitmachen! Kurz das Wichtigste:

1. **Klein und verständlich ändern.** Der Server bleibt eine Datei mit nur der Python-Standardbibliothek; die Oberfläche
   braucht keinen Build-Schritt.
2. **Zweisprachig.** Jeder sichtbare Text läuft über `T('…')` und bekommt in `static/lang-en.js` seine englische Fassung.
   Deutsch mit Schweizer Rechtschreibung («ss»).
3. **Prüfen vor dem Einreichen:**
   ```
   python -c "import ast; ast.parse(open('server.py', encoding='utf-8').read())"
   node --check static/app.js
   python tools/wiki_check.py
   ```
4. **Wiki nachführen.** Jede Änderung am Portal (neu, entfernt, geändert) aktualisiert im selben Arbeitsgang die
   betroffenen Wiki-Artikel auf Deutsch **und** Englisch (`docs/wiki/de/`, `docs/wiki/en/`) und die Bilder
   (`tools/wiki_screens.py`, nur Demodaten). Danach `python tools/wiki_build.py`. Wie Artikel aufgebaut sind, steht im
   Wiki-Artikel «Dieses Wiki bauen und pflegen» (`docs/wiki/de/wiki-pflegen.md`).
5. **Keine Geheimnisse.** Keine Passwörter, Schlüssel oder Tokens in Code, Commits, Bildern oder Wiki.

Mit einem Beitrag stimmst du zu, dass er unter der Lizenz des Projekts (AGPL-3.0) steht.
