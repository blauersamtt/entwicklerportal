---
titel: Asset-Werkstatt
thema: entwicklung
reihenfolge: 5
kurz: Vom Wunsch zum 3D-Modell im Spiel – Konzeptbilder von allen Seiten, Freigabe, 3D-Dienst, Import.
stichworte: Asset-Werkstatt, Werkstatt, Asset wünschen, Konzeptbild, Ansichten, freigeben, ändern, 3D-Modell, FBX, GLB, Higgsfield, Unreal, Import
---
Die **Asset-Werkstatt** bringt ein neues Asset vom Wunsch bis ins Spiel. Du sagst, was du brauchst; ein Grafik-Agent zeichnet
Konzeptbilder von allen Seiten; du gibst frei oder sagst, was sich ändern soll; danach entsteht das 3D-Modell und wird ins
Spiel importiert. Du findest sie unter [Assets](assets) mit dem Knopf **Werkstatt** (Adresse `#/assets/werkstatt`).

![Die Werkstatt mit ihren Stufen](bild:asset-werkstatt)

## Ein neues Asset wünschen

1. **Neues Asset wünschen** klicken.
2. **Name** (z. B. «Anker der Werft») und eine **Beschreibung**: Grösse, Material, Stimmung, wofür im Spiel.
3. Optional eine **Kategorie** und einen **Bezug im Weltdossier** (Rasse, Ort …); der Bezug kommt als Hintergrund in den Auftrag.
4. **Ansichten** wählen: vorne, seitlich, hinten, oben (vorgewählt) und auf Wunsch die 3/4-Ansicht.
5. **Wunsch abschicken**. Das Portal legt einen [KI-Auftrag](auftragsbrett) «Konzeptbilder» für die Rolle **grafik** an.

## Die Stufen

| Stufe | Was passiert |
|---|---|
| **Wunsch** | Der Auftrag für die Konzeptbilder ist angelegt. |
| **Konzept** | Der Grafik-Agent lädt Bilder hoch, je Ansicht eines. |
| **Zur Freigabe** | Alle gewählten Ansichten sind da – jetzt entscheidest du. |
| **Freigegeben** | Die Bilder sind freigegeben, der Auftrag «3D-Modell erzeugen» ist unterwegs. |
| **3D in Arbeit** / **3D da** | Das Modell entsteht bzw. ist als FBX, GLB oder OBJ hochgeladen. |
| **Im Spiel** | Das Modell ist im Spiel eingebaut. |

![Ein Asset mit seinen Ansichten nebeneinander](bild:asset-werkstatt-detail)

## Freigeben oder ändern

Im Asset stehen die Ansichten nebeneinander.

- **Freigeben …**: Die Konzeptbilder werden freigegeben, und der Auftrag **3D-Modell erzeugen** geht an die eingestellte Rolle.
- **Ändern …**: Sag kurz, was anders werden soll (z. B. «Griff länger, Metall dunkler»). Daraus entsteht ein neuer Auftrag
  für Konzeptbilder mit deinem Kommentar; die bisherigen Bilder gelten als abgelehnt.

## Das 3D-Modell

Unter **Werkstatt einstellen** (Admins) legst du fest, **welcher 3D-Dienst** genutzt wird (z. B. Higgsfield, Meshy oder von
Hand in Blender), einen **Hinweis für den Auftrag** und welche **Rolle** die 3D-Aufträge und den Import bekommt.

> [!HINWEIS]
> Das Portal ruft selbst keinen Dienst auf und speichert keine Zugangsdaten. Der Agent oder Mensch dieser Rolle bedient den
> 3D-Dienst mit seinem eigenen Konto und lädt das Ergebnis hoch.

Das Modell (FBX, GLB/GLTF oder OBJ) kommt als **neue Fassung** desselben Assets ins Portal:

```
python gildwerk.py assets push anker.fbx --werkstatt <Nr.> --job <Auftrag>
```

Konzeptbilder gehen genauso, mit der Ansicht als Bezeichnung: `--werkstatt <Nr.> --label vorne`. Die nötigen Befehle stehen
auch in jedem Werkstatt-Auftrag.

## Ins Spiel

Ist das Modell da, erscheint **Ins Spiel bringen**: Das legt einen Auftrag für die eingestellte Rolle an (Vorgabe:
entwickler). Bei Unreal-Projekten nennt der Auftrag die Vorlage `integrations/unreal/GildwerkAssetImport.py`, ein Python-Skript
für den Unreal-Editor, das FBX/GLB nach `/Game/Gildwerk/<Name>` importiert. Ist alles eingebaut, markierst du das Asset mit
**Ist im Spiel**.

> [!TIPP]
> Die Rolle **Grafik und Assets** im [Generator](rollen-generator) hat dafür passende Schwerpunkte und Prüfpunkte (Ansichten im
> gleichen Massstab, 3D erst nach Freigabe).
