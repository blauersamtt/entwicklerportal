# Gildwerk – Vorlage: 3D-Modell aus der Asset-Werkstatt in Unreal importieren (Python-Editor-Skript)
# Gildwerk – template: import a 3D model from the asset workshop into Unreal (Python editor script)
#
# VORLAGE, kein fertiges Werkzeug. Voraussetzung: Plugin «Python Editor Script Plugin» ist aktiv.
# Aufruf im Unreal-Editor: Tools › Execute Python Script … oder in der Python-Konsole:
#   py "C:/Pfad/GildwerkAssetImport.py" "C:/Downloads/amboss.fbx" Amboss
# Ergebnis: /Game/Gildwerk/<Name>/<Datei>. Massstab, Ausrichtung und Materialien danach im Editor pruefen.
#
# TEMPLATE, not a finished tool. Needs the "Python Editor Script Plugin". Run in the editor:
#   py "C:/path/GildwerkAssetImport.py" "C:/Downloads/anvil.fbx" Anvil
# Result: /Game/Gildwerk/<Name>/<file>. Check scale, orientation and materials in the editor afterwards.
#
# Die Datei holst du vorher aus dem Portal (Assets › Werkstatt › 3D-Modelle) oder mit
#   GET <Portal>/api/assets/file/<Fassung>?download=1  (Kopfzeile X-Api-Key: <dein Agenten-Schluessel>)
# Keine Schluessel in dieses Skript schreiben.
import os
import re
import sys

try:
    import unreal  # nur im Unreal-Editor vorhanden
except ImportError:  # ausserhalb des Editors: nur erklaeren
    unreal = None

ZIEL = "/Game/Gildwerk"
ENDUNGEN = (".fbx", ".obj", ".glb", ".gltf")


def ziel_name(name):
    """Ordnername in Unreal: nur Buchstaben, Ziffern und Unterstrich."""
    return re.sub(r"[^A-Za-z0-9_]+", "_", name).strip("_") or "Asset"


def importieren(datei, name):
    if os.path.splitext(datei)[1].lower() not in ENDUNGEN:
        raise SystemExit("Nur %s." % ", ".join(ENDUNGEN))
    if not os.path.isfile(datei):
        raise SystemExit("Datei nicht gefunden: %s" % datei)
    ziel = "%s/%s" % (ZIEL, ziel_name(name))
    task = unreal.AssetImportTask()
    task.filename = datei
    task.destination_path = ziel
    task.automated = True       # keine Rueckfragen
    task.replace_existing = True  # neue Fassung ersetzt die alte
    task.save = True
    if datei.lower().endswith(".fbx"):
        opts = unreal.FbxImportUI()
        opts.import_mesh = True
        opts.import_materials = True
        opts.import_textures = True
        opts.import_as_skeletal = False  # Figuren mit Skelett: hier True setzen
        task.options = opts
    unreal.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
    for p in task.imported_object_paths or []:
        unreal.log("Gildwerk: importiert %s" % p)
    return ziel


if __name__ == "__main__":
    if unreal is None:
        print(__doc__ or "Dieses Skript laeuft nur im Unreal-Editor (Python Editor Script Plugin).")
        print("This script only runs inside the Unreal editor (Python Editor Script Plugin).")
        sys.exit(0)
    if len(sys.argv) < 3:
        unreal.log_warning("Aufruf: py GildwerkAssetImport.py <Datei.fbx> <Name>")
    else:
        unreal.log("Gildwerk: Ziel %s" % importieren(sys.argv[1], sys.argv[2]))
