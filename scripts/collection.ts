import { existsSync, readFileSync } from "node:fs"
import { z } from "zod"
import characters from "../data/characters.json" with { type: "json" }

const text = z.string().trim().min(1)
const id = text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const source = z.strictObject({
  id,
  sourceTitle: text,
  composer: text,
  category: z.enum([
    "Orchestral",
    "Piano",
    "Violin",
    "Chamber",
    "Cello",
    "Opera",
    "Vocal",
    "Guitar/Lute",
    "Winds",
  ]),
  era: z.enum(["Baroque", "Classical", "Romantic", "Modern", "Other"]),
  note: z.string().optional(),
})

const enrichment = z.strictObject({
  id,
  title: text.optional(),
  year: z.int().positive().optional(),
  form: text.optional(),
  catalogue: text.optional(),
  movements: z.array(text).optional(),
  character: z
    .array(z.enum(characters))
    .refine((tags) => new Set(tags).size === tags.length, "Duplicate tag")
    .optional(),
  interpretation: text.optional(),
  recording: z.strictObject({ label: text, url: z.url({ protocol: /^https?$/ }) }).optional(),
})
export type Source = z.infer<typeof source>
export type Work = Source & z.infer<typeof enrichment> & { title: string; character: string[] }

function unique<T extends { id: string }>(items: T[]) {
  const ids = new Set<string>()
  for (const row of items) {
    if (ids.has(row.id)) throw new Error("Duplicate ID: " + row.id)
    ids.add(row.id)
  }
  return items
}
export function validateSource(data: unknown) {
  const rows = unique(z.array(source).min(1).parse(data))
  const identities = new Set<string>()
  for (const row of rows) {
    const key = identity(row)
    if (identities.has(key)) throw new Error("Duplicate composer and title: " + key)
    identities.add(key)
  }
  return rows
}
export function identity(row: Pick<Source, "composer" | "sourceTitle">) {
  return (row.composer.trim() + " / " + row.sourceTitle.trim()).normalize().toLowerCase()
}
export function readSource() {
  const rows = validateSource(JSON.parse(readFileSync("data/works.json", "utf8")))
  const path = existsSync("notes.local.json") ? "notes.local.json" : "data/notes.json"
  const notes = unique(
    z.array(z.strictObject({ id, note: z.string() })).parse(JSON.parse(readFileSync(path, "utf8"))),
  )
  const byId = new Map(notes.map((row) => [row.id, row.note]))
  return rows.map((row) => (byId.has(row.id) ? { ...row, note: byId.get(row.id) } : row))
}
export function normalize(rows: Source[], metadata: unknown): Work[] {
  const extras = unique(z.array(enrichment).parse(metadata))
  const byId = new Map(extras.map((e) => [e.id, e]))
  const ids = new Set(rows.map((row) => row.id))
  for (const extra of extras) {
    if (!ids.has(extra.id))
      throw new Error("Orphan enrichment, review and archive before removing: " + extra.id)
  }
  return rows.map((row) => {
    const extra = byId.get(row.id)
    return {
      ...row,
      ...extra,
      title: extra?.title ?? row.sourceTitle,
      character: extra?.character ?? [],
    }
  })
}
export function loadCollection(rows = readSource()) {
  return normalize(rows, JSON.parse(readFileSync("data/enrichment.json", "utf8")))
}

// Key approval to the exact note, so subsequent sheet edits stay private.
export function forPublication(works: Work[], approved: unknown) {
  const approvals = unique(z.array(z.strictObject({ id, note: z.string().min(1) })).parse(approved))
  const safe = new Map(approvals.map((a) => [a.id, a.note]))
  return works.map(({ note, ...work }) =>
    note && safe.get(work.id) === note ? { ...work, note } : work,
  )
}
