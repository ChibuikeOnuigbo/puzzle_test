# Record a first play without touching your normal save

Open a build of House 17 with `?playtest=first` at the end of the URL,
then choose **Start first-play test**. The link uses a separate local
save, so **Continue** belongs to this playtest only. The usual game link
does not show this mode or change your normal save. No timing is sent
anywhere automatically.

1. Use a fresh Full Survey. Explore without a walkthrough or outside
   solutions. The game's own hints are allowed and recorded as a count.
2. Pause for breaks. Hidden tabs, the pause screen and the title menu do
   not add foreground time. The current first-play export also estimates
   activity separately: it counts only foreground time within 90 seconds
   of a tap, click, key, scroll, or first-person mouse look. It includes a
   reading window but can undercount long stretches of silent thinking.
3. At the ending, open **Time by chapter**. Confirm the first-play
   statement and download the JSON. Share it only if you choose. The
   receipt contains timings, a random run ID, the route, filing and hint
   counts, and runtime file fingerprints. It does not contain your
   name, a key log, save inventory, dialogue history or screenshots.

On a normal visit, the existing **Download timing receipt** remains
available in its older format. That file is useful for personal timing
but does not establish first-play experience.

## Compare results

On the same HTTP/HTTPS game build, the mode fingerprints the HTML,
loaded first-party stylesheets and scripts at the start and again on
export. It does not hash every art asset or attest that code is untampered.
If it cannot fetch the build or a deployment changes during the run, its
receipt does not count for a shared-build time comparison.

```sh
node scripts/qa/first-play-receipts.js receipts/run1.json receipts/run2.json
```

Add `--fingerprint=HEX` when comparing a known release fingerprint.
The tool excludes duplicate IDs, non-matching builds, inconsistent
clocks and off-route finishes from the complete public REMEMBER cohort.
It reports each build and clock method separately. Legacy foreground-only
receipts remain readable but cannot meet the active target. A median target uses
at least five receipts from the **same** build with 21 survey cases and
three closing checks. The files are self-attested; independently confirm
that they came from distinct first-time players before presenting a
verified human duration.

These files are separate from the three-consecutive-exact-tree automated
gate. Checks on synthetic short and long fixtures are evidence that the
validator works, not playtime or sample evidence.

The Quiet Mask Table, the Hushed Usher, the Unclaimed Row and both
views of the Street Below keep separate chapter splits. Returning
through the completed Sluice does not move its seconds into a later
chapter. Previously recorded unsplit time is not reconstructed.

## Continuing an older save

The chapter receipt now retains every supported chapter across
**Continue**. Earlier builds kept the total foreground clock, but could
drop newer chapter labels from the timing breakdown. Where a resumed
save has that gap, the missing split appears under **Earlier time
(chapter not recorded)**. That number was already on the foreground
clock; it is not new playtime and is not guessed into a specific room.
If the actual build changes during a first-play recording, the existing
fingerprint rule still keeps it out of same-build comparisons. Older
first-play saves keep their raw clock only; missing recent-input time
cannot be reconstructed, and the game does not silently reclassify it.

The browser export regression checks recorded time in ten formerly
unlisted areas, reload, and exact reconciliation of the exported
chapter total with the total foreground clock. Its old-save example is
a test fixture, not a player's recorded time.

The receipt comparison also lists how many recorded visits contributed
to each chapter. A chapter median is only shown with five valid
receipts for that chapter on the same build. A player who skipped an
optional chapter does not contribute a zero. Earlier unassigned time
stays in the aggregate but does not produce a guessed room statistic.


### Embedded dream chapters

The Ash Return, Listening Vault, Etta’s Service Rail, and the Hand
Signal Ward keep separate time rows through Continue and JSON export.
They pause when their own help dialog is open. Older saves whose
individual times are already absent keep the recorded total under
**Earlier time (chapter not recorded)**; the game does not guess a
split or retroactively divide old Ash Annex entries.

### Saving incomplete progress

In first-play mode, open **Pause → Download progress** any time before
the ending. The file stays local, and downloading it doesn't change
the save, resume the timer, attest to a first play, or mark the story
complete. Use it if you choose to report where you stopped or want to
keep an intermediate record before continuing.

The comparison tool lists valid checkpoints separately. It keeps the
latest reported chapter per run on each build, and suppresses that run
from the checkpoint summary when an eligible completion receipt is also
present. An intermediate checkpoint isn't proof that a player quit.
Checkpoint times are never used in the duration target.
