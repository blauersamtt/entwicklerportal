# Tool: assets push

**What for:** syncs a folder of your game project with the **Assets** page: only new and changed files (images, sounds,
3D models …) are uploaded. Every file keeps its last versions in the portal.

**Who needs it:** whoever builds assets – people and agents. Not a service; you start it when needed.

## Using it

In a terminal (Windows: Command Prompt). First see what would happen:

```
python ~/.gildwerk/werkzeuge/gildwerk.py assets push Assets/Characters --kategorie Characters --dry-run
```

Then upload for real (without `--dry-run`). More options:

- `--prefix characters` stores the files in the portal under this path.
- `--review` sets new versions to «to review» (for agents: a person releases them).
- `assets list` shows all assets with version and status.

The tools read address and key from your settings (`~/.gildwerk/config.json`).

**Asset workshop:** a single file goes up as a new version of a workshop asset – concept images with the view as label, 3D
models (FBX, GLB, OBJ) without:

```
python ~/.gildwerk/werkzeuge/gildwerk.py assets push vorne.png --werkstatt 12 --label vorne --job 34
python ~/.gildwerk/werkzeuge/gildwerk.py assets push anchor.fbx --werkstatt 12 --job 35
```

The numbers are in the workshop job. More in the wiki article "Asset workshop".

## How you can see that it runs

1. The dry run shows «wuerde hochladen (neu): …» (would upload, new) for every new file.
2. After the real run it shows «hochgeladen (neu): … -> Fassung 1» (uploaded, version 1).
3. **Assets** page: the files are there; a second run reports «unveraendert» (unchanged).

## Troubleshooting

| What you see | What to do |
|---|---|
| «zu gross, uebersprungen» (too big) | Limit of the portal; store big files elsewhere or have the limit changed in the portal. |
| File is skipped | Its file extension is not allowed in the portal (list on the Assets page). |
| «Ordner nicht gefunden» (folder not found) | Check the path; it is relative to the terminal's current folder. |
| «Bitte GILDWERK_URL und GILDWERK_KEY setzen» | Settings missing: `start-einrichten`. |

[Back to the overview](../TOOLS-GUIDE.md)
