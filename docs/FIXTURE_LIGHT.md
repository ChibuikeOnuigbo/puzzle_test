# Period lighting in House 17

The ceiling fixtures borrow the layered enamel reflector, ceiling attachment,
warm glass and weathered metal of the [Science Museum Group industrial fitting](https://collection.sciencemuseumgroup.org.uk/objects/co8408059/industrial-gas-light-fitting).
The signal lantern has a wire bail, guarded glass and separate oil chamber
inspired by the [Smithsonian Armspear hand lantern](https://www.si.edu/object/nmah_843167).
The reflector/light distinction follows the [Smithsonian Conger signal light](https://americanhistory.si.edu/collections/object/nmah_1180693).
All graphics are original SVG geometry and gradients. No museum photos are shipped.

- **High:** faded cone edges, clipped dust, restrained sway at the far edge of
  the beam, original lamp and brighter glass.
- **Medium:** cheaper blur, low dust count, no geometry sway.
- **Low:** the same readable physical fixture and switch state, with no room
  light filters or dust; the flashlight keeps its aim spot and metal model.
- **Reduced motion:** ambient sway and dust are suppressed by default.
  Intentional flashlight aiming and gameplay-critical puzzle feedback still work.
- Flashlight rendering does not change cell drain, switches or Annex AI.
  The special attic reveal remains its original, independent mask.

## Scope

First pass: porch, hall, kitchen, dining, study, basement, Routing Table, and
the Last Lamp signal lantern. The general cone/dust renderer is shared by
existing house ambient lighting; rooms with their own indicator, camera,
lantern or 3D code still need their own visual comparisons. The native browser
test checks these seven mapped physical emitters, 3 presets, switches,
dust clipping, and pointer optics at 1280 and 360 pixels.

When adding a fixture, test on/off, anchor the beam to actual emissive glass,
and do not use a decorative bloom to conceal environmental clues or hit targets.


## WebGL Ash Annex

The cage lamp is mounted on the recess post and its glass-centre coordinates
are shared with the shader. Its warm spill has a restrained motion profile.
The same brightness and angle of the controllable beam are used on all tiers;
the rendering canvas is capped at 320×180, 416×234, or 480×270 with 0,
18, or 48 dust quads. The campaign's preset and reduced-motion settings
carry through the 3D hatch. The browser test samples light occlusion through
a real wall and rejects off-axis dust as well as testing on/off at each tier.

Medium's thinner atmospheric beam changes the gradient, not the shaft's
battery-driven opacity, so a low cell dims both the aim spot and shaft.


## Additional annex fixture pass

The Dispatch Cage and three Blank Track rooms now have attached enamel
pendants in place of flat wedges. The Long Ward, Echo Joint and Aperture
Gantry had glow without a source; their ceilings now carry physical pendants.
The room owns its location and projection footprint; the shared renderer
uses that socket and tiers its detail automatically. Track, meter and
shutter clues keep their original mechanics and app-layer positions.


The Service Passage, Linen Room and Negative Vault also use the same socket
geometry. The Docket bench's controllable lamp follows the actual switch;
it is visibly dead when it cannot deter the climber. The old ledger, labels,
and shadow or route clues stay separate from the cosmetic spill.
