import {
  ArrowDownWideNarrow,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Dices,
  Flower2,
  Landmark,
  LayoutGrid,
  ScrollText,
  Search,
  SlidersHorizontal,
  UserRound,
  X,
} from "lucide-react"
import { useState, type ReactNode } from "react"
import {
  group,
  lenses,
  labels,
  count,
  type Filters,
  type Lens,
  type Sort,
  type Work,
} from "./collection"
export const icons = {
  composer: UserRound,
  era: Landmark,
  category: LayoutGrid,
  form: ScrollText,
  character: Flower2,
}

function LensSelector({ lens, change }: { lens: Lens; change: (value: Lens) => void }) {
  return (
    <div role="group" aria-label="Explore by" className="lenses">
      {lenses.map((key) => {
        const Icon = icons[key]
        return (
          <button
            key={key}
            aria-label={labels[key]}
            aria-pressed={lens === key}
            onClick={() => change(key)}
          >
            <Icon />
            {key === "character" ? (
              <>
                <span className="character-name">
                  <span>Musical </span>Character
                </span>
              </>
            ) : (
              labels[key]
            )}
          </button>
        )
      })}
    </div>
  )
}

type Props = {
  children: ReactNode
  works: Work[]
  matched: number
  onRandom: () => void
  lens: Lens
  setLens: (key: Lens) => void
  filters: Filters
  query: string
  update: (filters: Filters, query: string) => void
  sort: Sort
  setSort: (sort: Sort) => void
  expand: (all: boolean) => void
}
export default function Controls({
  children,
  works,
  matched,
  onRandom,
  lens,
  setLens,
  filters,
  query,
  update,
  sort,
  setSort,
  expand,
}: Props) {
  const [open, setOpen] = useState(false)
  const active = lenses.filter((key) => filters[key])
  const change = (key: Lens, value: string) => update({ ...filters, [key]: value }, query)
  return (
    <>
      <div className="toolbar">
        <LensSelector lens={lens} change={setLens} />
        <div className="tools">
          <button
            className="random-piece"
            title="Random piece"
            aria-label="Random piece"
            aria-haspopup="dialog"
            disabled={matched === 0}
            onClick={onRandom}
          >
            <Dices size={19} />
            <span>Random piece</span>
          </button>
          <label className="search">
            <Search />
            <input
              placeholder="Search…"
              aria-label="Search collection"
              type="search"
              value={query}
              onChange={(e) => update(filters, e.target.value)}
            />
            {query && (
              <button aria-label="Clear search" onClick={() => update(filters, "")}>
                <X />
              </button>
            )}
          </label>
          <button
            className="filter-button"
            aria-expanded={open}
            aria-controls="filters"
            onClick={() => setOpen(!open)}
          >
            <SlidersHorizontal />
            Filters{active.length > 0 && " (" + active.length + ")"}
          </button>
        </div>
      </div>
      <div className="filter-fields" id="filters" hidden={!open}>
        {lenses.map((key) => (
          <label key={key}>
            {labels[key]}
            <select
              aria-label={labels[key]}
              value={filters[key] || ""}
              onChange={(e) => change(key, e.target.value)}
            >
              <option value="">All</option>
              {group(works, key, key === "era" ? "chronological" : "alphabetical").map((g) => (
                <option key={g.label}>{g.label}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {children}
      <div className="summary">
        <div className="results">
          <span role="status">
            <strong>{matched}</strong> of {count(works.length)}
          </span>
          {active.map((key) => (
            <button
              className="chip"
              onClick={() => change(key, "")}
              key={key}
              aria-label={"Remove " + labels[key] + " filter: " + filters[key]}
            >
              {filters[key]}
              <X size={13} />
            </button>
          ))}
          {(active.length > 0 || query) && (
            <button className="clear" onClick={() => update({}, "")}>
              Clear all
            </button>
          )}
        </div>
        <div className="manage">
          <label className="sort">
            <ArrowDownWideNarrow />
            {sort === "count" ? "Most works" : sort === "chronological" ? "Chronological" : "A–Z"}
            <ChevronDown size={14} />
            <select
              aria-label="Sort groups"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
            >
              <option value="count">Most works</option>
              <option value="alphabetical">A–Z</option>
              {lens === "era" && <option value="chronological">Chronological</option>}
            </select>
          </label>
          <span className="divider" />
          <button onClick={() => expand(true)}>
            <ChevronsUpDown />
            Expand all
          </button>
          <button onClick={() => expand(false)}>
            <ChevronsDownUp />
            Collapse all
          </button>
        </div>
      </div>
    </>
  )
}
