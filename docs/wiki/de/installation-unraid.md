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
   docker build -f standalone/Dockerfile -t entwicklerportal:latest .
   ```
   Ohne `git`: die ZIP-Datei nach `/mnt/user/appdata/gildwerk-src` entpacken.
2. **Vorlage kopieren:**
   ```
   cp standalone/unraid-entwicklerportal.xml /boot/config/plugins/dockerMan/templates-user/
   ```
3. Im Unraid-Menü **Docker → Container hinzufügen** wählen und unter «Vorlage» **Entwicklerportal** auswählen.
4. Prüfen: **Web-Port** (8090), **Daten** (`/mnt/user/appdata/entwicklerportal`) und **Adresse** (z. B. `http://tower:8090` oder die IP des Servers). Dann **Anwenden**.
5. Beim Container auf das Symbol klicken → **Protokoll**. Dort steht der Einrichtungslink. Öffnen und dem [Einrichtungs-Assistenten](erster-start) folgen.

> [!TIPP]
> `99:100` ist auf Unraid `nobody:users`. Die Rechte im appdata-Ordner passen damit von selbst.

## Aktualisieren

Im Ordner `gildwerk-src` die neue Fassung holen (`git pull` oder neue ZIP entpacken), das Image neu bauen und den Container
in Unraid neu starten. Die Daten unter `appdata` bleiben erhalten.
