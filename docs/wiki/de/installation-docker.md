---
titel: Installation mit Docker
thema: start
reihenfolge: 3
kurz: Gildwerk als Docker-Container mit Docker Compose starten, sichern und aktualisieren.
stichworte: Docker, Compose, Container, Volume, Server, installieren
---
Mit Docker läuft Gildwerk abgeschottet in einem Container. Das ist praktisch auf einem Server oder NAS.

## Was du brauchst

- **Docker mit Compose**: Docker Desktop auf Windows und macOS, `docker` und `docker compose` auf Linux.
- Die Dateien von Gildwerk (ZIP herunterladen und entpacken oder mit `git clone` holen).

## Mit Docker Compose (empfohlen)

1. In den Ordner `standalone` wechseln:
   ```
   cd gildwerk/standalone
   ```
2. In `docker-compose.yml` die Zeile `K9_URL` auf die Adresse setzen, unter der deine Leute das Portal erreichen,
   z. B. `http://192.168.1.20:8090`. Für einen anderen Port links in `"8090:8090"` ändern (z. B. `"9000:8090"`) und in `K9_URL` denselben Port nennen.
   `K9_HOST` im Container nicht ändern (`0.0.0.0`, steht so im Image und in `docker-compose.yml`). Soll das Portal nur auf diesem Rechner erreichbar sein,
   den Port so freigeben: `"127.0.0.1:8090:8090"`.
3. Bauen und starten:
   ```
   docker compose up -d --build
   ```
4. Den Einrichtungslink ansehen:
   ```
   docker compose logs portal
   ```
   Den Link im Browser öffnen und dem [Einrichtungs-Assistenten](erster-start) folgen.

## Wo liegen die Daten?

Datenbank, Bilder und Builds liegen im Docker-Volume `portal-data`. Sichern geht so:

```
docker run --rm -v standalone_portal-data:/data -v "$PWD":/backup alpine tar czf /backup/portal-daten.tar.gz -C /data .
```

> [!HINWEIS]
> Lieber ein gewöhnlicher Ordner statt Volume? In `docker-compose.yml` steht die Variante mit `./data`. Den Ordner vorher
> anlegen und dem Container-Benutzer geben: `mkdir -p data && sudo chown 99:100 data`.

## Ohne Compose

```
docker build -f standalone/Dockerfile -t gildwerk:latest .
docker run -d --name gildwerk --restart unless-stopped -p 8090:8090 \
  -e K9_URL=http://192.168.1.20:8090 -v /pfad/zu/daten:/data gildwerk:latest
docker logs gildwerk
```

Der Container läuft als Benutzer `99:100`; der Datenordner muss für ihn beschreibbar sein (`chown -R 99:100 /pfad/zu/daten`).

## Aktualisieren

```
git pull
docker compose up -d --build
```

Die Daten im Volume bleiben erhalten; neue Tabellen legt das Portal beim Start selbst an. Siehe auch [Sichern und aktualisieren](sichern-aktualisieren).

## Umstieg von «entwicklerportal» {#umstieg}

Ältere Fassungen hiessen `entwicklerportal` (Image und Container). Mit Compose bleibt das Volume `portal-data` gleich, die
Daten bleiben also erhalten: `docker compose up -d --build` startet den neuen Container `gildwerk`; danach den alten einmal
entfernen (`docker rm -f entwicklerportal`). Ohne Compose den neuen Container mit **demselben** Datenordner starten
(`-v /pfad/zu/daten:/data`). Umgebungsvariablen wie `K9_URL` gelten weiter; `GILDWERK_URL` geht ebenso.
