import { Check, Copy } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { listeningQuery, type Work } from "./collection"

export function PieceActions({ work }: { work: Work }) {
  const query = listeningQuery(work)
  const piece = `${work.title} by ${work.composer}`
  const [copied, setCopied] = useState(false)
  const reset = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(reset.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(query)
      window.clearTimeout(reset.current)
      setCopied(true)
      reset.current = window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
      window.prompt("Clipboard unavailable. Copy this search text manually.", query)
    }
  }

  return (
    <>
      <button
        className="copy-piece"
        title="Copy piece for search"
        aria-label={`Copy ${piece} for search`}
        onClick={copy}
      >
        {copied ? <Check size={17} /> : <Copy size={16} />}
        <span aria-live="polite">{copied ? "Copied" : ""}</span>
      </button>
      <a
        className="youtube"
        href={`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`}
        target="_blank"
        rel="noopener noreferrer"
        title="Search on YouTube (opens in a new tab)"
        aria-label={`Search YouTube for ${piece} (opens in a new tab)`}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            stroke="currentColor"
            d="M12 4.5c-3 0-6.5.1-8 .6C2.2 5.7 2 8 2 12s.2 6.3 2 6.9c1.5.5 5 .6 8 .6s6.5-.1 8-.6c1.8-.6 2-2.9 2-6.9s-.2-6.3-2-6.9c-1.5-.5-5-.6-8-.6Z"
          />
          <path fill="currentColor" d="M10 8.5v7l6-3.5Z" />
        </svg>
      </a>
    </>
  )
}
