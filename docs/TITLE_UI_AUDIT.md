# Title reveal and menu UI audit

The loader previously advanced a bar on a timer unrelated to loading and
waited 0.5–1.5 seconds after readiness. It now shows a plain loading status
while the document initializes. Once the event handlers and state are ready,
the menu is immediately interactive. The fading loader no longer owns clicks.

The original vector house assembles in layers: yard, walls, roof, fittings,
and the single lit window. A small blur and skew settle on the background art,
not on text or inputs. The reveal runs once and lasts at most a second. The
operating system or saved in-game Reduced Motion setting skips it entirely.
The existing landscape suggestion stays optional.

## Research and how it was applied

- [Xbox Accessibility Guidelines: visual distractions and motion](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117):
  keep nonessential motion avoidable. No camera shake, continuous flashes, or
  moving controls. Buttons stay usable during the reveal.
- [Xbox Accessibility Guidelines: navigation](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112)
  and [focus handling](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/113):
  follow visual order and make focus obvious. Settings page changes no longer
  lose focus when the current arrow becomes disabled. Controls expose real
  names and selected states, including sliders, key bindings and switches.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/): use visible focus and distinguish
  state without relying on color alone. Primary menu actions and settings
  buttons use phone-sized hits. This is a scoped pass, not a conformance claim.
- [Heer and Robertson, Animated Transitions in Statistical Data Graphics](https://idl.uw.edu/papers/animated-transitions):
  their experiments examined perception of moving charts, not game menus.
  We applied the narrower design idea of preserving stable visual anchors;
  the title and controls do not move with the decorative illustration.

Tests cover phone portrait/landscape, keyboard, boot readiness, focus
recovery, option states and persisted reduced motion. No changes to puzzle
input, save data format or campaign progression were needed.

## Follow-up: settings sheet on narrow screens

The first layout left the slider's full hit area painted as a thick rectangle
and competed with the Graphics labels. Settings now has a short title and five
direct tabs. Full-width sliders use a thin, high-contrast track, a distinct thumb
and a percentage, while retaining a 44 px interaction area. Graphics choices
get their own row. Toggle visuals are smaller than their touch targets.
Long labels can wrap, and longer pages scroll inside the card instead of
cropping controls. The optional section help remains below the controls.

The regression test opens all tabs at 320, 360, landscape and desktop sizes
and checks actual control bounds and text overflow. It also moves the range
with native touch/keyboard and checks that the percentage and stored value
follow. Arrow keys, Home and End navigate tabs without a dead end.
