import {
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Dices,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react"
import { useLayoutEffect, useRef, useState } from "react"
import {
  group,
  formGroup,
  lenses,
  labels,
  count,
  type Filters,
  type Lens,
  type Sort,
  type Work,
} from "./collection"

type Props = {
  works: Work[]
  matched: number
  onRandom: () => void
  lens: Lens
  setLens: (key: Lens) => void
  filters: Filters
  query: string
  update: (filters: Filters, query: string) => void
}

export default function Controls({
  works,
  matched,
  onRandom,
  lens,
  setLens,
  filters,
  query,
  update,
}: Props) {
  const [open, setOpen] = useState(false)
  const active = lenses.filter((key) => filters[key])
  const filtering = active.length > 0 || !!query
  const change = (key: Lens, value: string) => update({ ...filters, [key]: value }, query)

  const masthead = useRef<HTMLElement>(null)
  const toolbar = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    // The tools and lenses stack on phones. Reserve their actual height for jumps and focus.
    const bar = toolbar.current!
    const root = document.documentElement
    const measure = () => root.style.setProperty("--toolbar-height", bar.offsetHeight + "px")
    const observer = new ResizeObserver(measure)
    measure()
    observer.observe(bar)
    return () => {
      observer.disconnect()
      root.style.removeProperty("--toolbar-height")
    }
  }, [])

  useLayoutEffect(() => {
    // Show new results or filter fields directly below the pinned bar.
    const bottom = masthead.current!.getBoundingClientRect().bottom
    if (bottom < 0) window.scrollBy(0, bottom)
  }, [lens, filters, query, open])

  return (
    <>
      <header ref={masthead} className="masthead">
        <div className="intro">
          <img src="./sound.svg" width="60" height="60" alt="" />
          <h1>Nick’s Listening Room</h1>
          <p>Some of my favourite musical works</p>
        </div>
        <div className="summary">
          <span>{count(works.length)}</span>
          <span className="composers">
            {count(new Set(works.map((work) => work.composer)).size, "composer")}
          </span>
        </div>
      </header>
      <div className="toolbar" ref={toolbar}>
        <div role="group" aria-label="Explore by" className="lenses">
          {lenses.map((key) => (
            <button
              key={key}
              aria-label={labels[key]}
              aria-pressed={lens === key}
              onClick={() => setLens(key)}
            >
              {key === "character" ? (
                <span>
                  <span className="long-label">Musical </span>Character
                </span>
              ) : (
                labels[key]
              )}
            </button>
          ))}
        </div>
        <div className="tools">
          <button
            className="random-piece"
            title="Random piece"
            aria-label="Random piece"
            aria-haspopup="dialog"
            disabled={matched === 0}
            onClick={onRandom}
          >
            <Dices size={21} />
            <span>Random piece</span>
          </button>
          <div className="search">
            <Search size={20} />
            <input
              placeholder="Search"
              aria-label="Search collection"
              type="search"
              value={query}
              onChange={(e) => update(filters, e.target.value)}
            />
            {query && (
              <button aria-label="Clear search" onClick={() => update(filters, "")}>
                <X size={17} />
              </button>
            )}
          </div>
          <button
            className="filter-button"
            aria-label={active.length ? "Filters (" + active.length + ")" : "Filters"}
            title="Filters"
            aria-expanded={open}
            aria-controls="filters"
            onClick={() => setOpen(!open)}
          >
            <SlidersHorizontal size={20} />
            <span>Filters</span>
            {active.length > 0 && " (" + active.length + ")"}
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
              {key === "form" && filters.form && filters.form !== formGroup(filters.form) && (
                <option>{filters.form}</option>
              )}
              {group(works, key, key === "era" ? "chronological" : "alphabetical").map((g) => (
                <option key={g.label}>{g.label}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {filtering && (
        <div className="results">
          <span role="status">
            {matched} of {count(works.length)}
          </span>
          {active.map((key) => (
            <button
              className="chip"
              onClick={() => change(key, "")}
              key={key}
              aria-label={"Remove " + labels[key] + " filter: " + filters[key]}
            >
              {filters[key]}
              <X size={14} />
            </button>
          ))}
          <button className="clear" onClick={() => update({}, "")}>
            Clear all
          </button>
        </div>
      )}
    </>
  )
}

type GroupProps = {
  lens: Lens
  sort: Sort
  setSort: (sort: Sort) => void
  expand: (all: boolean) => void
}

export function GroupControls({ lens, sort, setSort, expand }: GroupProps) {
  return (
    <div className="manage">
      <label className="sort">
        {sort === "count" ? "Most works" : sort === "chronological" ? "Chronological" : "A–Z"}
        <ChevronDown size={15} />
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
      <button aria-label="Expand all" title="Expand all" onClick={() => expand(true)}>
        <ChevronsUpDown size={19} />
        <span>Expand all</span>
      </button>
      <button aria-label="Collapse all" title="Collapse all" onClick={() => expand(false)}>
        <ChevronsDownUp size={19} />
        <span>Collapse all</span>
      </button>
    </div>
  )
}
