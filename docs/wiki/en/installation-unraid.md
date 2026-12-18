---
titel: Installing on Unraid
thema: start
reihenfolge: 4
kurz: Set up Gildwerk on an Unraid server with the included template.
stichworte: Unraid, NAS, template, appdata, container
---
On Unraid, Gildwerk runs as a Docker container. A ready-made template is included.

## Step by step

1. **Get the files onto the server** (Unraid terminal):
   ```
   cd /mnt/user/appdata
   git clone <address of the Gildwerk repository> gildwerk-src
   cd gildwerk-src
   docker build -f standalone/Dockerfile -t gildwerk:latest .
   ```
   Without `git`: unzip the ZIP file to `/mnt/user/appdata/gildwerk-src`.
2. **Copy the template:**
   ```
   cp standalone/unraid-gildwerk.xml /boot/config/plugins/dockerMan/templates-user/
   ```
3. In the Unraid menu choose **Docker → Add Container** and select **Gildwerk** under "Template".
4. Check: **Web port** (8090), **Data** (`/mnt/user/appdata/gildwerk`) and **Address** (e.g. `http://tower:8090` or the server's IP). Then **Apply**.
5. Click the container's icon → **Logs**. The setup link is shown there. Open it and follow the [setup wizard](erster-start).

> [!TIP]
> On Unraid, `99:100` is `nobody:users`. This means the permissions in the appdata folder fit automatically.

## Updating

In the `gildwerk-src` folder, fetch the new version (`git pull` or unzip the new ZIP), rebuild the image and restart the container
in Unraid. The data under `appdata` is kept.

## Moving from "entwicklerportal" {#umstieg}

Older versions were called `entwicklerportal` on Unraid (image, template, folder `appdata/entwicklerportal`). To move without
losing data:

1. Build the new image and copy the new template (steps 1 and 2 above).
2. Create a container from the **Gildwerk** template and enter your **existing** folder as **Data**, e.g.
   `/mnt/user/appdata/entwicklerportal`. The same port only works once the old container is stopped.
3. Stop the old container, start the new one, sign in and check. Only then delete the old container.

Environment variables such as `K9_URL` keep working; `GILDWERK_URL` works too. The template sets **Bindung** (binding,
`K9_HOST=0.0.0.0`) under the advanced settings; leave it like that, otherwise the portal cannot be reached from outside.
