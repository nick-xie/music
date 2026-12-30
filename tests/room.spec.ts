import { test, expect } from "@playwright/test"
import { readSource } from "../scripts/collection.ts"
const works = readSource()
test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.locator(".card").first()).toBeVisible()
})

test("Change lenses with active filters, sort, expand and reset", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true })
  const status = page.getByRole("status")
  const groups = page.locator(".section-title")
  const cards = page.locator(".card")
  await expect(button("Composer")).toHaveAttribute("aria-pressed", "true")
  await expect(groups.first()).toContainText("Johann Sebastian Bach")
  await button("Collapse all").click()
  await expect(cards).toHaveCount(0)
  await groups.first().click()
  const bach = works.filter((w) => w.composer === "Johann Sebastian Bach")
  await expect(cards).toHaveCount(bach.length)
  await button("Expand all").click()
  await expect(cards).toHaveCount(works.length)
  await page.getByLabel("Sort groups").selectOption("alphabetical")
  await expect(groups.first()).toContainText("Alain Lefèvre")
  await button("Filters").click()
  const filter = page.locator("#filters")
  await filter.getByRole("combobox", { name: "Category", exact: true }).selectOption("Chamber")
  const n = works.filter((w) => w.category === "Chamber").length
  for (const lens of ["Era", "Musical Character", "Form", "Category"]) {
    await button(lens).click()
    await expect(status).toHaveText(n + " of " + works.length + " works")
    if (lens === "Musical Character") {
      await button("Expand all").click()
      expect(await cards.count()).toBeGreaterThan(n)
    }
  }
  await filter
    .getByRole("combobox", { name: "Composer", exact: true })
    .selectOption("Johann Sebastian Bach")
  await expect(cards).toHaveCount(bach.filter((w) => w.category === "Chamber").length)
  await filter.getByRole("combobox", { name: "Era", exact: true }).selectOption("Romantic")
  await expect(page.getByText("No matching works")).toBeVisible()
  await button("Clear all").click()
  await expect(status).toHaveText(works.length + " of " + works.length + " works")
})

test("Notes, keyboard dismissal, metadata links and movement search", async ({ page }) => {
  const search = page.getByRole("searchbox")
  await search.fill("Praeludium Grieg")
  const card = page.locator(".card").first()
  await card.focus()
  await page.keyboard.press("Enter")
  const dialog = page.getByRole("dialog")
  await expect(dialog).toContainText("Holberg Suite")
  await expect(dialog).toContainText("potentially favourite single piece of music ever")
  await expect(dialog).toContainText("I. Praeludium")
  await page.keyboard.press("Escape")
  await expect(dialog).not.toBeVisible()
  await expect(card).toBeFocused()
  await expect(search).toHaveValue("Praeludium Grieg")
  await search.fill("Tempo di valse")
  await card.click()
  await expect(dialog).toContainText("II. Tempo di valse")
  await expect(dialog).toContainText("IV. Larghetto")
  await dialog.getByRole("button", { name: "Explore Form: Serenade" }).click()
  await expect(dialog).not.toBeVisible()
  await expect(search).toHaveValue("")
  await expect(page.getByRole("button", { name: "Remove Form filter: Serenade" })).toBeVisible()
})
test("Long titles, detail navigation, scroll position and character exploration", async ({
  page,
}) => {
  const card = page.locator(".card").filter({ hasText: "Viola da Gamba" }).first()
  await card.scrollIntoViewIfNeeded()
  const before = await page.evaluate(() => scrollY)
  await card.click()
  const dialog = page.getByRole("dialog")
  await expect(dialog).toContainText("Harpsichord in G Major")
  await dialog.getByLabel("Next work").click()
  await expect(dialog).toContainText("BWV 1039")
  await dialog.getByLabel("Close details").click()
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(3)
  await card.click()
  await dialog.getByRole("button", { name: "Explore Musical Character: Meditative" }).click()
  await expect(page.getByRole("button", { name: /Remove Musical Character filter/ })).toBeVisible()
})
test("No overflow or clipped titles", async ({ page }) => {
  await page.getByRole("button", { name: "Expand all" }).click()
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 375, 390, 580, 600, 768, 1001, 1100, 1366, 1920]) {
    await page.setViewportSize({ width, height: 850 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(
      await page
        .locator(".card")
        .evaluateAll((cards) =>
          cards
            .filter((c) => c.scrollWidth > c.clientWidth + 1 || c.scrollHeight > c.clientHeight + 1)
            .map((c) => c.textContent),
        ),
    ).toEqual([])
  }
})

test("Jump links track the lens and open collapsed groups without filtering", async ({ page }) => {
  const index = page.getByRole("navigation")
  const jump = index.locator(".destination")
  const status = page.getByRole("status")
  const groups = page.locator(".section-title")
  const composerCount = new Set(works.map((w) => w.composer)).size
  await expect(page.getByText("Some of my favourite musical works")).toBeVisible()
  await index.getByRole("button", { name: `All ${composerCount} composers` }).click()
  await expect(jump).toHaveCount(composerCount)
  await page.getByRole("button", { name: "Collapse all" }).click()
  await index.getByRole("button", { name: /Jump to Edvard Grieg,/ }).click()
  const grieg = groups.filter({ hasText: "Edvard Grieg" })
  await expect(grieg).toBeFocused()
  await expect(grieg).toHaveAttribute("aria-expanded", "true")
  await expect(page.locator(".card")).toHaveCount(
    works.filter((w) => w.composer === "Edvard Grieg").length,
  )
  await expect(status).toHaveText(works.length + " of " + works.length + " works")
  await page.getByRole("button", { name: "Category", exact: true }).click()
  await expect(page.getByText(/This is my own personal categorization/)).toBeVisible()
  await expect(jump).toHaveCount(new Set(works.map((w) => w.category)).size)
  await page.getByRole("button", { name: "Filters", exact: true }).click()
  await page.getByRole("combobox", { name: "Era", exact: true }).selectOption("Baroque")
  const matches = works.filter((w) => w.era === "Baroque")
  await expect(jump).toHaveCount(new Set(matches.map((w) => w.category)).size)
  const piano = matches.filter((w) => w.category === "Piano").length
  await index.getByRole("button", { name: `Jump to Piano, ${piano} works` }).click()
  await expect(groups.filter({ hasText: "Piano" })).toBeFocused()
  await expect(status).toHaveText(matches.length + " of " + works.length + " works")
})

test("Copy a search from the card and drawer without copying a personal note", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.getByRole("searchbox").fill("Holberg")
  const card = page.locator(".card-frame").first()
  await expect(card.getByLabel("Personal note")).toBeVisible()
  const copy = card.getByRole("button", { name: /Copy Holberg Suite/ })
  await copy.click()
  await expect(copy).toHaveText("Copied")
  await expect(page.getByRole("dialog")).not.toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "Edvard Grieg Holberg Suite Op. 40 I. Praeludium",
  )
  await page.getByRole("searchbox").fill("Tempo di valse")
  await page.getByRole("button", { name: "Random piece" }).click()
  const detailCopy = page.getByRole("dialog").getByRole("button", { name: /Copy Serenade/ })
  await detailCopy.press("Enter")
  await expect(detailCopy).toHaveText("Copied")
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "Antonin Dvorak Serenade for Strings in E Major Op. 22 II. Tempo di valse IV. Larghetto",
  )
})

test("Blocked clipboard offers the search text for manual copy", async ({ page }) => {
  await page.getByRole("searchbox").fill("BWV 1042")
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined }))
  const prompt = page.waitForEvent("dialog")
  const click = page.locator(".copy-piece").first().click()
  const fallback = await prompt
  const value = fallback.defaultValue()
  await fallback.dismiss()
  await click
  expect(value).toBe("Johann Sebastian Bach Violin Concerto in E Major BWV 1042")
  await expect(page.getByRole("dialog")).not.toBeVisible()
  await expect(page.getByText("Copied")).not.toBeVisible()
})

test("Random piece draws from unique filtered matches, even when groups are collapsed", async ({
  page,
}) => {
  const random = page.getByRole("button", { name: "Random piece" })
  const search = page.getByRole("searchbox")
  await page.getByRole("button", { name: "Musical Character", exact: true }).click()
  await page.getByRole("button", { name: "Filters", exact: true }).click()
  await page.getByRole("combobox", { name: "Category", exact: true }).selectOption("Piano")
  await search.fill("Keyboard Bach")
  await expect(page.getByRole("status")).toHaveText("2 of " + works.length + " works")
  await page.getByRole("button", { name: "Collapse all" }).click()
  await expect(page.locator(".card")).toHaveCount(0)
  for (const [fraction, catalogue] of [
    [0.49, "BWV 1054"],
    [0.51, "BWV 1056"],
  ] as const) {
    await page.evaluate((f) => {
      Math.random = () => f
    }, fraction)
    await random.click()
    await expect(page.getByRole("dialog")).toContainText(catalogue)
    await page.keyboard.press("Escape")
    await expect(random).toBeFocused()
  }
  await expect(search).toHaveValue("Keyboard Bach")
  await expect(page.locator(".card")).toHaveCount(0)
  await search.fill("Violin BWV 1042")
  await expect(random).toBeDisabled()
})
