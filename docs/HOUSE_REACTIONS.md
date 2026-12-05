# Front bedroom: the House puts things back

Two distinct optional mechanisms are driven by the saved active play
clock. Pausing or closing the game does not advance either mechanism.

- **Sash.** Leaving the window open gives the rain time to creep inward.
  At roughly 17 active seconds the sill starts to show water and the
  hinge creaks. If the player watches, the cue stays for at least 17
  active seconds before the sash moves shut. It can also shut quietly
  after 34 active seconds while the player is elsewhere.
- **Bedside drawer.** A pale scrape appears around the drawer at roughly
  11 active seconds, with a catch sound. It does not pull shut while the
  player stands beside it. From 27 active seconds onward, leaving the
  room lets the House slide it shut behind them.

Closing either prop yourself cancels the pending action. The original
open/close action remains reusable; each automatic correction logs
once, without text or Pardon reward/penalty spam. Old saves with the
props already open do not start a timer retroactively. The pair does
not affect any puzzle, item, lock, pursuit or room connection.

This is two new implemented and checked reactions, not the
100-reaction target. The earlier kitchen, closet and gallery reactions
retain their own timelines. For a new entry, establish visibly distinct
warning and recovery behavior before adding its rule. Keep route and
item changes out of this system.
