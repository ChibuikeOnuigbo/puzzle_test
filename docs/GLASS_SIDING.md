# The Glass Siding

An optional reflected encounter through the open side passage from
the Sorting Niche, after finding Nell’s dress list. The return connects
straight back to the niche and never locks. The wax pin is evidence,
not a key that bars progress elsewhere.

Wipe the dust from the pivoting glass. Turn the frame until the keeper
appears beyond the partition in reflected light. Keep the torch aimed
at the pane as you sidestep the rail. When the shelf enters reach,
take the pin itself; looking away or switching the torch off releases
the keeper. An unlit approach can get you caught; the keeper starts
with a slow creep before accelerating, and a rail sound and lamp
tremor signal its approach. The retreat stays open while exposed.
A capture returns the player to cover with cleaning and hinge position
intact. Leaving and Continue put the player under cover and preserve
the pin if it was recovered.

This first-person **illustrated** room uses projected floor and wall
geometry, not a native WebGL viewport. Mirror, figure, pin and moving
viewpoint share the same coordinate space. The sprite is the virtual
image, clipped to the projected mirror surface and depth-layered
behind the nearer partition. Its observer needs a finite hit within
the pane, two unobstructed real ray segments, the camera framing and
a lit flashlight cone with sufficient range. The keeper remains in
its actual collision space and keeps its current gait frame when
frozen. A false sightline cannot make it see through a partition.

The ordinary door preview omits the keeper and collectible. Low uses
the same playable optics without downloading the high- and medium-
detail wall surfaces. The original Standard Visit is unchanged.

Sources for the construction: [OpenStax’s plane-mirror
geometry](https://openstax.org/books/university-physics-volume-3/pages/2-1-images-formed-by-plane-mirrors).
The staging was informed by sampled frames from FM Studio’s official
[The Library](https://www.youtube.com/watch?v=a72wm6Eh6PM) and
[Love Beyond](https://www.forgotten-hill.com/videos/love-beyond/)
walkthroughs: leave the room stable while a device reveals the
difference it is responsible for. No game images, clips or puzzles
were copied. Reuses documented service-interior wall material and
the original Hem keeper. The optical chamber and its story are new.

Run `node --test tests/glass-siding.test.js` for both approach
directions, masked sight, the pursuit and a true return after capture.
Run `node scripts/qa/glass-siding.js` for keyboard, mouse and touch,
no-WebGL play, footage and Continue. These are guided regression
checks, not an uncoached duration claim.
