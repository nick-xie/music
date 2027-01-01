# Cataloguing workflow

Applies to all collection data in this directory. These instructions supplement
the repository-level AGENTS.md and README. Read the current data files and
`scripts/collection.ts` before editing. Nick's collection decisions override
generic music-history conventions.

## 1. Triage a batch before editing

Nick often captures pieces in jot form (shortened names, omitted first names,
typos, catalogue numbers, or only a movement). Treat these as leads, not exact
titles. Process entries in the order supplied.

- Read the current **Classical** Google Sheet and the tracked catalogue.
  Use the sheet link/access supplied by Nick; do not expose the private source
  URL or credentials in the public repo. If unavailable, request access or a
  fresh CSV rather than assuming the tracked snapshot is the latest sheet.
- Compare each proposed work against existing source titles, display titles,
  composer aliases, catalogue numbers, movement selections and arrangements.
  The importer rejects identical composer/title pairs, but semantic duplicate
  checking is an editorial responsibility.
- Resolve spelling, standard work title, key, number, opus/catalogue, and
  movement heading from reputable sources (publisher, thematic catalogue,
  composer/work authority, library or established orchestra programme notes).
  Batch metadata research; do not download, host or reproduce protected music.
- Ask Nick in one concise list about materially ambiguous identities,
  conflicting catalogue numbers, preferred arrangements, or unclear personal
  categories. Provide likely candidates when useful. Do not guess a different
  piece or silently discard a conflicting detail. Leave unresolved items
  pending; respect a request to wait for all clarifications before editing.
- For a proposal/approval request, present proposed rows and differences first.
  Do not edit the sheet or publish until the requested approval is given.
  For an explicitly authorized ordinary batch, avoid asking about details that
  can be reliably resolved from the source and existing conventions.

## 2. Identity and deduplication

Use one record per intended work. A request for another movement, an alternate
name, or a different performance of an already listed work usually enriches
that entry rather than adding a second one. Merge explicitly desired movements
and preserve existing selections and approved notes.

- Borodin's String Quartet No. 2 is one Chamber entry for II. Scherzo and
  III. Nocturne. Bizet's L’Arlésienne is one entry for Suites Nos. 1 & 2,
  with the requested selections. Vivaldi RV 93 (lute concerto, also played on
  guitar) is one entry with II. Largo; RV 82 is a distinct work.
- Do not collapse genuinely distinct works or independently collected
  arrangements. Philip Glass's Étude No. 2 and Echorus are separate entries;
  not every alternate version warrants a separate entry.
- Retain the existing stable ID when renaming the source title/composer or
  consolidating an entry. The importer normally identifies rows by trimmed,
  case-insensitive composer + original title; the optional CSV `ID` column
  preserves identity on a rename. Never regenerate old IDs just to improve
  spelling. New IDs are produced by the importer; for slug collisions use a
  distinct explicit lowercase ASCII hyphenated ID.
- Preserve existing sheet order and append genuinely new entries in the order
  Nick supplied, unless he expressly asks for sorting or reordering.

## 3. Sheet-derived fields

The required headers are `Title`, `Composer`, `Category`, `Era`,
`Comments/Notes` (optional export header `ID`). Use the existing naming and
formatting conventions, including accent usage in composer names; the exact
`composer` string groups works and selects portraits. Match the existing
composer rather than introducing a second spelling (e.g. W.A. Mozart,
Antonin Dvorak, Frederic Chopin, Ludwig Van Beethoven, Gabriel Faure).
Use a properly identified composer for a new name or an accurate traditional
label when attribution is unknown. Do not invent authorship.

Use a concise, unambiguous `Title` with work number, key, catalogue, and
explicitly preferred movement(s) as appropriate, following nearby entries.
Keep `Comments/Notes` empty for new rows unless Nick supplies or requests a
comment; preserve existing text verbatim. A preferred movement can be made
searchable in the enrichment layer; put it in the comments column when Nick
specifically asks. Do not turn inferred musical analysis into personal notes.

### Category (one value)

Use the exact schema values. Category reflects the listening version Nick
collects, not necessarily the forces for which the work was originally written.

| Category | Default interpretation / examples |
| --- | --- |
| Orchestral | Symphonies, orchestral suites, overtures, string orchestras; Tchaikovsky and Elgar string serenades |
| Piano | Solo piano and piano-focused works, including piano concertos |
| Violin | Violin-focused works, including violin concertos; Paganini's La campanella in the preferred violin version |
| Chamber | Quartets, trios and small-ensemble chamber works; not full string orchestra |
| Cello | Cello-focused works and preferred cello arrangements; Fauré's Après un rêve, Lloyd Webber's Pie Jesu, Scriabin's Romance |
| Opera | Operas or their vocal arias/excerpts |
| Vocal | Choral, song and other non-operatic vocal works; Mozart's Lacrimosa |
| Guitar/Lute | Guitar or lute works and concertos heard on those instruments |
| Winds | Wind-focused solo, ensemble or concerto works |

Use existing precedents for works crossing categories. When the preferred
instrument or arrangement is material and unclear, ask rather than guessing.

### Era (one value)

Allowed values: Baroque, Classical, Romantic, Modern, Other. These are Nick's
stylistic listening labels, not a strict chronology or automatically derived
from a composition year. Keep the existing decisions intact:

- Brahms is Romantic; Rachmaninoff, Elgar and Delius likewise.
- Shostakovich's Waltz No. 2 and Symphony No. 5, and Khachaturian's Spartacus
  Adagio are Romantic, by explicit preference. Use these precedents when
  proposing classifications for additional works, but ask about new borderline
  cases where a choice would materially affect the collection.
- Do not "correct" existing unusual labels without approval (e.g. Haydn's
  Cello Concerto No. 1 is Baroque and Strauss II's Morgenblätter is Classical).

Classify new composers/works by musical style and nearby collection entries,
not simply birth year. Use Other where that is genuinely the best fit. Do not
create new categories or eras without approval.

## 4. Site enrichment

Keep public data separate by role:

| File | What belongs there |
| --- | --- |
| `works.json` | Sheet-derived `id`, `sourceTitle`, `composer`, `category`, `era` only; preserve row order |
| `enrichment.json` | Optional public metadata keyed by existing work ID |
| `notes.json` | Only independently authorized, exact personal notes (ID + note) |
| `characters.json` | Controlled Musical Character vocabulary |
| `form-groups.json` | Mapping of exact forms into broader browse families |
| `portraits.json` | Exact composer name → local WebP basename (no extension) |

For each new work, add a matching enrichment object where the facts are known:
`id`, optional clean display `title`, `catalogue`, `year`, `form`,
`movements`, `character`, `interpretation`, and `recording`.
Follow the strict schema in `scripts/collection.ts`. No keys with empty strings,
null, unknown placeholders, or fabricated values; omit uncertain optional fields.

- Separate catalogue numbers from the display title when useful, but preserve
  the source title. Keep keys, nicknames, diacritics and catalogue formats
  consistent with existing enrichment. Year means composition/completion of
  the underlying work, not the recording date or date Nick heard it.
- Use exact musical forms (Nocturne, Étude, Concerto, Quartet, etc.), not genre
  or browse-group labels. Prefer existing forms and family mappings. If a new
  form is genuinely needed, follow the existing capitalization and check if
  it belongs in an existing family; do not add the same form to two families.
- `movements` lists only explicitly preferred movement(s), not an exhaustive
  movement listing. Normalize known movement labels with Roman numerals and
  authentic tempo/title (e.g. "II. Andante cantabile"); retain specific passage
  references when Nick gives them. Do not imply a preference for a movement
  he never selected. For an entire work, the field may be absent.
- `character` is the single multi-value emotional/musical lens. Usually
  select 2–3 distinctive, defensible labels from `characters.json`. Consider
  the preferred movement or arrangement; use the dominant traits rather than
  tagging every possible trait. Follow precedents for similar pieces. These
  are editorial classifications, not statements of Nick's feelings; if unsure,
  leave unclassified. No separate mood, energy, or personal-associations fields.
- `interpretation` records a known preferred arrangement/version (e.g.
  "Cello arrangement"). An optional `recording` has a descriptive `label`
  and verified HTTP(S) `url`; do not invent a specific favourite recording
  or add arbitrary links. The site already provides a YouTube search.
- Do not copy, paraphrase, or infer private personal notes into public
  enrichment. Non-private factual identity and expressly intended public
  movement/arrangement selections are fine. Personal associations belong in
  an approved personal note, never an extra metadata field.
- New composer portraits are optional. Reuse existing mappings and the
  initials fallback. If adding one, obtain an appropriately licensed/public
  domain portrait, follow `../PORTRAITS.md`, add a small local WebP and source
  attribution, and use the exact composer key. Never substitute a portrait
  of a different composer or add a fabricated portrait.

## 5. Update and validate

1. For authorized additions, update the source sheet with the resolved
   nonduplicate rows and any explicitly requested corrections. Verify the
   written rows. Export the full Classical tab as CSV locally (or construct
   an equivalent complete export from the verified sheet using proper CSV
   encoding, including quoted commas and multiline notes). Do not commit it.
2. Run `npm run import -- "/path/to/Classical.csv"` from the repo root. It
   preserves source order, reuses IDs, validates required fields, writes
   `works.json` and ignored `notes.local.json`, and leaves enrichment and
   approved notes alone. Review the diff. Do not import only the new rows.
   If the sheet is inaccessible, do not quietly claim a two-way sync; obtain
   a fresh export or a clearly authorized repo-only change and report the
   outstanding sheet sync. For repo-only edits follow the same schema/ID rules.
3. Add or update matching enrichment entries; never replace the entire
   enrichment file on reimport. On a rename, review any stale title/catalogue
   overrides. Intentional removal requires explicit authorization; archive or
   remove related enrichment outside the active data file, remove any approval,
   and use the documented `--allow-removal` flag only when genuinely removing.
4. Review notes separately. This is a **public repository**. An exact note
   must be approved for publication before committing it in `notes.json`.
   Never publish new or changed note text merely because the sheet contains
   it; "add to the spreadsheet" is not approval to make a private comment
   public. Remove stale/withdrawn approvals when applicable. Do not commit
   `notes.local.json`, `publication.local.json`, CSV exports, or other
   private data. Git history can retain old committed content.
5. Run `npm run review` and inspect `publication.local.json` locally to check
   that each intended addition appears under the right identity, lens values,
   movements and notes. Review the full diff for unintended edits, removed
   rows, duplicate IDs, orphan metadata, and unapproved text.
6. Run `npm test` and `npm run build`. Check that new works are findable by
   composer, title/catalogue, era, category, form, and character as appropriate.
   For UI changes run the browser tests per README. If checks fail, fix them
   before delivering/publishing, or report why a check could not be run.

Finish with a compact summary of added/merged/corrected/skipped works,
outstanding clarifications or proposed labels, sheet/repo sync state, and
test/build status. No automatic broad clean-up of the existing collection.
