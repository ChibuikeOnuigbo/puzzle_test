# Wet-room materials and water

The bathroom uses a real glazed tile map on the wet wall. High and
Medium use separate resolutions and show physical tile joints in the
same plane. Low keeps the shape and familiar grid without a texture
request. The worn tile floor is inverse-projected: each image pixel
maps to a point on the room floor through the same fixed camera. Tile
sizes change with depth, not with screen size.

The warm bath remains a pool, not a faucet or a new puzzle. The shallow
reflection is contained by the rim. High adds slow waves; Medium keeps
a smaller still set; Low keeps the still silhouette. The dark shadow
comes from projecting elevated tub points away from the window light
onto the floor and adding a short shadow at each actual foot. The
kitchen stream now has a separate clipped surface response, and the
washstand shows still water under its jug. Existing on/overflow/house
shutoff/settle/drain events and the toilet flush are unchanged. Game
and OS reduced motion both freeze the new surface motion. This is scoped
illustrated optics and animation, not a fluid solver.

## Source maps

- [Long White Tiles](https://polyhaven.com/a/long_white_tiles), official
  1K diffuse JPG MD5 `49f7e4c3a0afd9a8ca3df5ac75747353`. Rotated,
  colored into a subdued glazed surface, exported to two WebP sizes.
- [Worn Tile Floor](https://polyhaven.com/a/worn_tile_floor), official
  1K diffuse JPG MD5 `ebde65c2e23e9c2d4fb718392b4f4f6a`.
  Tiled and inverse-projected into the 1280 × 160 floor area.
- Both original downloadable maps are [Poly Haven CC0](https://polyhaven.com/license).
  Only the small derivatives ship. The generator scripts accept the
  authorized source maps and require Pillow.

Run `node --test tests/wet_fixture_art.test.js` for floor/shadow math and
`node scripts/qa/wet-fixtures.js` on the normal browser setup for native
fixture, reduced-motion, quality and lifetime checks.
