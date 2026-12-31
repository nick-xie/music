import { test, expect } from "@playwright/test"
import { readSource } from "../scripts/collection.ts"
const works = readSource()
test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.locator(".work").first()).toBeVisible()
})

test("The page and sticky bar share the paper color with a dark system preference", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await page.reload()
  const paper = "rgb(250, 249, 244)"
  for (const surface of ["html", "body", "#root", ".toolbar"]) {
    await expect(page.locator(surface)).toHaveCSS("background-color", paper)
  }
  await expect(page.locator("h1")).toHaveCSS("color", "rgb(25, 27, 23)")
})

test("Change lenses with active filters, sort, expand and reset", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true })
  const status = page.getByRole("status")
  const groups = page.locator(".section-title")
  const rows = page.locator(".work")
  await button("Composer").click()
  await expect(button("Composer")).toHaveAttribute("aria-pressed", "true")
  await expect(groups.first()).toContainText("Johann Sebastian Bach")
  await button("Collapse all").click()
  await expect(rows).toHaveCount(0)
  await groups.first().click()
  const bach = works.filter((w) => w.composer === "Johann Sebastian Bach")
  await expect(rows).toHaveCount(bach.length)
  await button("Expand all").click()
  await expect(rows).toHaveCount(works.length)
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
      expect(await rows.count()).toBeGreaterThan(n)
    }
  }
  await filter
    .getByRole("combobox", { name: "Composer", exact: true })
    .selectOption("Johann Sebastian Bach")
  await expect(rows).toHaveCount(bach.filter((w) => w.category === "Chamber").length)
  await filter.getByRole("combobox", { name: "Era", exact: true }).selectOption("Romantic")
  await expect(page.getByText("No matching works")).toBeVisible()
  await button("Clear all").click()
  await expect(page.locator(".summary")).toContainText(works.length + " works")
  await expect(status).toHaveCount(0)
})

test("Notes, keyboard dismissal, metadata links and movement search", async ({ page }) => {
  const search = page.getByRole("searchbox")
  await search.fill("Praeludium Grieg")
  const row = page.locator(".work").first()
  await row.focus()
  await page.keyboard.press("Enter")
  const dialog = page.getByRole("dialog")
  await expect(dialog).toContainText("Holberg Suite")
  await expect(dialog).toContainText("potentially favourite single piece of music ever")
  await expect(dialog).toContainText("I. Praeludium")
  await page.keyboard.press("Escape")
  await expect(dialog).not.toBeVisible()
  await expect(row).toBeFocused()
  await expect(search).toHaveValue("Praeludium Grieg")
  await search.fill("Tempo di valse")
  await row.click()
  await expect(dialog).toContainText("II. Tempo di valse")
  await expect(dialog).toContainText("IV. Larghetto")
  await dialog.getByRole("button", { name: "Explore Form: Serenade" }).click()
  await expect(dialog).not.toBeVisible()
  await expect(search).toHaveValue("")
  await expect(page.getByRole("button", { name: "Remove Form filter: Serenade" })).toBeVisible()
})
test("Form groups support browsing, exact drawer links and switching back to a family", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Form", exact: true }).click()
  await expect(page.locator(".hint")).toContainText("Related musical forms")
  const sections = page.locator(".section-title")
  await expect(sections).toHaveCount(15)
  await expect(sections.filter({ hasText: "Symphonic poems" })).toHaveCount(1)
  const search = page.getByRole("searchbox")
  await search.fill("Chopin nocturne")
  await expect(sections.first()).toContainText("Character pieces")
  await page.locator(".work").filter({ hasText: "Nocturne" }).first().click()
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Explore Form: Nocturne", exact: true })
    .click()
  await expect(search).toHaveValue("")
  await expect(page.locator(".work")).toHaveCount(4)
  await page.getByRole("button", { name: /Filters/ }).click()
  const filter = page.getByRole("combobox", { name: "Form", exact: true })
  await expect(filter).toHaveValue("Nocturne")
  await filter.selectOption("Concertos")
  await expect(filter.locator("option")).toHaveCount(16)
  await expect(page.locator(".work")).toHaveCount(24)
  await search.fill("grosso")
  await expect(page.locator(".work")).toHaveCount(2)
})

test("Long titles, detail navigation, scroll position and character exploration", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Composer", exact: true }).click()
  const row = page.locator(".work").filter({ hasText: "Viola da Gamba" }).first()
  await row.scrollIntoViewIfNeeded()
  const before = await page.evaluate(() => scrollY)
  await row.click()
  const dialog = page.getByRole("dialog")
  await expect(dialog).toContainText("Harpsichord in G Major")
  await dialog.getByLabel("Next work").click()
  await expect(dialog).toContainText("BWV 1039")
  await dialog.getByLabel("Close details").click()
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(3)
  await row.click()
  await dialog.getByRole("button", { name: "Explore Musical Character: Meditative" }).click()
  await expect(page.getByRole("button", { name: /Remove Musical Character filter/ })).toBeVisible()
})
test("No overflow or clipped titles", async ({ page }) => {
  await page.getByRole("button", { name: "Expand all" }).click()
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 375, 390, 580, 600, 741, 768, 831, 881, 1001, 1051, 1151, 1366, 1920]) {
    await page.setViewportSize({ width, height: 850 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(
      await page
        .locator(".work")
        .evaluateAll((rows) =>
          rows
            .filter((c) => c.scrollWidth > c.clientWidth + 1 || c.scrollHeight > c.clientHeight + 1)
            .map((c) => c.textContent),
        ),
    ).toEqual([])
  }
})

test("Jump links track the lens and open collapsed groups without filtering", async ({ page }) => {
  await page.getByRole("button", { name: "Composer", exact: true }).click()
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
  await expect(page.locator(".work")).toHaveCount(
    works.filter((w) => w.composer === "Edvard Grieg").length,
  )
  await expect(page.locator(".summary")).toContainText(works.length + " works")
  await expect(status).toHaveCount(0)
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

test("Copy a search from the row and drawer without copying a personal note", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.getByRole("searchbox").fill("Holberg")
  const row = page.locator(".work-row").first()
  await expect(row.getByLabel("Personal note")).toBeVisible()
  const copy = row.getByRole("button", { name: /Copy Holberg Suite/ })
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

test("YouTube opens a separate search for the current piece from the list and drawer", async ({
  page,
  context,
}) => {
  await context.route("https://www.youtube.com/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "Search results" }),
  )
  const row = page.locator(".work-row").first()
  const link = row.getByRole("link", { name: /Search YouTube for Holberg Suite by Edvard Grieg/ })
  const query = "Edvard Grieg Holberg Suite Op. 40 I. Praeludium"
  const popup = page.waitForEvent("popup")
  await link.click()
  const results = await popup
  const url = new URL(results.url())
  expect(url.origin + url.pathname).toBe("https://www.youtube.com/results")
  expect([...url.searchParams]).toEqual([["search_query", query]])
  await results.close()
  const drawer = page.getByRole("dialog")
  await expect(drawer).not.toBeVisible()
  await row.locator(".work").click()
  const drawerLink = drawer.getByRole("link", { name: /Search YouTube/ })
  await expect(drawerLink).toHaveAttribute("href", url.href)
  await expect(drawerLink).toHaveAttribute("target", "_blank")
  await drawer.getByRole("button", { name: "Next work" }).click()
  await expect(drawerLink).toHaveAttribute("href", /Slavonic%20Dances/)
  await page.keyboard.press("Escape")
  await page.getByRole("searchbox").fill("Farandole")
  const bizet = page.getByRole("link", { name: /Search YouTube for L’Arlésienne/ })
  const href = await bizet.getAttribute("href")
  expect(new URL(href!).searchParams.get("search_query")).toContain(
    "L’Arlésienne Suites Nos. 1 & 2",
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
  await expect(page.locator(".work")).toHaveCount(0)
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
  await expect(page.locator(".work")).toHaveCount(0)
  await search.fill("Violin BWV 1042")
  await expect(random).toBeDisabled()
})

test("Numbered rows keep their position and follow the open piece", async ({ page }) => {
  const firstGroup = page.locator(".works").first()
  const first = firstGroup.locator(".work").first()
  const current = page.locator('.work[aria-current="true"]')
  await expect(page.getByRole("navigation")).toHaveCount(1)
  await expect(first.locator(".number")).toHaveText("01")
  await expect(first.locator(".byline")).toContainText("Edvard Grieg")
  await expect(page.locator(".works").nth(1).locator(".number").first()).toHaveText("01")
  await page.evaluate(() => document.fonts.ready)
  const before = await first.boundingBox()
  await first.click()
  const dialog = page.getByRole("dialog")
  await expect(current).toContainText("Holberg Suite")
  await page.keyboard.press("ArrowRight")
  await expect(current.locator(".number")).toHaveText("02")
  await expect(dialog.locator("h2")).toHaveText(await current.locator(".work-title").innerText())
  await expect(first.boundingBox()).resolves.toEqual(before)
  await page.keyboard.press("Escape")
  await expect(current).toHaveCount(0)
  await expect(first).toBeFocused()
})

test("Category opens first and the sticky toolbar clears the index and group headings", async ({
  page,
}) => {
  const toolbar = page.locator(".toolbar")
  const lenses = toolbar.getByRole("group", { name: "Explore by" }).getByRole("button")
  const names = ["Category", "Era", "Composer", "Form", "Musical Character"]
  await expect(lenses).toHaveCount(names.length)
  for (const [i, name] of names.entries()) await expect(lenses.nth(i)).toHaveAccessibleName(name)
  await expect(lenses.first()).toHaveAttribute("aria-pressed", "true")
  await expect(page.locator(".section-title").first()).toContainText("Orchestral")
  const totals = page.locator(".masthead .summary")
  await expect(totals).toBeVisible()
  await expect(totals).toContainText(works.length + " works")
  await expect(totals).toContainText(new Set(works.map((w) => w.composer)).size + " composers")
  const piano = page.getByRole("button", { name: /Jump to Piano,/ })
  await piano.click()
  const title = page.locator(".section-title").filter({ hasText: "Piano" }).first()
  await expect(title).toBeFocused()
  await expect(piano).toHaveAttribute("aria-current", "location")
  await expect(totals).not.toBeInViewport()
  await expect(lenses.first()).toBeInViewport({ ratio: 1 })
  await expect(toolbar.getByRole("searchbox")).toBeInViewport({ ratio: 1 })
  const bar = (await toolbar.boundingBox())!
  expect(bar.y).toBeCloseTo(0)
  expect((await title.boundingBox())!.y).toBeGreaterThan(bar.height)
  if (page.viewportSize()!.width > 880) {
    expect((await page.locator("aside").boundingBox())!.y).toBeGreaterThan(bar.height)
  }
  await lenses.nth(2).click()
  await expect(lenses.nth(2)).toHaveAttribute("aria-pressed", "true")
  await expect(page.locator(".section-title").first()).toBeInViewport()
  await page.evaluate(() => window.scrollBy(0, 1400))
  await toolbar.getByRole("button", { name: "Filters", exact: true }).click()
  await expect(page.getByRole("combobox", { name: "Composer", exact: true })).toBeInViewport()
  await toolbar.getByRole("button", { name: "Filters", exact: true }).click()
  await page.evaluate(() => window.scrollBy(0, 1400))
  await toolbar.getByRole("searchbox").fill("Holberg")
  await expect(page.getByRole("status")).toHaveText("1 of " + works.length + " works")
  await expect(page.locator(".work").first()).toBeInViewport()
})
