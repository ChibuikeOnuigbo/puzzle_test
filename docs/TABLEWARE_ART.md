# Tabletop art without changing the count puzzle

The kitchen bowl still presents the rolled three to six apples. The
six-apple layout keeps at least three stage units between silhouettes.
The bowl contact lip is in front of the fruit; it never hides an apple.
Its existing hotspot, room transition, notebook entry and lockbox logic
are unchanged. The dining room still has exactly four plates and a
separate fifth setting with the original tin stand. The pastries on the
dining table are decoration; the kitchen bread clue is unchanged.

- High uses 76×76 transparent bakes with color and surface relief.
- Medium uses distinct 34×34 bakes with the same recognizable outline.
- Low uses small, simplified vector shapes and makes no sprite request.
- Plate and bowl profiles are original vector artwork with restrained
  worn glaze and contact shadows. The plate rim and empty well follow
  observed profiles in [The Met's Delft earthenware collection](https://www.metmuseum.org/art/collection/search/190731).
  No museum photo is shipped.

The browser receives 15,226 bytes for the entire two-tier texture set.
The sprites are derived from the real [Food Apple 01 model by Oliver
Harries](https://polyhaven.com/a/food_apple_01) and [Croissant by Dario
Greg](https://polyhaven.com/a/croissant) from [Poly Haven (CC0)](https://polyhaven.com/license).
Only the bakes ship, not the 3D meshes. The 1k glTF entry and referenced
files were checked against official byte counts and MD5 manifests.
The top-level GLTF digests were
`222a8e136b40f36c1acb87a6036c1106` and `03127b1168ad97dd71f52032a286248f`.

Rebuild using Blender and Pillow:
```sh
blender -b -P scripts/gen/tableware-sprites.py -- SOURCE_MODELS RGBA_DIR
python scripts/gen/tableware-encode.py RGBA_DIR art/tableware
```

Checks: `node --test tests/tableware_art.test.js` and
`node scripts/qa/tableware.js` against the browser test server.

## Second supper pass

One to three loaves keep separate profiles with scored crust and honest
contact shadows; the solve harness counts semantic loaf objects rather
than any particular SVG fill. The roast and vegetables have shallow
ceramic dishes, separated ingredients and stronger light direction.
High adds crust marks and small interior shadows, while Low retains the
same count and plate positions with fewer shapes. Original still-life
references for plating include [Georg Flegel’s *Still Life*](https://www.metmuseum.org/art/collection/search/436305);
no third-party artwork is used on the textures or props themselves.

## Glassware and the covered dish

Milk bottles have a visible milk line and a readable neck and cap.
Their gaps and random count are unchanged, as is the missing bottle
tell in the later kitchen. The cake has a translucent glass cover,
worn stand and icing profile; the original seventeen-candle clue stays
visible only where the story already supplies it. The Survey stew adds
distinct ingredients and highlights without changing dish mass, tare,
empty-state or spooning behavior. These are original illustrations
with quality-tier details and no additional downloaded asset.
