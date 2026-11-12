# The Visual Language of Place — Japan & Spain

A Vite + React Site for Carter Kleinpeter's FMX 499 senior project. Japan (`/`) and Spain (`/spain.html`) are linked motion-led photographic editorials about seeing, reading, translating, and contextualizing the written systems of place.

The project contains:

- a Japan edition and Visual Index built around ten selected photographs, approved personal reflections, sourced explanations, and an interactive Reading Lens;
- the larger original Japan web archive retained in the repository as reference, without loading it into the curated Japan edition;
- a Spain edition with all 12 supplied photographs and one short film, four thematic chapters, an El Cronómetro Reading Lens, and three Japan–Spain comparisons;
- researched context, visible text, English readings, uncertainty notes, and source links for every Spain photograph;
- camera capture dates where available, photographer credits where known, research caveats, and linked sources;
- reading mode, explicit Reduce Motion control, operating-system reduced-motion support, keyboard access, touch access, and responsive layouts;
- scroll-linked Motion choreography inspired by the pacing of the user-supplied Beautiful Imperfections reference without reusing that site's content or assets.

## Structure

- `index.html` — editorial structure and accessible fallback content
- `src/japan-records.json` — editable Japan reflections, research, sources, and selected image records
- `scripts/render-japan.mjs` — generates Japan stories and the selected-photo index
- `public/data/japan-selected.js` — generated records loaded by the Japan page
- `src/japan-stories.css` — curated Japan story layouts
- `src/styles.css` — responsive design system, pinned scenes, reading mode, and reduced-motion states
- `src/motion-layer.jsx` — Motion for React scroll choreography and interaction feedback
- `src/legacy.js` — Reading Lens, archive viewer, filters, view switch, and preferences
- `public/data/photo-manifest.js` — generated derivative inventory and camera dates
- `public/data/photo-records.js` — historical archive research; no longer loaded by the Japan page
- `public/assets/japan/` — normalized metadata-free web derivatives; originals remain outside this checkout
- `scripts/build-photo-derivatives.py` — reproducible derivative and manifest builder
- `spain.html` — Spain entry page and page metadata
- `src/spain.jsx` — Spain essay, Motion interactions, Reading Lens, comparisons, filters, and research dialog
- `src/spain.css` — Spain layout, typography, colors, responsive styles, and reading-mode layout
- `src/spain-records.json` — editable Spain titles, captions, translations, context, and research sources
- `public/assets/spain/` — optimized Spain photographs, video, and video poster
- `public/data/spain-manifest.json` — Spain photograph inventory and capture dates
- `scripts/build-spain-assets.py` — reproducible Spain photograph derivative builder
- `vite.config.js` — builds both country pages together
- `dist/` — generated production build (created locally, not committed)
- `docs/` — process, source, design, decision, rights, and AI-contribution records

## Run locally

Use Node.js 22.12 or newer and the pnpm version specified in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the address printed in the terminal. Japan is at `/`; Spain is at `/spain.html`.

```sh
pnpm build
pnpm preview
```

All photographs and the video used by the website are included under `public/`. You do not need the original camera files or Python to run the website. The optional Python photo-processing scripts require Pillow and a source folder you provide. Generated build files, installed dependencies, caches, and credentials are excluded from Git.

## Repository and publication

This public repository is the primary source for future edits: [carterkleinpeter/The-Language-of-Place](https://github.com/carterkleinpeter/The-Language-of-Place). Carter authorized uploading the complete website source and its images/video publicly on October 10, 2026.

The initial import is based on Sites source commit `eebe0bfae61b9f3fe7cfaa11eedb2d9d8f5245b7`, with repository documentation, ignore rules, and photo-processing script safeguards added. The previous Sites history remains preserved separately.

GitHub source publication and the hosted website's audience are separate. This upload does not change Sites access or enable GitHub Pages. Pushing to GitHub does not automatically deploy the website. `.openai/hosting.json` retains the existing Site identity; it contains no credentials. See [the repository workflow](docs/repository-workflow.md) for the editing and publishing process.

Research completion is not a claim of third-party consent, rights clearance, or native-language review. Existing source notes and editorial uncertainty remain visible. No new license is granted by uploading the repository.

## Editing Spain

For a photograph's wording, edit its entry in `src/spain-records.json`. For the essay's section text and interactions, edit `src/spain.jsx`; for its appearance, edit `src/spain.css`. `pnpm dev` starts a local preview. Changes to these files are local until a new version is built and published through Sites. Do not edit generated `dist/` files directly.

To edit Japan’s ten selected photographs, use `src/japan-records.json` for approved reflections, captions, translations, research, sources, and image descriptions. Run `node scripts/render-japan.mjs` after editing (also runs with `pnpm dev` and `pnpm build`). The renderer updates the marked story area in `index.html` and `public/data/japan-selected.js`; do not edit those generated areas directly. Use `scripts/render-japan.mjs` for story layout and chapter grouping, `index.html` outside the marked area for the introduction/method/about copy, `src/japan-stories.css` and `src/styles.css` for appearance, and `src/motion-layer.jsx` for animation. The older `photo-records.js` is retained as historical research and is no longer loaded by the page.
