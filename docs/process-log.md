# Process log

## 2026-10-10 — public GitHub source handoff

- Carter authorized public upload of the complete website source and all website photographs/video to `carterkleinpeter/The-Language-of-Place`.
- Prepared a clean source snapshot from Sites commit `eebe0bfae61b9f3fe7cfaa11eedb2d9d8f5245b7`, preserving both country editions and every website media file.
- Excluded generated builds, installed dependencies, caches, Git internals, and credentials; retained the non-secret Sites project manifest.
- Made the Spain derivative script accept a supplied source directory, added input safeguards to the Japan script, and added local-editing and repository-publishing instructions.
- Set GitHub as the primary editing source, retaining a separate Sites publishing checkout and requiring commit summaries for Carter. This handoff does not change the hosted Site's access settings.

## 2026-10-03 — first Sites pass

- Read the supplied master brief as reference material.
- Located and visually inspected the available priority source files.
- Confirmed three usable photographs: `IMG_0352.HEIC`, `IMG_0839.jpeg`, and `IMG_1776.jpeg`.
- Excluded `IMG_0048.JPG` because its visible content does not match the source description in the brief.
- Created optimized web derivatives without changing the original files.
- Built a responsive static editorial with Experience, Reading Lens, Index, Method, Reflection, About, reading mode, and reduced-motion controls.
- Kept all unverified language, context, location, date, consent, and authorship fields visibly pending.
- Reviewed the user-supplied Beautiful Imperfections page source and live-page metadata as a design reference, then adapted its oversized serif scale, warm tonal palette, hover-led discovery, full-viewport opening, and numbered editorial pacing without copying its content or assets.

## 2026-10-03 — Motion pass

- Migrated the build to Vite + React and installed Motion, the current Framer Motion package.
- Reworked the opening into a sticky scroll stage whose image field, split title, focus frames, question, and supporting copy transform across the user's scroll.
- Added scroll-linked depth to the signal, material, reflection, lens, and unresolved-evidence imagery.
- Added staggered chapter, process, and index entrances plus spring feedback when a Reading Lens region opens.
- Added a scroll progress rule and compact active-chapter indicator.
- Preserved the existing reading mode, explicit Reduce Motion preference, operating-system reduced-motion behavior, keyboard access, and touch access.
- Built the production bundle successfully and verified the local preview returned HTTP 200.

## 2026-10-04 — interactive Motion pass

- Reframed the Field of Signals as a desktop sticky horizontal sequence controlled by vertical scroll, with a static document-flow fallback on mobile, in Reading mode, and with Reduce Motion enabled.
- Added word-by-word scroll scrubbing to the opening thesis and unresolved-evidence heading.
- Added a keyboard-accessible Motion chapter rail with spring layout transitions and scroll-velocity response, plus previous/next chapter controls on mobile.
- Added pointer-responsive image tilt, lighting glints, and magnetic movement to navigation and interface controls on hover-capable devices.
- Added a photographic magnifier to the Reading Lens, spring zoom toward selected regions, synchronized hotspot/list feedback, animated evidence content, and a sliding tab indicator.
- Added scroll-linked progress and active-step emphasis to Between Languages, plus animated index responses after filtering or changing views.
- Kept semantic controls, native scrolling, focus management, touch behavior, Reading mode, and reduced-motion fallbacks intact.

## 2026-10-08 — complete archive and research pass

- Inventoried all 63 supplied Japan JPEGs, verified 60 unique photographs, and omitted three byte-identical duplicate exports.
- Confirmed every file decodes, found no GPS metadata, and retained camera capture dates only as visible record data.
- Generated metadata-free 900-pixel thumbnails for the complete archive and 1800-pixel editorial derivatives for the selected photographs without modifying the originals.
- Expanded the authored Experience to 18 selected photographs and the Visual Index to all 60 unique records.
- Researched every photograph in the 18-image Experience edit, prioritizing official sites, public agencies, operators, manufacturers, and primary institutional records.
- Added visible Japanese text, English readings, verified or qualified locations, object context, confidence labels, caveats, and clickable source links to individual records.
- Kept uncertain identifications explicitly probable, inferred, or pending; no location or cultural claim was filled by plausibility alone.
- Rebuilt the Reading Lens around `IMG_9535`, a source-backed study of the round post box and Kawakami Shoten facade in Arima Onsen.
- Preserved consent, rights, native-language review, and Carter's personal reflection as separate unresolved editorial decisions.

## 2026-10-10 — Spain edition

- Integrated all 12 unique photographs and the short video supplied in the Spain folder, without modifying the originals.
- Created optimized portrait derivatives, a browser-compatible video, a poster, and a scene-description track.
- Researched all twelve photograph records and the video's location, separating visible evidence, primary-source context, and unresolved claims.
- Built a second entry page at `/spain.html`, linked from Japan's navigation, opening, and footer. Japan remains the root edition.
- Organized Spain into direction, commerce, memory, and language, with an interactive El Cronómetro Reading Lens, source dialogs, archive filters, and three Japan–Spain comparisons.
- Added scroll-linked hero movement, section entrances, image feedback, animated selection changes, and responsive reading/reduced-motion states.
- Retained the existing owner-private audience and source repository.
- Verified the production build and browser behavior at desktop, tablet, and mobile widths: archive filtering, source/translation tabs and keyboard navigation, dialog focus restoration, Reading Lens selection, storefront scrolling, comparison switching, video playback, edition navigation, and persistent reading/reduced-motion preferences.

## 2026-12-04 — simpler photo stories and restored motion

- Replaced third-person references in the active editions with first-person wording.
- Simplified Japan entries to photograph, my observation, and expandable research; retained full original reflections in the source records.
- Replaced abstract titles with descriptive titles in both editions.
- Added short, keyboard-accessible notes beside the drink photo markers.
- Restored Motion entrances for Japan; removed display-mode buttons from both editions while respecting the system motion preference.
- Checked the production build, generated content, desktop image-note interaction, keyboard activation, and research disclosure.

## 2026-12-04 — remove motion

- Removed Motion imports, entrances, parallax, hover animations, and animated transitions from both active editions at my request. Photo notes, research dialogs, and filters remain functional.

## 2026-12-04 — shared Japan and Spain layout

- Replaced Spain’s separate chapters, duplicate archive, and comparison section with a twelve-photo essay plus the original video.
- Reused Japan’s typography, colors, spacing, image notes, and native research disclosures without animation.
- Kept descriptions based on visible design rather than inventing first-person memories. Preserved detailed research in the source records and linked sources beside each photo.
- Added a reproducible Spain renderer to the development and build commands.
