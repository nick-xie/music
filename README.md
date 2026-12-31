# Nick’s Listening Room

Some of my favourite musical works

Browse a personal collection of classical music by category, era, composer, form or musical character. The collection opens in Category. The lenses and search stay visible as you scroll. The same work can appear under several characters. The result count always counts distinct works. Open a row to read notes and movement choices, use the arrow keys to move through the group, or press Escape to return. Choosing metadata in the drawer starts a fresh search for that property.

**Random piece** opens a work from the current search and filters, including works in collapsed groups. Each matching work has the same chance, even under Musical Character. The copy button on each row and in the drawer copies the composer, title, catalogue number and preferred movements for pasting into a search. The YouTube icon beside it opens results for the same search in a new tab. A feather marks a personal note.

The **Form** lens and filter group related forms for browsing. Search for a specific form such as Nocturne or a group such as Character pieces. Selecting the form in a work’s details filters to that exact form.

## Local development

Use Node.js 24.2 or later and npm. From the project root run

```sh
npm ci
npm run dev
```

Vite prints the local URL. Restart the server after editing data files. Everything needed for the collection is local, including the typefaces and portraits. No Google credentials, backend, audio services or network requests to the sheet are needed.

```sh
npm test                 # import, normalization, publication and browsing logic
npm run review           # produce the review copy described below
npm run build            # type check and create dist/
npm run preview          # serve the production build locally
```

To test the build in Chromium, stop any preview running on port 4173, then run `npx playwright install chromium` and `npm run test:e2e`. To use an existing Chromium installation, set `CHROMIUM_PATH` to its executable instead of installing a browser. The tests use desktop and touch phone profiles and check widths from 320 to 1920 pixels.

## Updating the collection

1. In Google Sheets, select **Classical** and use **File → Download → Comma-separated values**. Keep the CSV local. The required headers are `Title`, `Composer`, `Category`, `Era` and `Comments/Notes`. An optional `ID` column can be added to the export.
2. Run `npm run import -- "/path/to/Classical.csv"`. Review the counts and `git diff -- data/works.json`. The script preserves row order, writes the four descriptive fields into `data/works.json` and puts the exact note text in ignored `notes.local.json`. It never overwrites enrichment or approved notes.
3. Add or edit matching entries in `data/enrichment.json`. New rows work immediately with the sheet title and an Unclassified group for missing forms or characters. Check the results with `npm run dev`.
4. Review `notes.local.json` against `data/notes.json`. Copy only approved entries into the tracked array in `data/notes.json`. Remove superseded or withdrawn entries there too. For an entirely approved export, copy the whole file. Both files contain objects with `id` and `note`.
5. Run `npm run review` and read the ignored `publication.local.json`. This is the normalized dataset the production build will include. Run the tests and build, review the staged data diff, then commit the tracked changes.

**Privacy.** This repository is public. All tracked data is public even before any website deployment. The initial personal notes were approved for publication. Development uses the latest local notes if present, otherwise it reads the approved file. The production build includes a note only if the ID and exact text match the approved file. A fresh clone has only the approved file, so remove old approvals there when withdrawing notes. Git history can retain previously committed text. Keep CSV exports, local review files and unapproved content out of Git. The dev server can show private notes and should stay local.

**Stable IDs.** The importer reuses the ID for an existing composer and original title. New IDs are slugs of that pair, independent of row order. To rename either field, put the old ID in the optional ID column for that row. Review any existing display title and movement overrides when doing this. Use distinct explicit IDs for slug collisions. IDs use lowercase ASCII letters, numbers and single hyphens. Identical composer and title pairs are rejected.

Malformed CSV, blank required fields, unknown categories or eras, duplicate IDs and missing works fail validation. For an intentional removal, archive the corresponding enrichment outside the active file, remove the approved note, and run `npm run import -- Classical.csv --allow-removal`. Check the diff carefully. Enrichment with an unknown ID is rejected.

## Code and data

| Path | Role |
| --- | --- |
| `data/works.json` | Sheet-derived `id`, `sourceTitle`, `composer`, `category` and `era`. Personal classifications take precedence over chronology and original instrumentation. |
| `data/notes.json` | Approved verbatim personal notes, keyed by work ID. |
| `data/enrichment.json` | Optional display title, catalogue, year, form, movements, character, interpretation and recording. |
| `data/characters.json` | Controlled vocabulary. Character choices are editorial drafts for review. |
| `data/form-groups.json` | Browse groups and their exact forms. Each form belongs in one group. A new form appears under its own name until grouped. |
| `data/portraits.json` | Composer names mapped to local portrait filenames without extensions. Missing portraits use initials. |
| `scripts/collection.ts` | Zod validation, source/enrichment join, shared Work type and publication rules. |
| `scripts/import.ts`, `scripts/review.ts` | CSV conversion and prepublication review. |
| `vite.config.ts` | Injects the normalized work array at build time. Relative asset URLs support project subpaths. |
| `src/collection.ts` | Search, filters, grouping and ordering, independent of React. |
| `src/main.tsx`, `Controls.tsx`, `GroupIndex.tsx`, `Gallery.tsx`, `Detail.tsx` | Collection state, lenses and filters, group and list rendering, and the native modal drawer. |
| `src/PieceActions.tsx` | Copy button and YouTube search link shared by rows and the detail drawer. |

A future Galaxy view can consume the same `Work[]` as the Collection. There are no graph or similarity assumptions in the data.

### Enrichment example

```json
{
  "id": "edvard-grieg-holberg-suite-op-40-from-holberg-s-time",
  "title": "Holberg Suite",
  "catalogue": "Op. 40",
  "form": "Suite",
  "year": 1884,
  "movements": ["I. Praeludium"],
  "character": ["Rhythmic", "Exuberant", "Triumphant"]
}
```

Only `id` is required for an enrichment entry. Display titles and catalogues can expand or separate the source title, which remains searchable. Movements are transcribed or normalized from explicit selections in titles, notes and collection instructions. A year denotes the composition or completion of the underlying work, which can differ from the date of an arrangement. Leave uncertain fields absent. The optional `interpretation` string identifies an arrangement or performance. A verified recording can be added as a `recording` object with `label` and an HTTP(S) `url`. The drawer shows a link only when supplied.

## Visual sources

See [portrait sources](PORTRAITS.md) for the historical portraits. The header and favicon share the [sound mark](public/sound.svg). Source Serif 4 and DM Sans are bundled via Fontsource under the SIL Open Font License. Interface icons use Lucide.

## GitHub Pages deployment

Every push to `main` starts a deployment. Review the collection and approved notes before pushing or merging changes into `main`.

Keep **Settings → Pages → Source** set to **GitHub Actions**. Open [Deploy to GitHub Pages](https://github.com/nick-xie/music/actions/workflows/deploy.yml) to check a run and find its published URL. To redeploy without a new commit, select **Run workflow**, choose `main` and confirm.

The [workflow](.github/workflows/deploy.yml) installs dependencies with Node 24, runs the data tests, builds the static site and runs the Chromium desktop and mobile tests. Only after all checks pass does it upload `dist/` and deploy it to the `github-pages` environment.

Vite copies `public/CNAME` to `dist/CNAME`. For an Actions deployment, configure `music.nickxie.ca` under **Settings → Pages → Custom domain** and point the DNS CNAME for `music` to `nick-xie.github.io`. Enable HTTPS enforcement once the certificate is ready.
