import { readFileSync, writeFileSync, renameSync } from "node:fs"
import { parse } from "csv-parse/sync"
import { identity, loadCollection, validateSource, type Source } from "./collection.ts"

function slug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}
export function importSheet(csv: string, existing: Source[], allowRemoval = false) {
  const [headers, ...records]: string[][] = parse(csv, { bom: true, skip_empty_lines: true })
  const expected = ["Title", "Composer", "Category", "Era", "Comments/Notes"]
  if (
    !headers ||
    !expected.every((h) => headers.includes(h)) ||
    new Set(headers).size !== headers.length ||
    headers.some((h) => ![...expected, "ID"].includes(h))
  )
    throw new Error("Expected " + expected.join(", ") + " and optional ID")
  const previous = new Map(existing.map((row) => [identity(row), row.id]))
  const knownIds = new Set(previous.values())
  const next = validateSource(
    records
      .filter((row) => row.some((value) => value.trim()))
      .map((row) => {
        const cell = (name: string) => row[headers.indexOf(name)]
        const composer = cell("Composer").trim()
        const sourceTitle = cell("Title").trim()
        const key = identity({ composer, sourceTitle })
        const oldId = previous.get(key)
        const explicit = cell("ID")?.trim()
        const id = explicit || oldId || slug(key)
        if ((oldId && oldId !== id) || (!explicit && !oldId && knownIds.has(id)))
          throw new Error("Conflicting ID: " + id)
        const note = cell("Comments/Notes")
        return {
          id,
          composer,
          sourceTitle,
          category: cell("Category"),
          era: cell("Era"),
          ...(note.trim() ? { note } : {}),
        }
      }),
  )
  const ids = new Set(next.map((r) => r.id))
  const missing = existing.filter((r) => !ids.has(r.id))
  if (missing.length && !allowRemoval)
    throw new Error("Omitted IDs (use ID for a rename): " + missing.map((r) => r.id).join(", "))
  return next
}

if (import.meta.main) {
  const [, , path, flag] = process.argv
  if (!path || (flag && flag !== "--allow-removal"))
    throw new Error("npm run import -- Classical.csv [--allow-removal]")
  const current = JSON.parse(readFileSync("data/works.json", "utf8"))
  const next = importSheet(
    readFileSync(path, "utf8"),
    Array.isArray(current) && !current.length ? [] : validateSource(current),
    flag === "--allow-removal",
  )
  const works = loadCollection(next)
  const notes = next.flatMap(({ id, note }) => (note ? [{ id, note }] : []))
  const publicRows = next.map(({ note: _, ...row }) => row)
  writeFileSync("notes.local.json", JSON.stringify(notes, null, 2) + "\n")
  writeFileSync("data/works.local.json", JSON.stringify(publicRows, null, 2) + "\n")
  renameSync("data/works.local.json", "data/works.json")
  console.log(
    works.length,
    "works,",
    new Set(works.map((w) => w.composer)).size,
    "composers,",
    works.filter((w) => !w.character.length).length,
    "without tags",
  )
}
