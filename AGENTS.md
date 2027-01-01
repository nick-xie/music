# Nick's Listening Room — agent guide

This is Nick's personal collection of favourite musical works, published at
https://music.nickxie.ca/. It is a separate project from the visual-art museum.
The site is a curated listening catalogue, not an encyclopedia or a streaming
service. Nick's preferences are authoritative.

## Start here

- Read [README.md](README.md) for the current data pipeline and development commands.
- For any collection addition, removal, metadata correction, or import, read
  [data/AGENTS.md](data/AGENTS.md) before editing. It contains the cataloguing
  and review checklist, including Nick's classification decisions.
- Inspect the current branch, working tree, existing entries, and source sheet
  before making changes. Do not assume a previous conversation's snapshot is current.
- Keep changes scoped to the request. Do not redesign the collection, introduce
  a Galaxy view, change the schema, or refactor the importer to add ordinary works.

## Architecture

- React + TypeScript + Vite, static GitHub Pages site; Node.js >= 24.2, npm.
- The `Classical` Google Sheet is the editorial source of truth for title,
  composer, category, era and comments. The site uses local data, not a live
  runtime connection to Google Sheets.
- `data/works.json` mirrors sheet order and identity; enrichment, approved
  notes and portraits live in separate files. The shared schema and publication
  rules are in `scripts/collection.ts`.
- The collection supports Category (default), Era, Composer, Form and Musical
  Character lenses. Preserve distinct-work counts, cross-filtering, search,
  form families and stable IDs. A work can appear under multiple characters
  without becoming duplicate records.
- Composer portraits are optional. Missing portraits already have an initials
  fallback; do not block ordinary additions on finding imagery.
- Keep the current local-first, responsive architecture. No new service,
  authentication, audio hosting, or network dependency is needed to add a work.

## Verification and delivery

From the project root:

```sh
npm ci
npm run review
npm test
npm run build
# If UI behavior changes, also run (install Chromium first if needed):
npm run test:e2e
```

For data changes, inspect the review output and the complete tracked diff before
committing. Test the actual normalized collection, not just JSON syntax.
Use README's browser setup if performing visual/interactive tests. Do not claim
a check passed unless it ran.

The repository is public; pushing or merging into `main` triggers a Pages
deployment. Respect the requested scope and any approval boundary; proposals
and unresolved entries are not publication authorization. Do not commit secret
credentials, private source exports, unapproved notes, or local review files.
Report what was added, merged or corrected, anything skipped or awaiting
clarification, whether the sheet and repo are in sync, and validation results.
