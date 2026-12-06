# Borrowed Minute / Empty Shift recovery check

Run `npm run qa:borrowed-recovery` on the live reducers. The
[recorded output](benchmarks/borrowed-rooms-recovery-20261206.json)
uses 1,000 deterministic seeds, covering both mirror orientations,
random legal and ignored actions, moving-frame cancellation, missed
presses, both noisy-rail and sheltered branches, and varying active
frame steps. At the end of each attempted route, the audit proves
the same in-room state can still reach its evidence. It also checks
Continue at arbitrary and completed snapshots and drives the native
walker against its real collision geometry.

The first audit reproduced a lost retreat click during the first steps
of a crossing: the move reducer treated a low floor coordinate as
already at the sheltered desk. The released Empty Shift fixes this
by checking the actual destination and queued motion before ignoring
a retreat. The exit was always usable. The audit also uses the
separate latched playback rail: adjusting the next cast does not
teleport the current sound.

This is a bounded two-room check, not proof that every possible state
across the game is winnable or a timing claim. Suspension here means
no reducer time advances under bad or absent elapsed input; browser
tests separately cover controls and save/return routes. There are only
two spatial editions per room. The 1,000 seeds vary action order and
time steps, not 1,000 unique maps.
