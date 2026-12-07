# The finished torch and 3D lighting edges

The handheld torch is now one closed barrel from the rear cap to the
recessed glass. The lens rim, tip and tail share vertices; tests count
the edges of the nondegenerate triangles to verify that none is open.
The glove and cuff are closed parts, and the light still originates at
the visible front of the model. Only the presentation changed: reach,
collision footprints, and what the enemies see remain their own rules.

Both WebGL views request multisampling on Medium and High where the
driver supports it. The ordinary first-person renderer also uses
higher precision where available and, on High, the angle at which the
light hits a visible surface. Sprite textures still sample nearest
neighbor. Low keeps its lighter edge and lighting paths.

The small ray pass samples a light's center and two offsets on High.
It adds a narrow transition around occluders that already have sound
collision geometry: the Apron baffles, the Waiting Platform screen,
several fitted lantern rooms, and the memorial in the Procession view.
Fitted freight racks and the Quiet Mask workbench now contribute
solid shapes to their practical light. This is a limited direct-shadow
pass, not a whole-scene path tracer. It does not add traced reflections,
bounced light, or shadows from objects that lack a defined blocker.

The [Khronos WebGL specification](https://registry.khronos.org/webgl/specs/latest/1.0/)
describes the driver-dependent edge sampling. The
[PBRT area-light chapter](https://www.pbr-book.org/4ed/Light_Sources/Area_Lights)
was used as a conceptual reference for sampling more than one point on
a light. No reference code or artwork is packaged.

## Street Sluice
The shoe bench, coil slide, and culvert masonry now block the actual
carried and overhead light paths on Medium and High. A dynamic ray box
uses the grille crossbar's own height and animation. It casts from that
short solid bar when lowered and leaves the open path undimmed; the spaces
between pickets and beneath the lifted bar are not treated as a solid
wall. The carried-lamp pose also checks the height of the volumes near
the lens. In Low there are no extra shadow queries in the shader.
GPU tests compare actual rendered pixels and independently switch off
the carried light or raise the same animated bar. Collision and the
original coil route are unchanged.
