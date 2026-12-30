import { ArrowRight, ChevronDown } from "lucide-react"
import { useEffect, useState } from "react"
import { count, labels, type Group, type Lens } from "./collection"

const narrow = window.matchMedia("(max-width: 880px)")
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

  // Keep the index aligned with the section at the top of the reading area.
  const [current, setCurrent] = useState(0)
  useEffect(() => {
    const headings = Array.from(document.querySelectorAll(".section-title"))
    function updateCurrent() {
      const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
      const next = headings.findIndex((heading) => heading.getBoundingClientRect().top > top + 36)
      setCurrent(next === -1 ? headings.length - 1 : Math.max(0, next - 1))
    }
    updateCurrent()
    window.addEventListener("scroll", updateCurrent)
    window.addEventListener("resize", updateCurrent)
    return () => {
      window.removeEventListener("scroll", updateCurrent)
      window.removeEventListener("resize", updateCurrent)
    }
  }, [groups])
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
        aria-current={i === current ? "location" : undefined}
        onClick={() => jump(i)}
        aria-label={`Jump to ${label}, ${count(works.length)}`}
        title={label}
      >
        {i === current && <ArrowRight size={18} />}
        <span className="destination-name">{abbreviate ? surnames[i] : label}</span>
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
