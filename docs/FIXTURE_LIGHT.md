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
