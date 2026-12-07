# House 17 overhaul: difficulty and release checks

**Release status: unverified.** The six acts, a three-hour first play, 400 integrated challenges, and a full-game zero-soft-lock result are separate deliverables. A blueprint is not a playable puzzle, and a seeded structural test is not a timed human playtest.

## Production priorities

1. Audit progression flags on the current browser build first. Inspecting a note, picking up an already-earned reward, and opening an unlocked door are normal one-action interactions. The bug is when an unseen or unsolved clue can be bypassed by clicking the right likely prop or submitting an input the player need not derive.
2. Require at least three connected logic steps for important locks: evidence, deduction or transformation, and application. Prefer a fourth step when it has a distinct job. Add source awareness where it prevents skipping a deduction; reading alone is not proof, so give the source information an actual role in the answer.
3. Keep clues diegetic and fair. Use tactile marks, layout, contrasting shapes, and sound or shadow tells. Always support keyboard and touch. Provide readable close-ups and an alternate non-audio or non-color-dependent route where sound or color carries information. Do not silently punish exploration, repeated accessibility input, reading, or breaks.
4. Keep Standard Visit and older in-flight Full Survey saves on their existing route when adding fresh-run gates. A penalty or topology shift must never destroy an uncollected required item, maroon the only route to a clue, or require out-of-game resets.
5. Bring a new engine system into the live browser only with a complete scene and direct browser checks. Do not switch the production campaign to untested scene code. The existing 2.5D projections and point-and-click rooms are not the requested first-person conversion.

## Research notes for the opening Act

- [Cyan’s Myst](https://cyan.com/games/myst/) uses observation and grounded devices. House 17 should make the same physical fact useful at a source and at its mechanism; do not repeat Myst solutions or assets.
- [Forgotten Hill: Fall’s official puzzle guide](https://www.forgotten-hill.com/featured/game-guide-forgotten-hill-fall/) connects apparently domestic clues across rooms. Use staging, clutter and pressure marks so a room feels lived in even when it was documented vacant.
- [Fireproof’s The Room](https://www.fireproofgames.com/games/the-room) makes changing a device reveal its function. Show a plausible response to each wrong setup; reserve any Pardon consequence for a clearly marked final submission.
- [Alexander Bruce’s Antichamber development article](https://media.gdcvault.com/GD_Mag_Archives/GDM_January_2013.pdf#page=15) documents rule-driven non-Euclidean spaces. For House 17, a chime or change of view is a moment for a legal graph edit, not permission to sever the last route. Preserve a stable landmark and reveal consistent clues after a shift.
- [Creative Assembly’s Building Fear in Alien: Isolation](https://gdcvault.com/play/1021852/Building-Fear-in-Alien) discusses using the creature’s senses for fear. Make hearing, player/creature visibility, and flashlight illumination distinct. A heard knock earns an investigation, not omniscient knowledge; hiding and dialogue need safe time rules.

## Verification layers

- **Content and graph:** Audit only modeled rooms, clue chains, key locations, graph changes, and trap candidates. Run cautious and speedrunner policies across seeded configurations. Failure reports must name the seed and the missing path, prerequisite or tell.
- **Browser:** Play each authored release gate on keyboard and touch. Try wrong answers, direct guessing before evidence, saving mid-puzzle, and older saves. Test a legitimate resolution while the meter is at zero once the live trap system exists.
- **Time and fairness:** Publish actual first-time chapter splits separately from model output. Never extend a timer, append empty travel, or strengthen an enemy just to make a model total hit 30 minutes. Use short playtests to identify genuine decision points or friction, then repeat with fresh testers. Every Deleted Void exit needs two independently observable, deterministic tells.
- **Certification:** Require all six Acts to exist and pass, then report which states actually ran, what was manually checked, and median first-play active time. No certificate while the renderer conversion, any playable Act, or its real timing remains unverified.

## Initial progression audit (historical)

The opening described here was revised after feedback. See [the current opening](SIMPLE_OPENING.md).

| Interaction | What the code allowed | Disposition |
| --- | --- | --- |
| Porch, unlit pot | Directly awarded the house key before the player had solved or even seen the route-card cases. The filed route was still required at the door on Full Survey, so this skipped the discovery rather than the entire chapter. | Fresh Full Survey now withholds the key until the route card is filed. The receipt and the clip's etched rule determine the release. |
| Kitchen, steel lockbox | A player could enter all four digits before inspecting the shopping list. The quantities are randomized in a new visit, but the input does not enforce evidence. | Fresh Full Survey now requires the real list and recorded stock from the fridge, board, bowl, and drawer before accepting the randomized code. Standard Visit and previous saves are unchanged. |
| Study, red notebook clasp | A familiar three-symbol answer could be submitted without any Study evidence. | Fresh Full Survey requires three photographed readings and the mounting slip, visible with the staircase print. One clock disagrees with office time; the correction changes which order opens the clasp. |
| Kitchen, brass key in the already opened box | Picks up a reward earned by filing the lockbox combination. | Keep as a single action. Do not require another small lock for every pickup. |
| Negative Vault, correct contact strip | The plate must match the perforations, intact left edge, light, and carriage alignment. New Full Survey already adds the Darkroom Bypass before contact recovery. | Keep; an individual Read Frame click confirms earlier connected work. |

A case is not "made harder" by requiring more taps on the same object. A qualifying fix changes what the player needs to infer before the interaction can advance the route.
