---
titel: Assets
thema: entwicklung
reihenfolge: 4
kurz: Graphics, sounds, models and videos – four ways into the portal, with versions and approval.
stichworte: assets, graphics, image, sound, model, upload, version, approval, review, reject, curl, assets push
---
**Assets** holds all the game's files that are not code: images, sounds, 3D models, videos, packages. An asset is
identified by its **path** (e.g. `figuren/held.png`). If you upload the same path again, a **new version** is created.

![The assets with preview and versions](bild:assets)

> [!TIP]
> A new asset from scratch (concept images from all sides, approval, 3D model, import into the game) is made in the
> [asset workshop](asset-werkstatt): button **Workshop** at the top of the page.

## Four ways into the portal

| Way | For whom | How |
|---|---|---|
| **Browser** | everyone with write access | Drag files or whole folders into the drop area |
| **Interface** | scripts | `PUT api/assets/upload?path=…` with an API key |
| **Chief CLI** | developers | `python tools/gildwerk.py assets push <folder>` uploads only new and changed files |
| **Graphics agent** | AI agents | Upload with `review=1` – then stays on "to review" |

## Upload in the browser

1. Open **Assets**.
2. Drag files or a folder into the **Drag files here** area. Subfolders become part of the path.
3. Optionally choose a category and a note. Progress is shown per file.

## Versions and approval

- Each tile shows the versions with **‹ ›** (swipe on a phone), status, source, uploader and size.
- Versions uploaded by agents are set to **to review**. A person **approves** or **rejects** them (rejecting needs a comment).
- A few versions are kept per asset (default 4); the newest approved one is always kept.

> [!NOTE]
> Limits: default 200 MB per file (admins set this at the top in the explanation). A ZIP is stored as one asset, not unpacked.
> More about the tool: [Upload assets](werkzeug-assets).
