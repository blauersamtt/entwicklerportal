---
titel: Installing with Docker
thema: start
reihenfolge: 3
kurz: Start, back up and update Gildwerk as a Docker container with Docker Compose.
stichworte: Docker, Compose, container, volume, server, install
---
With Docker, Gildwerk runs sealed off in a container. This is handy on a server or NAS.

## What you need

- **Docker with Compose**: Docker Desktop on Windows and macOS, `docker` and `docker compose` on Linux.
- The Gildwerk files (download and unzip the ZIP, or fetch them with `git clone`).

## With Docker Compose (recommended)

1. Change into the `standalone` folder:
   ```
   cd gildwerk/standalone
   ```
2. In `docker-compose.yml`, set the `K9_URL` line to the address your people use to reach the portal,
   e.g. `http://192.168.1.20:8090`. For a different port, change the left side of `"8090:8090"` (e.g. `"9000:8090"`) and use the same port in `K9_URL`.
3. Build and start:
   ```
   docker compose up -d --build
   ```
4. Look up the setup link:
   ```
   docker compose logs portal
   ```
   Open the link in your browser and follow the [setup wizard](erster-start).

## Where is the data?

The database, images and builds are stored in the Docker volume `portal-data`. To back it up:

```
docker run --rm -v standalone_portal-data:/data -v "$PWD":/backup alpine tar czf /backup/portal-daten.tar.gz -C /data .
```

> [!NOTE]
> Prefer an ordinary folder instead of a volume? `docker-compose.yml` contains the variant with `./data`. Create the folder
> first and give it to the container user: `mkdir -p data && sudo chown 99:100 data`.

## Without Compose

```
docker build -f standalone/Dockerfile -t gildwerk:latest .
docker run -d --name gildwerk --restart unless-stopped -p 8090:8090 \
  -e K9_URL=http://192.168.1.20:8090 -v /path/to/data:/data gildwerk:latest
docker logs gildwerk
```

The container runs as user `99:100`; the data folder must be writable for it (`chown -R 99:100 /path/to/data`).

## Updating

```
git pull
docker compose up -d --build
```

The data in the volume is kept; the portal creates new tables by itself on startup. See also [Backing up and updating](sichern-aktualisieren).
