import test from "node:test"
import assert from "node:assert/strict"
import { importSheet } from "../scripts/import.ts"
import { loadCollection, forPublication, normalize } from "../scripts/collection.ts"
import { group, lenses, filterWorks, formGroup } from "../src/collection.ts"
import formGroups from "../data/form-groups.json" with { type: "json" }

const header = "Title,Composer,Category,Era,Comments/Notes,ID\n"
const a = '"Title, with comma",A,Piano,Other,"Line 1\nLine 2",'
const b = "Prelude,B,Violin,Classical,,"
const initial = importSheet(header + a + "\n" + b, [])
test("Notes, stable IDs, edits and new unclassified works", () => {
  const rows = importSheet(header + b + "\n" + a + "\nNew,C,Cello,Other,,", initial)
  assert.deepEqual(rows[1], initial[0])
  assert.equal(rows[1].note, "Line 1\nLine 2")
  const renamed = importSheet(
    header + a + "\nRenamed,B,Violin,Classical,," + initial[1].id,
    initial,
  )
  const works = normalize(renamed, [{ id: initial[1].id, character: ["Tender"] }])
  assert.equal(works[1].title, "Renamed")
  assert.deepEqual(
    group(works, "character", "alphabetical").map((g) => g.label),
    ["Tender", "Unclassified"],
  )
})
test("Reject malformed, invalid, conflicting or missing rows and extras", () => {
  for (const csv of [
    a,
    b,
    a + "\n" + a,
    b.replace("Violin", "Unknown"),
    b.replace("Classical", "Classical-ish"),
    b.replace("Prelude", ""),
    b.replace("B,", " ,"),
    b.slice(0, -1),
    a + "same\n" + b + "same",
    a + "\n" + b + "new-id",
  ]) {
    assert.throws(() => importSheet(header + csv, initial), csv)
  }
  assert.throws(() => normalize(initial, [{ id: "orphan" }]))
  const id = initial[0].id
  for (const metadata of [
    [{ id }, { id }],
    [{ id, year: "bad" }],
    [{ id, character: ["A tag"] }],
    [{ id, recording: { label: "Link", url: "javascript:alert(1)" } }],
  ]) {
    assert.throws(() => normalize(initial, metadata))
  }
})
test("Publication requires approval of the exact note", () => {
  const works = normalize(initial, [])
  const { id, note } = initial[0]
  assert.ok(!("note" in forPublication(works, [])[0]))
  assert.ok(!("note" in forPublication(works, [{ id, note: "old" }])[0]))
  assert.deepEqual(forPublication(works, [{ id, note }]), works)
})
test("Every lens covers the same set and maintains source order", () => {
  const works = loadCollection()
  for (const lens of lenses) {
    const groups = group(works, lens, "count")
    const all = groups.flatMap((g) => g.works)
    assert.deepEqual(new Set(all), new Set(works))
    for (const g of groups) assert.deepEqual(g.works, filterWorks(works, { [lens]: g.label }, ""))
    if (lens !== "character") assert.equal(all.length, works.length)
  }
})
test("Form families preserve the original forms and support exact filters", () => {
  const works = loadCollection()
  const mapped = Object.values(formGroups).flat()
  assert.equal(new Set(mapped).size, mapped.length)
  assert.equal(formGroup("Nocturne"), "Character pieces")
  assert.equal(formGroup("Symphonic poem"), "Symphonic poems")
  assert.equal(formGroup("Concerto grosso"), "Concertos")
  assert.equal(formGroup("Chaconne"), "Rondos & variations")
  assert.equal(formGroup("Fugue"), "Fugue")
  assert.equal(formGroup(), "Unclassified")
  for (const [family, forms] of Object.entries(formGroups)) {
    const members = works.filter((w) => w.form && forms.includes(w.form))
    assert.deepEqual(filterWorks(works, { form: family }, ""), members)
    for (const form of forms) {
      const exact = members.filter((w) => w.form === form)
      assert.deepEqual(filterWorks(works, { form }, ""), exact)
      assert.deepEqual(filterWorks(works, { form }, form), exact)
    }
  }
  assert.deepEqual(
    filterWorks(works, {}, "character pieces"),
    filterWorks(works, { form: "Character pieces" }, ""),
  )
})

test("Search combines movements, notes, diacritics and catalogue numbers with filters", () => {
  const works = loadCollection()
  assert.equal(
    filterWorks(works, { category: "Orchestral" }, "Dvořák larghetto op22")[0].movements?.length,
    2,
  )
  assert.equal(filterWorks(works, { category: "Piano" }, "BWV 1042").length, 0)
  assert.equal(
    filterWorks(works, { era: "Romantic", category: "Cello" }, "faure apres")[0].title,
    "Après un rêve",
  )
  assert.equal(filterWorks(works, { era: "Romantic" }, "Shostakovich largo")[0].form, "Symphony")
  assert.equal(filterWorks(works, {}, "Badinerie")[0].category, "Winds")
})
