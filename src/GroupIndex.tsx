import { ChevronDown } from "lucide-react"
import { useEffect, useState } from "react"
import { count, labels, type Group, type Lens } from "./collection"

const narrow = window.matchMedia("(max-width: 760px)")
const plurals = {
  composer: "composers",
  character: "characters",
  form: "forms",
}

function shortName(name: string) {
  return name.match(/\S+(?: (?:II|III|IV|Jr\.|\(.+\)))?$/)?.[0] ?? name
}

type Props = {
  groups: Group[]
  lens: Lens
  jump: (index: number) => void
}

export function GroupIndex({ groups, lens, jump }: Props) {
  const [expanded, setExpanded] = useState(false)
  const [compact, setCompact] = useState(narrow.matches)
  useEffect(() => {
    const onResize = () => setCompact(narrow.matches)
    narrow.addEventListener("change", onResize)
    return () => narrow.removeEventListener("change", onResize)
  }, [])

  if (groups.length < 2) return null
  const longList = lens === "composer" || (compact && (lens === "form" || lens === "character"))
  const limit = compact ? 5 : 7
  const collapsible = longList && groups.length > limit + 1
  const surnames = groups.map((group) => shortName(group.label))
  const destinations = groups.map(({ label, works }, i) => {
    const abbreviate =
      lens === "composer" && surnames.indexOf(surnames[i]) === surnames.lastIndexOf(surnames[i])
    return (
      <button
        className="destination"
        key={label}
        data-category={lens === "category" ? label : undefined}
        onClick={() => jump(i)}
        aria-label={`Jump to ${label}, ${count(works.length)}`}
        title={label}
      >
        {abbreviate ? surnames[i] : label}
        <span>{works.length}</span>
      </button>
    )
  })

  return (
    <nav className="group-index" aria-label={labels[lens] + " index"}>
      <span className="index-label">Jump to</span>
      {collapsible ? (
        <>
          {destinations.slice(0, limit)}
          <button
            className="index-toggle"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Show fewer" : `All ${groups.length} ${plurals[lens]}`}
            <ChevronDown size={15} />
          </button>
          {expanded && <div className="more-groups">{destinations.slice(limit)}</div>}
        </>
      ) : (
        destinations
      )}
    </nav>
  )
}
