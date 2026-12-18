---
titel: Installing on your own computer
thema: start
reihenfolge: 2
kurz: Start Gildwerk without Docker on Windows, macOS or Linux – step by step.
stichworte: install, Windows, Mac, Linux, Python, start.bat, local, port, systemd
---
Gildwerk is a single Python program. All you need is **Python 3.10 or newer** – no database, no Node, no extra packages.

## What you need

- A computer with Windows, macOS or Linux.
- Python version 3.10 or later (the server uses newer language features). This is how you check it in the Command Prompt (Windows) or in the Terminal (Mac, Linux):

```
python --version
```

> [!NOTE]
> If you get an error message, install Python from [python.org](https://www.python.org/downloads/). On Windows, be sure to tick
> **"Add python.exe to PATH"** during installation. On Linux the command is often `python3`.

## Step by step

1. **Download:** On the project page choose "Code → Download ZIP" and unzip the ZIP file, for example to `C:\Gildwerk`.
2. **Set the address:** Open the file `standalone/start.bat` (Windows) or `standalone/start.sh` (Mac, Linux) in a text editor.
   The important line is `K9_URL`: this is the address **your people** use to open the portal. The invitation links are built from it.
   - Only you on this computer: `http://localhost:8090` (the default) is fine. The portal is then reachable **only on this
     computer**, not from the network.
   - Others on the same network: your computer's address, e.g. `http://192.168.1.20:8090`. If `K9_URL` points to an address on
     the network, the portal is reachable on the network too.
3. **Start:** On Windows, double-click `standalone\start.bat`. On Mac and Linux, type `sh standalone/start.sh` in the Terminal.
4. A **setup link** (`…/#/einladung/…`) appears in the window. Open this link in your browser.
   The same link is also in the file `standalone/data/ERSTER-ADMIN.txt`.
5. The [setup wizard](erster-start) guides you through the admin account, name, logo and color.

The portal runs as long as the window is open. To stop it, press [[Ctrl+C]] or close the window.

## Allowing others on the network

A new portal is at first reachable **only on this computer** (`127.0.0.1`). The start window tells you at startup what
applies, e.g. «Erreichbar: nur auf diesem Rechner» (reachable only on this computer). To open it for others:

- Set `K9_URL` to the address the others type in (e.g. `http://192.168.1.20:8090`) and restart the portal. It is then
  reachable on the network too. Alternatively choose **Reachable on the network** under **Portal** in the
  [portal wizard](erster-start#portal-assistent) or set `K9_HOST=0.0.0.0`; both apply after the restart.
- In the computer's firewall, allow incoming connections on the port (default **8090**).

![Reachability in the portal wizard](bild:portal-erreichbarkeit)

> [!NOTE]
> Existing installations stay as they were: if `K9_URL` already points to an address on the network, the portal stays
> reachable on the network. Only if `K9_URL` is `localhost` and you still use the portal from the network, set
> `K9_HOST=0.0.0.0` after the update or choose **Reachable on the network** in the wizard.

> [!WARNING]
> The portal itself only speaks HTTP. If it should be reachable from the **internet**, put a reverse proxy with HTTPS in front of it
> (e.g. Caddy, Nginx Proxy Manager or a tunnel). More on this under [Security and permissions](sicherheit-rechte).

## Keeping it running permanently (Linux with systemd)

Create the file `/etc/systemd/system/gildwerk.service`:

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

Then run `sudo systemctl enable --now gildwerk`. `journalctl -u gildwerk` shows the setup link.

## Settings at startup {#einstellungen-beim-start}

| Variable | Meaning | Default |
|---|---|---|
| `K9_URL` | Address for your people, without a trailing slash | `http://localhost:8090` |
| `K9_PORT` | Port the portal listens on | `8090` |
| `K9_HOST` | Address the portal binds to: `127.0.0.1` = only this machine (e.g. behind a reverse proxy), `0.0.0.0` = reachable on the network. Takes precedence over the choice in the portal wizard | `127.0.0.1`; `0.0.0.0` if `K9_URL` points to another machine, and in a container |
| `K9_DATA` | Data folder (database, images, builds) | `data` next to `server.py` |
| `K9_NAME` | Name of the portal, as long as none is set in the portal | `Mein Projekt` |
| `K9_BUILDS` | Separate folder for build packages | `<data>/builds` |
| `K9_SENDMAIL` | Path to `sendmail` for invitations by email (optional) | – |
