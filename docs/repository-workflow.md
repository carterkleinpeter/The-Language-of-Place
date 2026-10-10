# Repository workflow

## Canonical source

Use `carterkleinpeter/The-Language-of-Place` for future edits, commits, and code review. The initial import preserves the full current website source, research records, optimized images, and video. Previous Sites commits are not rewritten or deleted.

In GitHub Desktop, select **The-Language-of-Place** and choose **Open in Visual Studio Code** to edit. The **Changes** tab shows uncommitted edits; the **History** tab shows commits. Once pushed, commits and files are also available on GitHub for review and comments.

## Edit and verify

1. Fetch the latest GitHub state and inspect local changes before editing; do not overwrite unrelated work.
2. Edit the source files listed in the README. Keep originals outside the repository.
3. Run `pnpm install --frozen-lockfile` when dependencies need installing, `pnpm dev` for a local preview, and `pnpm build` to check the production build.
4. For interface changes, check both editions, narrow and wide layouts, relevant interactions, keyboard access, and reduced-motion behavior.
5. Inspect the diff, commit the requested changes with a descriptive message, and push normally to the intended branch. Avoid force pushes.
6. Report every created commit's short ID, change summary, checks, and push outcome to Carter in the active chat.

## Media and optional regeneration

The repository includes the optimized files used by the website, including all 60 unique Japan photographs, all 12 Spain photographs, and the Spain video. Alternate resolutions and the video poster are included. Installed packages and generated `dist/` output are deliberately excluded because they can be recreated.

Python and Pillow are only needed to regenerate photo derivatives, not to run the website. The original source folders are not required for a normal build.

```sh
python3 scripts/build-spain-assets.py /path/to/Spain
python3 scripts/build-photo-derivatives.py /path/to/Japan public/assets/japan public/data/photo-manifest.js
```

The scripts write derivative images and manifests; they do not replace the original camera files. The Japan script regenerates the JPEG derivative folder, so review and back up any manually added derivatives before running it. Research records are separate and should not be replaced by regeneration.

## Publishing through Sites

GitHub is the editing source; Sites remains the existing hosting service. A GitHub push alone does not change the live website or its audience. No automatic deployment pipeline or GitHub Pages setup is included in this import.

The initial GitHub commit and existing Sites source have separate histories. Do not run the Sites source synchronization helper directly in this GitHub checkout: it expects ancestry compatible with the existing Sites source repository.

For a requested Site update, follow the Sites skill in the separate existing Sites checkout:

1. Open and refresh the existing Site source before making publishing changes.
2. Compare changes on both sides; stop if independently edited source would be overwritten.
3. Transfer the reviewed GitHub source and media, preserving the publishing checkout's `.git`, Sites identity, credentials handling, and local runtime state. Do not copy either repository's `.git` directory into the other.
4. Build and verify the transferred source, then use the Sites helper to commit, push, and package it for the matching deployment.
5. Publish with the appropriate native Sites operation, preserving the Site's current audience unless Carter requests a change.
6. Report GitHub commits and Sites deployments separately. Report any Sites-source commit created by the publishing helper as well.

The tracked `.openai/hosting.json` identifies the existing Site and build output directory. It is not an authentication credential. Never add repository access tokens, Site tokens, or local runtime secrets to GitHub.
