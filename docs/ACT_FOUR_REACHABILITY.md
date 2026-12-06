# Act IV: the original night shift

This [finite structural audit](benchmarks/scoped-act4-structural.json)
starts in the Study after the office report line is recognized. It
follows the brass shoe and mirrored roster, the wax side of the
Transfer Landing wrapper, then the real lamp and its two different
shadow crossings. It ends when the original attendance roll is filed.
The unlocked return stair between the Transfer Landing and basement
is included; it does not bypass the attendance requirement.

The search found a way forward from all **1,041 modeled states**. That
includes 6 states with seized roster pins, 18 with the wrapper lift
held, and 18 with the watcher holding a crossing. The Watch Gallery
does not allow room travel while held. Recovering behind cover
keeps what the player already learned and requires them to test the
light again before crossing. Dropping the transfer counterweight
keeps the wax tool and the original rubbing usable.

This scope abstracts individual punch buttons and the lamp test into
connected steps. It does not include the Impression Archive, all
of Act IV, browser input, or timing. A [separate canonical slice](ACT_FIVE_RECOVERY.md)
covers the two Act V branches, and the [street plate slice](ACT_SIX_REACHABILITY.md) covers part of Act VI. These results
do not establish first-play duration.

```sh
python3 tests/playtest_simulator.py --seeds 1000 --allow-incomplete \
  --with-live-room-rules --with-live-dream-rules
```
