# Torch bounce and stage baffles

Ghost Apron's native torch respects the size and height of three real,
fixed pieces of carpentry. The opaque baffle contains the direct beam
while keeping 22% reflected light; it does not darken ambient light.
The call room on the other side of the door has a different origin and
never reuses those baffles. This pass does not cast torch shadows from
every moving door, perform a baked image trick, or change collision.

High and Medium evaluate a maximum of three short slab tests only while
the torch is on. Low still shows the longer cone and original lights
without the optional blocker work. The portable lantern keeps its
existing blocker behavior. Nothing here changes the stage pins or exits.
