# Design system reference

## Direction

SIGNAL / FIELD is a warm typographic observatory. Photography leads. The user-supplied reference informed the full-viewport threshold, oversized split serif typography, warm ivory/oxblood contrast, circular discovery cue, long pauses, and numbered chapter pacing. Fine rules, focus frames, coordinates, and evidence labels keep the system specific to Carter's research rather than reproducing the reference site's content or decorative Japanese motifs.

## Tokens

| Role | Value |
| --- | --- |
| Canvas | `#F2EAE7` |
| Deep field | `#45180E` |
| Primary text | `#511400` |
| Light text | `#FFFAF7` |
| Muted text | `#815F54` |
| Rule | `#CCB7AF` |
| Pending / lens | `#B33D20` |
| Focus / link | `#075FBF` |
| Consent warning | `#9D2C19` |
| Available evidence | `#41694C` |

Display text uses an Iowan/Baskerville/Times serif stack; interface text uses an Arial Narrow/Helvetica stack; evidence uses a system monospace stack.

## Interaction rules

- Pointer interactions have click, keyboard, and touch equivalents.
- Hotspots are at least 44 × 44 CSS pixels.
- Escape closes the Reading Lens and restores focus.
- The structured region list mirrors every image hotspot.
- Reading mode linearizes layouts and relies on the structured region list.
- Reduced motion disables parallax and reveal transitions.
- Status is always expressed in text, not color alone.

## Motion grammar

- Scroll progress changes hierarchy: the opening title separates while the photographic field contracts, then the next editorial beat takes over.
- Image motion is slow, shallow, and tied directly to scroll position; no decorative animation loops continuously.
- Chapter entrances cascade from label to title to introduction so the reading order stays visible.
- Reading Lens selections use a short spring response to connect the chosen region with the evidence rail.
- Sticky positioning is limited to the opening stage and the desktop material study; the page never hijacks or replaces native scrolling.
- Reading mode removes the pinned composition. Reduce Motion removes transform choreography and leaves every element in its completed, readable state.
- Motion that reacts to a visitor—selection, focus, pointer position, and navigation—takes priority over passive looping animation.
- Desktop-only depth effects use hover-aware Motion gestures so touch devices never inherit sticky hover states.
- The chapter rail is an optional navigation enhancement; the document's headings and primary navigation remain authoritative.
- The magnifier is supplementary. Numbered hotspots and the structured region list remain the accessible path to the same evidence.
