import { createRoot } from "react-dom/client"
import { ArrowUp } from "lucide-react"
import { useState, useRef, useEffect } from "react"
import "@fontsource-variable/dm-sans/standard.css"
import "@fontsource-variable/source-serif-4/standard.css"
import "@fontsource-variable/source-serif-4/standard-italic.css"
import "./style.css"
import Controls, { GroupControls } from "./Controls"
import { GroupIndex } from "./GroupIndex"
import { Section } from "./Gallery"
import Detail from "./Detail"
import {
  filterWorks,
  group,
  lenses,
  searchIndex,
  type Filters,
  type Group,
  type Lens,
  type Sort,
  type Work,
} from "./collection"

declare const __WORKS__: Work[]
const works = __WORKS__
const index = works.map(searchIndex)

function BackToTop({ onClick }: { onClick: () => void }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight)
    onScroll()
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  return show ? (
    <button className="back" aria-label="Back to collection controls" onClick={onClick}>
      <ArrowUp size={20} />
    </button>
  ) : null
}

function App() {
  const [lens, setLens] = useState<Lens>(lenses[0])
  const [sort, setSort] = useState<Sort>("count")
  const [filters, setFilters] = useState<Filters>({})
  const [query, setQuery] = useState("")
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [detail, setDetail] = useState<{ group: Group; index: number } | null>(null)
  const main = useRef<HTMLElement>(null)
  const matched = filterWorks(works, filters, query, index)
  const groups = group(matched, lens, sort)

  function openRandom() {
    // Pick before grouping so a work with multiple character tags gets one chance.
    const work = matched[Math.floor(Math.random() * matched.length)]
    const section = groups.find((group) => group.works.includes(work))
    if (section) setDetail({ group: section, index: section.works.indexOf(work) })
  }

  function update(filters: Filters, query: string) {
    setFilters(filters)
    setQuery(query)
    setExpanded({})
  }
  function changeLens(next: Lens) {
    if (next === lens) return
    setLens(next)
    setExpanded({})
    setSort(next === "era" ? "chronological" : sort === "chronological" ? "count" : sort)
  }
  function explore(field: Lens, value: string) {
    setDetail(null)
    update({ [field]: value }, "")
    requestAnimationFrame(backToControls)
  }
  function jumpToGroup(i: number) {
    setExpanded((previous) => ({ ...previous, [groups[i].label]: true }))
    requestAnimationFrame(() => {
      const heading = document.getElementById("group-" + i)
      heading?.focus({ preventScroll: true })
      heading?.scrollIntoView({ block: "start" })
    })
  }
  function backToControls() {
    main.current?.focus({ preventScroll: true })
    main.current?.scrollIntoView()
  }
  return (
    <>
      <main ref={main} className="wrap" tabIndex={-1}>
        <Controls
          works={works}
          matched={matched.length}
          onRandom={openRandom}
          lens={lens}
          setLens={changeLens}
          filters={filters}
          query={query}
          update={update}
        />
        <div key={lens} className="collection">
          {groups.length > 0 && (
            <aside>
              <GroupIndex groups={groups} lens={lens} jump={jumpToGroup} />
              {lens === "category" && (
                <p className="hint">
                  This is my own personal categorization of the works, I am aware some of these are
                  a bit debatable.
                </p>
              )}
              {lens === "form" && (
                <p className="hint">
                  Related musical forms are grouped together for easier browsing. Each work’s
                  specific form is listed in its details.
                </p>
              )}
              {lens === "character" && matched.length > 0 && (
                <p className="hint">
                  A work can appear in several groups. Each work is counted once above.
                </p>
              )}
            </aside>
          )}
          <div className="sections">
            {groups.map((group, i) => {
              const open = Object.hasOwn(expanded, group.label)
                ? expanded[group.label]
                : i < 3 || groups.length <= 5 || !!query.trim() || group.works.length > 1
              return (
                <Section
                  key={group.label}
                  lens={lens}
                  headingId={"group-" + i}
                  group={group}
                  expanded={open}
                  selectedIndex={detail?.group.label === group.label ? detail.index : undefined}
                  actions={
                    i === 0 && (
                      <GroupControls
                        lens={lens}
                        sort={sort}
                        setSort={setSort}
                        expand={(all) =>
                          setExpanded(Object.fromEntries(groups.map((g) => [g.label, all])))
                        }
                      />
                    )
                  }
                  toggle={() => setExpanded({ ...expanded, [group.label]: !open })}
                  select={(index) => setDetail({ group, index })}
                />
              )
            })}
            {!matched.length && (
              <section className="empty">
                <h2>No matching works</h2>
                <button onClick={() => update({}, "")}>Clear search and filters</button>
              </section>
            )}
          </div>
        </div>
        <BackToTop onClick={backToControls} />
      </main>
      {detail && (
        <Detail
          list={detail.group.works}
          index={detail.index}
          close={() => setDetail(null)}
          step={(index) => setDetail({ ...detail, index })}
          explore={explore}
        />
      )}
    </>
  )
}
createRoot(document.getElementById("root")!).render(<App />)
