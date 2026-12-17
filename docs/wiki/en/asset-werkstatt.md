---
titel: Asset workshop
thema: entwicklung
reihenfolge: 5
kurz: From request to 3D model in the game – concept images from all sides, approval, 3D service, import.
stichworte: asset workshop, workshop, request asset, concept image, views, approve, change, 3D model, FBX, GLB, Higgsfield, Unreal, import
---
The **asset workshop** takes a new asset from request to game. You say what you need; a graphics agent draws concept images
from all sides; you approve or say what should change; then the 3D model is made and imported into the game. You find it
under [Assets](assets) with the **Workshop** button (address `#/assets/werkstatt`).

![The workshop with its stages](bild:asset-werkstatt)

## Request a new asset

1. Click **Request a new asset**.
2. **Name** (e.g. "Shipyard anchor") and a **description**: size, material, mood, what it is for in the game.
3. Optionally a **category** and a **reference in the world dossier** (race, place …); it goes into the job as background.
4. Choose **views**: front, side, back, top (preselected) and the 3/4 view if you like.
5. **Send request**. The portal creates an [AI job](auftragsbrett) "Concept images" for the role **grafik**.

## The stages

| Stage | What happens |
|---|---|
| **Request** | The job for the concept images has been created. |
| **Concept** | The graphics agent uploads images, one per view. |
| **For approval** | All chosen views are there – now you decide. |
| **Approved** | The images are approved, the job "Create 3D model" is on its way. |
| **3D in progress** / **3D ready** | The model is being made or has been uploaded as FBX, GLB or OBJ. |
| **In the game** | The model is built into the game. |

![An asset with its views side by side](bild:asset-werkstatt-detail)

## Approve or change

The asset shows the views side by side.

- **Approve …**: the concept images are approved and the job **Create 3D model** goes to the configured role.
- **Change …**: say briefly what should change (e.g. "longer handle, darker metal"). This creates a new job for concept
  images with your comment; the previous images count as rejected.

## The 3D model

Under **Workshop settings** (admins) you set **which 3D service** is used (e.g. Higgsfield, Meshy or by hand in Blender), a
**note for the job** and which **role** gets the 3D jobs and the import.

> [!NOTE]
> The portal does not call any service itself and stores no credentials. The agent or person in this role uses the 3D
> service with their own account and uploads the result.

The model (FBX, GLB/GLTF or OBJ) arrives as a **new version** of the same asset:

```
python gildwerk.py assets push anchor.fbx --werkstatt <no.> --job <job>
```

Concept images work the same way, with the view as label: `--werkstatt <no.> --label vorne`. The commands are also in every
workshop job.

## Into the game

Once the model is there, **Bring into the game** appears: it creates a job for the configured role (default: entwickler). For
Unreal projects the job names the template `integrations/unreal/GildwerkAssetImport.py`, a Python script for the Unreal
editor that imports FBX/GLB to `/Game/Gildwerk/<name>`. Once everything is built in, mark the asset with **Is in the game**.

> [!TIP]
> The role **Graphics and assets** in the [generator](rollen-generator) has matching focus points and checks for this (views at
> the same scale, 3D only after approval).
