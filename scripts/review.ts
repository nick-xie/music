import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { loadCollection, forPublication } from "./collection.ts"
const path = "data/notes.json"
const works = loadCollection()
const approved = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : []
const output = forPublication(works, approved)
const notes = works.flatMap(({ id, note }) => (note ? [{ id, note }] : []))

writeFileSync("publication.local.json", JSON.stringify(output, null, 2) + "\n")
console.log(
  "Review publication.local.json.",
  output.filter((w) => "note" in w).length,
  "of",
  notes.length,
  "notes included. Copy selected objects from notes.local.json into an array in data/notes.json to opt in.",
)
