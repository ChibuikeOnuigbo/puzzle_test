# Record a first play without touching your normal save

Open a build of House 17 with `?playtest=first` at the end of the URL,
then choose **Start first-play test**. The link uses a separate local
save, so **Continue** belongs to this playtest only. The usual game link
does not show this mode or change your normal save. No timing is sent
anywhere automatically.

1. Use a fresh Full Survey. Explore without a walkthrough or outside
   solutions. The game's own hints are allowed and recorded as a count.
2. Pause for breaks. Hidden tabs, the pause screen and the title menu do
   not add foreground time. Thinking and reading in the foreground count;
   leaving an unpaused game open can overstate time.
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
It reports each build's distribution separately. A median target uses
at least five receipts from the **same** build with 21 survey cases and
three closing checks. The files are self-attested; independently confirm
that they came from distinct first-time players before presenting a
verified human duration.

These files are separate from the three-consecutive-exact-tree automated
gate. Checks on synthetic short and long fixtures are evidence that the
validator works, not playtime or sample evidence.
