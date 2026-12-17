# Werkzeug: Assets push

**Wofür:** Gleicht einen Ordner deines Spielprojekts mit der Seite **Assets** ab: Nur neue und geänderte Dateien
(Bilder, Töne, 3D-Modelle …) werden hochgeladen. Jede Datei behält im Portal ihre letzten Fassungen.

**Wer braucht es:** wer Assets baut – Menschen und Agenten. Kein Dienst, du startest es bei Bedarf.

## Benutzen

Im Terminal (Windows: Eingabeaufforderung). Erst ansehen, was passieren würde:

```
python ~/.gildwerk/werkzeuge/gildwerk.py assets push Assets/Figuren --kategorie Figuren --dry-run
```

Dann wirklich hochladen (ohne `--dry-run`). Weitere Optionen:

- `--prefix figuren` legt die Dateien im Portal unter diesem Pfad ab.
- `--review` setzt neue Fassungen auf «zu prüfen» (für Agenten: ein Mensch gibt frei).
- `assets list` zeigt alle Assets mit Fassung und Status.

Die Werkzeuge lesen Adresse und Schlüssel aus deinen Einstellungen (`~/.gildwerk/config.json`).

**Asset-Werkstatt:** Eine einzelne Datei geht als neue Fassung eines Werkstatt-Assets hoch – Konzeptbilder mit der Ansicht als
Bezeichnung, 3D-Modelle (FBX, GLB, OBJ) ohne:

```
python ~/.gildwerk/werkzeuge/gildwerk.py assets push vorne.png --werkstatt 12 --label vorne --job 34
python ~/.gildwerk/werkzeuge/gildwerk.py assets push anker.fbx --werkstatt 12 --job 35
```

Die Nummern stehen im Werkstatt-Auftrag. Mehr im Wiki-Artikel «Asset-Werkstatt».

## So siehst du, dass es läuft

1. Der Probelauf zeigt «würde hochladen (neu): …» für jede neue Datei.
2. Nach dem echten Lauf steht «hochgeladen (neu): … -> Fassung 1».
3. Seite **Assets**: die Dateien sind da; ein zweiter Lauf meldet «unverändert».

## Fehlerhilfe

| Was du siehst | Was tun |
|---|---|
| «zu gross, übersprungen» | Grenze des Portals; grosse Dateien anders ablegen oder die Grenze im Portal ändern lassen. |
| Datei wird übersprungen | Dateiendung ist im Portal nicht erlaubt (Liste auf der Seite Assets). |
| «Ordner nicht gefunden» | Pfad prüfen; relativ zum aktuellen Ordner des Terminals. |
| «Bitte GILDWERK_URL und GILDWERK_KEY setzen» | Einstellungen fehlen: `start-einrichten`. |

[Zurück zur Übersicht](../ANLEITUNG-WERKZEUGE.md)
