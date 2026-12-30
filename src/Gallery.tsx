import { ChevronDown, Feather } from "lucide-react"
import { useId } from "react"
import portraits from "../data/portraits.json"
import { type Work, type Group, type Lens, count } from "./collection"
import { icons } from "./Controls"
import { CopyPiece } from "./CopyPiece"

export function Portrait({ name }: { name: string }) {
  const key = (portraits as Record<string, string>)[name]
  const parts = name.split(" ")
  return (
    <span className="portrait" aria-hidden="true">
      {key ? (
        <img src={"./portraits/" + key + ".webp"} alt="" />
      ) : (
        [parts[0][0], parts.at(-1)?.[0]].join("")
      )}
    </span>
  )
}

function WorkCard({ work, lens, open }: { work: Work; lens: Lens; open: () => void }) {
  return (
    <div className="card-frame" data-category={work.category}>
      <button className="card" onClick={open} aria-haspopup="dialog">
        <span className="eyebrow">
          {lens === "category" ? work.era : work.category}
          {work.note && <Feather aria-label="Personal note" size={15} />}
        </span>
        <span className="work-title">{work.title}</span>
        {lens !== "composer" && <span className="byline">{work.composer}</span>}
        <span className="catalogue">{work.catalogue || work.form || work.era}</span>
      </button>
      <CopyPiece work={work} />
    </div>
  )
}

type Props = {
  headingId: string
  group: Group
  lens: Lens
  expanded: boolean
  toggle: () => void
  select: (index: number) => void
}
export function Section({ headingId, group, lens, expanded, toggle, select }: Props) {
  const id = useId()
  const Icon = icons[lens]
  const eras = [...new Set(group.works.map((work) => work.era))]
  return (
    <section className="section">
      <h2>
        <button
          id={headingId}
          className="section-title"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={toggle}
        >
          {lens === "composer" ? (
            <Portrait name={group.label} />
          ) : (
            <span className="seal">
              <Icon size={23} />
            </span>
          )}
          <span>
            {group.label}
            <span className="group-meta">
              {count(group.works.length)}
              {lens === "composer" && (
                <>
                  {" "}
                  <i /> {eras.join(" · ")}
                </>
              )}
            </span>
          </span>
          <span className="rule" />
          <span className="chevron">
            <ChevronDown size={20} />
          </span>
        </button>
      </h2>
      <div className="grid" id={id} hidden={!expanded}>
        {expanded &&
          group.works.map((work, i) => (
            <WorkCard key={work.id} work={work} lens={lens} open={() => select(i)} />
          ))}
      </div>
    </section>
  )
}
