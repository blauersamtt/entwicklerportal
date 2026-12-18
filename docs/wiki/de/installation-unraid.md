---
titel: Installation auf Unraid
thema: start
reihenfolge: 4
kurz: Gildwerk auf einem Unraid-Server mit der mitgelieferten Vorlage einrichten.
stichworte: Unraid, NAS, Vorlage, Template, appdata, Container
---
Auf Unraid läuft Gildwerk als Docker-Container. Eine fertige Vorlage liegt bei.

## Schritt für Schritt

1. **Dateien auf den Server holen** (Unraid-Terminal):
   ```
   cd /mnt/user/appdata
   git clone <Adresse des Gildwerk-Repositorys> gildwerk-src
   cd gildwerk-src
   docker build -f standalone/Dockerfile -t gildwerk:latest .
   ```
   Ohne `git`: die ZIP-Datei nach `/mnt/user/appdata/gildwerk-src` entpacken.
2. **Vorlage kopieren:**
   ```
   cp standalone/unraid-gildwerk.xml /boot/config/plugins/dockerMan/templates-user/
   ```
3. Im Unraid-Menü **Docker → Container hinzufügen** wählen und unter «Vorlage» **Gildwerk** auswählen.
4. Prüfen: **Web-Port** (8090), **Daten** (`/mnt/user/appdata/gildwerk`) und **Adresse** (z. B. `http://tower:8090` oder die IP des Servers). Dann **Anwenden**.
5. Beim Container auf das Symbol klicken → **Protokoll**. Dort steht der Einrichtungslink. Öffnen und dem [Einrichtungs-Assistenten](erster-start) folgen.

> [!TIPP]
> `99:100` ist auf Unraid `nobody:users`. Die Rechte im appdata-Ordner passen damit von selbst.

## Aktualisieren

Im Ordner `gildwerk-src` die neue Fassung holen (`git pull` oder neue ZIP entpacken), das Image neu bauen und den Container
in Unraid neu starten. Die Daten unter `appdata` bleiben erhalten.

## Umstieg von «entwicklerportal» {#umstieg}

Ältere Fassungen hiessen auf Unraid `entwicklerportal` (Image, Vorlage, Ordner `appdata/entwicklerportal`). So steigst du um,
ohne Daten zu verlieren:

1. Neues Image bauen und die neue Vorlage kopieren (Schritte 1 und 2 oben).
2. Container mit der Vorlage **Gildwerk** anlegen und bei **Daten** deinen **bisherigen** Ordner eintragen, z. B.
   `/mnt/user/appdata/entwicklerportal`. Gleicher Port wie bisher geht erst, wenn der alte Container gestoppt ist.
3. Alten Container stoppen, neuen starten, anmelden und prüfen. Erst dann den alten Container löschen.

Umgebungsvariablen wie `K9_URL` gelten weiter; `GILDWERK_URL` geht ebenso. Die Vorlage setzt unter den erweiterten
Einstellungen **Bindung** (`K9_HOST=0.0.0.0`); so lassen, sonst ist das Portal von aussen nicht erreichbar.
