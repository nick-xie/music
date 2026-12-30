import { existsSync, readFileSync } from "node:fs"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { forPublication, loadCollection } from "./scripts/collection.ts"

export default defineConfig(({ command }) => {
  const works = loadCollection()
  const publish = command === "build"
  const approvals =
    publish && existsSync("data/notes.json")
      ? JSON.parse(readFileSync("data/notes.json", "utf8"))
      : []
  return {
    base: "./",
    plugins: [react()],
    define: { __WORKS__: JSON.stringify(publish ? forPublication(works, approvals) : works) },
  }
})
