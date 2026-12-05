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
