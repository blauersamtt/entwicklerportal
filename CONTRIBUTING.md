# Mitarbeiten an Gildwerk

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
