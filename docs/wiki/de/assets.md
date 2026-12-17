---
titel: Assets
thema: entwicklung
reihenfolge: 4
kurz: Grafiken, Töne, Modelle und Videos – vier Wege ins Portal, mit Fassungen und Freigabe.
stichworte: Assets, Grafik, Bild, Ton, Modell, hochladen, Fassung, Freigabe, prüfen, ablehnen, curl, assets push
---
Unter **Assets** liegen alle Dateien des Spiels, die nicht Code sind: Bilder, Töne, 3D-Modelle, Videos, Pakete. Ein Asset ist
durch seinen **Pfad** bestimmt (z. B. `figuren/held.png`). Lädst du denselben Pfad nochmals hoch, entsteht eine **neue Fassung**.

![Die Assets mit Vorschau und Fassungen](bild:assets)

> [!TIPP]
> Ein neues Asset von Grund auf (Konzeptbilder von allen Seiten, Freigabe, 3D-Modell, Import ins Spiel) entsteht in der
> [Asset-Werkstatt](asset-werkstatt): Knopf **Werkstatt** oben auf der Seite.

## Vier Wege ins Portal

| Weg | Für wen | Wie |
|---|---|---|
| **Browser** | alle mit Schreibrecht | Dateien oder ganze Ordner ins Ablagefeld ziehen |
| **Schnittstelle** | Skripte | `PUT api/assets/upload?path=…` mit API-Schlüssel |
| **Chef-CLI** | Entwickler | `python tools/gildwerk.py assets push <Ordner>` lädt nur Neues und Geändertes |
| **Grafik-Agent** | KI-Agenten | Upload mit `review=1` – steht danach auf «zu prüfen» |

## Im Browser hochladen

1. **Assets** öffnen.
2. Dateien oder einen Ordner in das Feld **Hierher ziehen** ziehen. Unterordner werden zum Pfad.
3. Optional Kategorie und Notiz wählen. Der Fortschritt erscheint je Datei.

## Fassungen und Freigabe

- Jede Kachel zeigt die Fassungen mit **‹ ›** (am Handy wischen), Status, Quelle, Uploader und Grösse.
- Von Agenten hochgeladene Fassungen stehen auf **zu prüfen**. Ein Mensch gibt sie **frei** oder **lehnt ab** (Ablehnen braucht einen Kommentar).
- Es bleiben je Asset einige Fassungen (Vorgabe 4); die neuste freigegebene bleibt immer erhalten.

> [!HINWEIS]
> Grenzen: Vorgabe 200 MB je Datei (Admins stellen das oben in der Erklärung ein). Ein ZIP wird als ein Asset abgelegt, nicht entpackt.
> Mehr zum Werkzeug: [Assets hochladen](werkzeug-assets).
