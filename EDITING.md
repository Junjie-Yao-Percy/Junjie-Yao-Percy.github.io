# Website content editing guide

The resume content and visual design are now separated.

## Routine resume updates

Edit **`content.js`** only for normal content changes:

- `hero` — name, degree, school, research summary, collaboration status
- `experience` — internship and work experience entries
- `publications` — published papers and their citation metadata
- `worksInProgress` — under-review and planned submissions
- `awards` / `patents` — honors and patent applications
- `highlight` — award evidence links and video paths
- `contact` / `footer` — email, profile links, location, copyright

Each list item is an independent JavaScript object. To add a new entry, copy a nearby object, update its values, and keep the surrounding commas and brackets intact.

Publication display data and citation data live in the same publication object, so a paper no longer needs to be updated in two unrelated parts of the website.

The order in `publications` determines the default display order. The type filter reads `citation.type` (`article` or `inproceedings`). The count is computed from the visible records; do not count drafts. Use a unique `id` on every paper. Keep the existing author format (`Surname, Initials., Surname, Initials., & Surname, Initials.`) for the citation exporter. Check exported names against the official metadata.

Publications default to horizontal rows. Set `framework: { src, caption }` to a complete architecture or method diagram in `assets/figures/`. Cite the figure number only when checked against the paper. The LiteCrackNAS illustration is from the author's presentation (slide 6). To show a corresponding demo instead, set `videoUrl` and optionally `posterUrl`; keep the framework as its fallback poster. If no demo or diagram is available the record can still use `coverUrl` and `coverAlt`. Use `figure` for a **different** supporting figure inside Summary. Omit `pdfUrl` if only the publisher link is available. Fonts and icons are self-hosted, with license files in `assets/fonts/` and `assets/`.

For a video with a dedicated project page, also set `projectUrl`. The title, preview and Project link then open the project. `videoUrl` should point to a small silent loop. The original PDF stays at `pdfUrl`. Edit the project narrative in `projects/<slug>/index.html`. Set `data-paper` on the body to the publication ID for the shared `projects/project.js` player and citation lookup; the English and Chinese videos must use the same timeline for chapter navigation. Both pages use `publication.js` for BibTeX and theme switching.

## GitHub contribution calendar

The contribution calendar is not edited in `content.js`. Its dates are generated from the visitor's current date, while `.github/workflows/refresh-github-contributions.yml` queries GitHub's contribution calendar every six hours and writes the result to `data/github-contributions.json`.

The page loads that generated file automatically and checks for a newer deployed copy every 15 minutes. Do not manually edit `data/github-contributions.json`; the workflow will replace it.

## Files that normally should not be changed

- `styles.css` — colors, layout, responsive behavior, animations
- `field.js` — hero motion and controls for the three decorative textures in `assets/fields/`
- `app.js` — rendering functions and interactive behavior
- `index.html` — minimal page shell and asset loading order

## Quick validation

Before deployment, check JavaScript syntax:

```powershell
node --check content.js
node --check app.js
node --check publication.js
node --check projects/project.js
node --check field.js
```

Then open the site through a local HTTP server rather than directly with `file://`.

## Rollback reference

The version before this refactor is preserved in the GitHub branch:

`codex/pre-content-refactor-20260728`
