import { Check, Copy } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { listeningQuery, type Work } from "./collection"

export function CopyPiece({ work }: { work: Work }) {
  const [copied, setCopied] = useState(false)
  const reset = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(reset.current), [])

  async function copy() {
    const text = listeningQuery(work)
    try {
      await navigator.clipboard.writeText(text)
      window.clearTimeout(reset.current)
      setCopied(true)
      reset.current = window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
      window.prompt("Clipboard unavailable. Copy this search text manually.", text)
    }
  }

  return (
    <button
      className="copy-piece"
      title="Copy piece for search"
      aria-label={`Copy ${work.title} by ${work.composer} for search`}
      onClick={copy}
    >
      {copied ? <Check size={17} /> : <Copy size={16} />}
      <span aria-live="polite">{copied ? "Copied" : ""}</span>
    </button>
  )
}
