import { useEffect, useLayoutEffect, useRef } from "react"
import { ArrowUpRight, ChevronLeft, ChevronRight, Feather, X } from "lucide-react"
import { CopyPiece } from "./CopyPiece"
import { labels, type Work, type Lens } from "./collection"
import { Portrait } from "./Gallery"

type Explore = (key: Lens, value: string) => void
function Tag({ field, value, explore }: { field: Lens; value: string; explore: Explore }) {
  return (
    <button
      className="chip"
      aria-label={"Explore " + labels[field] + ": " + value}
      onClick={() => explore(field, value)}
    >
      {value}
      <ArrowUpRight size={13} />
    </button>
  )
}

type Props = {
  list: Work[]
  index: number
  step: (index: number) => void
  close: () => void
  explore: Explore
}
export default function Detail({ list, index, step, close, explore }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const work = list[index]
  useLayoutEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  useEffect(() => {
    body.current?.scrollTo(0, 0)
  }, [work])
  return (
    <dialog
      ref={dialog}
      aria-labelledby="detail-title"
      onCancel={close}
      onClick={(event) => {
        if (event.target === dialog.current) close()
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" && index + 1 < list.length) step(index + 1)
        if (e.key === "ArrowLeft" && index > 0) step(index - 1)
      }}
    >
      <div className="drawer">
        <div className="drawer-tools">
          <button aria-label="Close details" onClick={close}>
            <X size={21} />
          </button>
          <CopyPiece key={work.id} work={work} />
          <button disabled={!index} aria-label="Previous work" onClick={() => step(index - 1)}>
            <ChevronLeft />
          </button>
          <span>
            {index + 1} / {list.length}
          </span>
          <button
            disabled={index === list.length - 1}
            aria-label="Next work"
            onClick={() => step(index + 1)}
          >
            <ChevronRight />
          </button>
        </div>
        <div ref={body} className="detail-content" tabIndex={0}>
          <div className="cover" data-category={work.category}>
            <div className="eyebrow">{work.category}</div>
            <h2 id="detail-title" aria-live="polite">
              {work.title}
            </h2>
            {(work.catalogue || work.year) && (
              <p>{[work.catalogue, work.year].filter(Boolean).join("   ·   ")}</p>
            )}
          </div>
          <div className="metadata">
            <button className="composer" onClick={() => explore("composer", work.composer)}>
              <Portrait name={work.composer} />
              {work.composer}
              <ArrowUpRight size={17} />
            </button>
            {work.note && (
              <section className="note">
                <h3>
                  <Feather />
                  Personal note
                </h3>
                <p>{work.note}</p>
              </section>
            )}
            {!!work.movements?.length && (
              <section>
                <h3>Preferred {work.movements.length > 1 ? "movements" : "movement"}</h3>
                {work.movements.map((m) => (
                  <p key={m}>{m}</p>
                ))}
              </section>
            )}
            {(work.interpretation || work.recording) && (
              <section>
                <h3>Interpretation</h3>
                {work.interpretation && <p>{work.interpretation}</p>}
                {work.recording && (
                  <a href={work.recording.url} target="_blank" rel="noreferrer">
                    {work.recording.label}
                    <ArrowUpRight />
                  </a>
                )}
              </section>
            )}
            <dl>
              {(["era", "category", "form"] as const).map((key) => {
                const value = work[key]
                return (
                  value && (
                    <div key={key}>
                      <dt>{labels[key]}</dt>
                      <dd>
                        <Tag field={key} value={value} explore={explore} />
                      </dd>
                    </div>
                  )
                )
              })}
            </dl>
            {!!work.character.length && (
              <section>
                <h3>Musical Character</h3>
                <div className="tags">
                  {work.character.map((tag) => (
                    <Tag key={tag} field="character" value={tag} explore={explore} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}
