---
titel: Installation auf dem eigenen Rechner
thema: start
reihenfolge: 2
kurz: Gildwerk ohne Docker auf Windows, macOS oder Linux starten – Schritt für Schritt.
stichworte: installieren, Windows, Mac, Linux, Python, start.bat, lokal, Port, systemd
---
Gildwerk ist ein einziges Python-Programm. Du brauchst nur **Python 3.10 oder neuer** – keine Datenbank, kein Node, keine Zusatzpakete.

## Was du brauchst

- Einen Rechner mit Windows, macOS oder Linux.
- Python ab Version 3.10 (der Server nutzt neuere Sprachmittel). So prüfst du es in der Eingabeaufforderung (Windows) oder im Terminal (Mac, Linux):

```
python --version
```

> [!HINWEIS]
> Kommt eine Fehlermeldung, installiere Python von [python.org](https://www.python.org/downloads/). Unter Windows beim
> Installieren unbedingt **«Add python.exe to PATH»** ankreuzen. Unter Linux heisst der Befehl oft `python3`.

## Schritt für Schritt

1. **Herunterladen:** Auf der Projektseite «Code → Download ZIP» wählen und die ZIP-Datei entpacken, zum Beispiel nach `C:\Gildwerk`.
2. **Adresse einstellen:** Die Datei `standalone/start.bat` (Windows) bzw. `standalone/start.sh` (Mac, Linux) mit einem Texteditor öffnen.
   Wichtig ist die Zeile `K9_URL`: Das ist die Adresse, unter der **deine Leute** das Portal öffnen. Daraus entstehen die Einladungslinks.
   - Nur du auf diesem Rechner: `http://localhost:8090` (Vorgabe) passt.
   - Andere im selben Netz: die Adresse deines Rechners, z. B. `http://192.168.1.20:8090`.
3. **Starten:** Unter Windows `standalone\start.bat` doppelklicken. Auf Mac und Linux im Terminal `sh standalone/start.sh` eingeben.
4. Im Fenster erscheint ein **Einrichtungslink** (`…/#/einladung/…`). Diesen Link im Browser öffnen.
   Derselbe Link steht auch in der Datei `standalone/data/ERSTER-ADMIN.txt`.
5. Der [Einrichtungs-Assistent](erster-start) führt dich durch Admin-Konto, Name, Logo und Farbe.

Das Portal läuft, solange das Fenster offen ist. Beenden mit [[Strg+C]] oder das Fenster schliessen.

## Andere im Netz zulassen

- In der Firewall des Rechners den Port (Vorgabe **8090**) für eingehende Verbindungen freigeben.
- `K9_URL` auf die Adresse setzen, die die anderen eintippen, und das Portal neu starten.

> [!WARNUNG]
> Das Portal spricht selbst nur HTTP. Soll es aus dem **Internet** erreichbar sein, gehört ein Reverse-Proxy mit HTTPS davor
> (z. B. Caddy, Nginx Proxy Manager oder ein Tunnel). Mehr dazu unter [Sicherheit und Rechte](sicherheit-rechte).

## Dauerhaft laufen lassen (Linux mit systemd)

Lege die Datei `/etc/systemd/system/gildwerk.service` an:

```
[Unit]
Description=Gildwerk
After=network.target

[Service]
User=portal
WorkingDirectory=/opt/gildwerk
Environment=K9_URL=http://192.168.1.20:8090
Environment=K9_DATA=/var/lib/gildwerk
ExecStart=/usr/bin/python3 /opt/gildwerk/server.py
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Danach `sudo systemctl enable --now gildwerk`. Den Einrichtungslink zeigt `journalctl -u gildwerk`.

## Einstellungen beim Start

| Variable | Bedeutung | Vorgabe |
|---|---|---|
| `K9_URL` | Adresse für die Leute, ohne Schrägstrich am Ende | `http://localhost:8090` |
| `K9_PORT` | Port, auf dem das Portal lauscht | `8090` |
| `K9_HOST` | Adresse, an die sich das Portal bindet: `127.0.0.1` = nur dieser Rechner (z. B. hinter einem Reverse-Proxy), `0.0.0.0` = im Netz erreichbar | `0.0.0.0` |
| `K9_DATA` | Datenordner (Datenbank, Bilder, Builds) | `data` neben `server.py` |
| `K9_NAME` | Name des Portals, solange im Portal keiner eingestellt ist | `Mein Projekt` |
| `K9_BUILDS` | Eigener Ordner für Build-Pakete | `<Daten>/builds` |
| `K9_SENDMAIL` | Pfad zu `sendmail` für Einladungen per E-Mail (freiwillig) | – |
