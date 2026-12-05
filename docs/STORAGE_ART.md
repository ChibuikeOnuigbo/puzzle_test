# Physical lockbox and stackable attic crates

The steel box is a drawn three-dimensional cabinet: a shut state with
four roller heads, a visibly raised lid with retaining hardware, a
dark well, and the original Study key inside. The box still uses its
original lock and pickup hotspot. Opening exposes the key but does not
pick it up, and a spent key never returns.

Three stacked attic crates have aligned top, front and side planes, top
and bottom rails, and the original NOV mark. The upper crate rests on
the lower lid. Medium moves to smaller steel art and retains the wood
texture from the window pass. Low uses simple surfaces.

The [Metal Plate diffuse map](https://polyhaven.com/a/metal_plate) from
Poly Haven (CC0) provides the tonal steel finish (official 1k JPG MD5
`bd9daf4c04046ca392a38b8df955ed26`). The original relief pattern is
muted and the crop is desaturated so it does not resemble a visible
industrial tread. Only small recolored WebPs ship. Crate grain reuses
the approved Wood Planks bakes.

Native example: `node scripts/qa/storage-art.js` verifies the real key
pickup, full front and raised lid poses, all three crates, and Low tier
no-texture behavior on mouse and touch.

## Traveling trunk and West Bedroom linen chest

The attic trunk now has actual hinge pins on its back edge and a top
that pivots up off the same box. After the photo is picked up, the well
shows a clean rectangular mark in the dust, not a second copy of the
photo. Shared chassis art adds the same wood grain to the West Bedroom
linen chest. Low keeps the construction shapes without loading a grain
file. Native regression: `node scripts/qa/trunk-hardware.js`.
