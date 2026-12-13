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

`thumbnail` optionally provides a compressed first-page preview, otherwise `coverUrl` is used. Keep `coverAlt` descriptive. A `figure` object with `src` and `caption` adds a paper figure to the expanded Summary. Omit `figure` if unavailable and omit `pdfUrl` if only a publisher link is available. The preview files live in `assets/figures/`. Fonts and icons are self-hosted, with license files in `assets/fonts/` and `assets/`.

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
node --check field.js
```

Then open the site through a local HTTP server rather than directly with `file://`.

## Rollback reference

The version before this refactor is preserved in the GitHub branch:

`codex/pre-content-refactor-20260728`
