import type { Work } from "../scripts/collection.ts"
import formGroups from "../data/form-groups.json" with { type: "json" }
export type { Work }
export const labels = {
  category: "Category",
  era: "Era",
  composer: "Composer",
  form: "Form",
  character: "Musical Character",
}
export type Lens = keyof typeof labels
export const lenses = Object.keys(labels) as Lens[]
export type Filters = Partial<Record<Lens, string>>
export type Sort = "count" | "alphabetical" | "chronological"
export type Group = { label: string; works: Work[] }
const eras = ["Baroque", "Classical", "Romantic", "Modern", "Other"]
const compare = new Intl.Collator("en", { sensitivity: "base", numeric: true }).compare
const unknown = "Unclassified"

const groupByForm = new Map(
  Object.entries(formGroups).flatMap(([name, forms]) => forms.map((form) => [form, name] as const)),
)

export function formGroup(form?: string) {
  return form ? (groupByForm.get(form) ?? form) : unknown
}

export function properties(work: Work, lens: Lens): string[] {
  if (lens === "form") return [formGroup(work.form)]
  const value = work[lens]
  if (Array.isArray(value)) return value.length ? value : [unknown]
  return [value || unknown]
}

export function group(works: Work[], lens: Lens, sort: Sort): Group[] {
  const groups = new Map<string, Work[]>()
  for (const work of works) {
    for (const key of properties(work, lens)) {
      const list = groups.get(key) ?? []
      list.push(work)
      groups.set(key, list)
    }
  }
  return [...groups]
    .map(([label, works]) => ({ label, works }))
    .sort((a, b) => {
      if (sort === "chronological" && lens === "era")
        return eras.indexOf(a.label) - eras.indexOf(b.label)
      if (sort === "count" && a.works.length !== b.works.length)
        return b.works.length - a.works.length
      return compare(a.label, b.label)
    })
}
function fold(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("œ", "oe")
    .replace(/[^\p{L}\d]/gu, "")
}
export function searchIndex(work: Work) {
  return [
    work.title,
    work.sourceTitle,
    work.composer,
    work.catalogue,
    work.form,
    work.category,
    work.era,
    work.year,
    work.interpretation,
    work.recording?.label,
    ...work.character,
    ...(work.movements ?? []),
    work.note,
  ]
    .filter(Boolean)
    .map((v) => fold(String(v)))
    .join(" ")
}
export function filterWorks(
  works: Work[],
  filters: Filters,
  query: string,
  index = works.map(searchIndex),
) {
  const terms = query.split(/\s+/).map(fold).filter(Boolean)
  const groupQuery = fold(query)
  return works.filter(
    (work, i) =>
      lenses.every((key) => {
        const filter = filters[key]
        // A drawer link targets the exact form. The dropdown normally lists families.
        return (
          !filter ||
          (key === "form" && work.form === filter) ||
          properties(work, key).includes(filter)
        )
      }) &&
      (terms.every((term) => index[i].includes(term)) || groupQuery === fold(formGroup(work.form))),
  )
}
export function count(n: number, word = "work") {
  return n + " " + word + (n === 1 ? "" : "s")
}

export function listeningQuery(work: Work) {
  return [work.composer, work.title, work.catalogue, ...(work.movements ?? [])]
    .filter(Boolean)
    .join(" ")
}
