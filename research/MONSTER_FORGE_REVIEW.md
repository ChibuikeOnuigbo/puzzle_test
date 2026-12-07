# Monster Forge: a source inventory

A read-only review of the supplied Monster Forge canvas generator found
**12 base families and 25 seeded forms**. That is a library of variations,
not a count of enemies deployed in House 17.

| Family group | Included silhouettes |
| --- | --- |
| Upright | Wraith, golem, horned, skeletal, giant, imp, zombie |
| Bent or knuckle-walking | Hound, ape |
| Low and many-legged | Crawler, centipede, spider |

Each family defines motion independently from paint and texture: stride,
bob, jitter, and for some forms a body angle that stays low as it moves.
The supplied file does not declare a rat or scorpion family; separate
rat and scorpion art already exists in the Sluice. This review imported
neither the HTML nor any sprite into the project.

A useful next experiment is a low, segmented creature whose silhouette
changes actual sightlines and traversal. It should have a distinct
behaviour and a readable floor contact, not merely reuse the tall
watcher with different coloring. Test its collision and slat occlusion
separately from its artwork, including low graphics and touch play.

## Sluice scorpion rebuild

The [Australian Museum scorpion guide](https://australian.museum/learn/species-identification/ask-an-expert/what-do-scorpions-look-like/)
was the reference for eight walking legs separate from the pincers. An
original generated concept study then informed the split crusher/cutter
silhouette, thin angular ridges on overlapping shell, and cool chitin
highlights. The playable creature is constructed in JavaScript/SVG,
not a plate pasted over the room. These are fictional poses, not a live
scorpion research or gameplay species conversion.

## Hem Exchange close-up

An original generated material reference was used to place chipped
porcelain along the mask rim, tie the work coat to a cleaner silhouette,
and use restrained dark glaze on a torn cuff and mouth. The actual
runtime art remains original JavaScript pixels. The stains and beads
are instanced within each existing gait frame, so the light holds them
as exactly still as the body. Nothing is projected onto the player's
camera and no raw reference image ships.

## Under-Shelf crawler: alternating phase on the last step

The supplied crawler renderer offsets opposing legs by half a cycle and
adjacent pairs by 0.9 radians; its armor follows a separate travelling
wave. The Under-Shelf version preserves those relationships and the
low-bob character of the centipede design, but uses eight rooted limbs,
original shaded armor, and a jaw-mounted wet drip. It is not the Forge's
full creature renderer or a copy of its output.

The only animated advance begins already clear of the partition and ends
at the existing listener point. Both feet and contact patches use the
same authored pairs. Reduced motion goes straight to the planted pose;
Continue does not rerun the emergence. The existing trolley visibility
and ankle-height approach still decide whether the player can cross.

## Vault rehearsal mannequin

The slow archetype in the supplied generator keeps an uneven stride:
its dragging side takes less lift and less travel before the next footfall.
The rehearsal doll now uses that asymmetry, a tilted ceramic head and
subdued cloth from an original visual study, rebuilt as code-driven pixel
art. The reference image is not part of the release.

Its animation is driven by actual movement, not by a timer under a
walking sprite. When the existing sightline and flashlight stop the doll,
the accumulated distance and exact pose stop too. Boots meet the floor
and share a local contact shadow; the sprite remains behind any nearer
opaque scene geometry.

## Silt Nursery drain rat

The supplied Forge's alternating limb timing informed the separate diagonal gait and shoulder movement, rather than animating the entire character vertically. An original built-in image generation study used this prompt: “Original creature design reference for House 17, a side-profile wet drain rat seen at a very slight downward angle, head to the right and full tail left. A single living fictional horror creature, no frame, no text, no scenery. It crouches close to the floor, alert, hunched shoulders, trailing thin bare articulated tail, visible forepaw with curled toe, hindpaw tucked, a broken ear edge and deep brown matted fur. Damp reddish smudge and one small dark bead on the jaw, not exaggerated; no human elements. Semi-realistic hand-painted dark horror point-and-click game material study, deliberate large shapes so silhouette is distinct at 100px, neutral overhead key and cool wet edge light, authentic anatomy, transparent background no floor or shadows, full head, paws and tail in frame.”

Only the JS reconstruction is used at runtime. The gait phase advances from real route displacement; visual changes do not change the nursery simulation.

## Cork Walk Hound rebuild

The supplied Hound uses speed 1.5, stride 1.35, body bob 0.75 and 0.85
quadruped hunch, with no jitter. The far front and near rear paws share
a phase; the near front and far rear use the opposite phase. House 17
keeps those relationships and multiplies limb phase by visual travel, not
by time spent on a still frame. This is an adaptation, not a use of the
Forge canvas or a pixel-identical copy of the supplied animations.

Original built-in image study: “Original fictional horror hound concept reference for House 17, a soot-brown lanky quadruped assembled like an aged nineteenth-century papier-mache hunting dog, no human elements. True side profile right-facing, four feet readable and grounded, one large bent ear with torn rim, long blunt canine muzzle, ragged patched leather coat across shoulders, side stitch marks, ash-matted sparse fur, brass collar eyelet, short bent tail. Small dark dried stain under the jaw and one hanging bead; restrained, no excessive gore. Quiet and menacing, not cute. Aged hand-painted prop textures, contrast readable behind iron bars at 200 pixels. One entire animal isolated on genuinely transparent alpha, no scene, no text, no contact shadow in the image, separate legs not tangled, diffuse cool rim and warm overhead key.”

The concept picture is not shipped. JavaScript draws each paw, contact shade,
coat, jaw and dark drip on separate layers, behind the grate and within its
hard clip. The original Cork Walk rules, hearing and hiding recovery remain.

## Orchard watcher

The supplied canvas generator separates silhouette, body angle, stride,
bob and jitter. This watcher uses two asymmetric stance intervals and
opposed swing phases rather than shifting the whole image. Its soles move
back at the same rate as world travel during stance. The angle, stance,
coat, and attached mask drip share one procedural model in SVG and the
perspective billboard. The angle changes with viewpoint even when a beam
holds the actor; its stride and wet drip do not advance without distance.

An original generated concept showed a rain-weighted hem, lower left
shoulder, patched paper-clay mask and slick orchard boots. Those details
were reconstructed with original parts; neither the generated image nor
Monster Forge pixels are bundled. Reduced Motion holds a quiet planted
pose while keeping the threat position, reaction rules and path intact.

## Wet shell study

An original concept board highlighted two ways to break up an overly clean
silhouette: soften the transitions between the dark wet bands and hard
shell, and offset the bends of the crusher-side legs. The runtime uses
authored procedural paths, highlights, and a red-brown contact stain, not
the concept image. A short separate bead moves vertically instead of
turning with the tail. The eight planted contact points, clue visibility,
and the original Forge family inventory remain unchanged.
