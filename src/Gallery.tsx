import { ChevronDown, Feather } from "lucide-react"
import { useId, type ReactNode } from "react"
import portraits from "../data/portraits.json"
import { type Work, type Group, type Lens, count } from "./collection"
import { PieceActions } from "./PieceActions"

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

type RowProps = { work: Work; lens: Lens; position: number; selected: boolean; open: () => void }
function WorkRow({ work, lens, position, selected, open }: RowProps) {
  const byline = lens === "composer" ? work.category : work.composer
  const extra =
    work.catalogue || (work.form !== work.title && lens !== "form" ? work.form : undefined)
  return (
    <li className="work-row">
      <button
        className="work"
        aria-current={selected || undefined}
        onClick={open}
        aria-haspopup="dialog"
      >
        <span className="number" aria-hidden="true">
          {String(position).padStart(2, "0")}
        </span>
        <span className="work-title">{work.title}</span>
        <span className="byline">
          {byline}
          {extra && <span className="catalogue">{extra}</span>}
        </span>
        {work.note && <Feather className="annotation" aria-label="Personal note" size={18} />}
      </button>
      <PieceActions work={work} />
    </li>
  )
}

type Props = {
  headingId: string
  group: Group
  lens: Lens
  expanded: boolean
  selectedIndex?: number
  toggle: () => void
  select: (index: number) => void
  actions?: ReactNode
}
export function Section({
  headingId,
  group,
  lens,
  expanded,
  selectedIndex,
  toggle,
  select,
  actions,
}: Props) {
  const id = useId()
  return (
    <section className="section">
      <div className="section-heading">
        <h2>
          <button
            id={headingId}
            className="section-title"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={toggle}
          >
            {lens === "composer" && <Portrait name={group.label} />}
            <span className="group-name">{group.label}</span>
            <span className="group-meta">{count(group.works.length)}</span>
            <ChevronDown className="chevron" size={18} />
          </button>
        </h2>
        {actions}
      </div>
      <ol className="works" id={id} hidden={!expanded}>
        {expanded &&
          group.works.map((work, i) => (
            <WorkRow
              key={work.id}
              work={work}
              lens={lens}
              position={i + 1}
              selected={selectedIndex === i}
              open={() => select(i)}
            />
          ))}
      </ol>
    </section>
  )
}
