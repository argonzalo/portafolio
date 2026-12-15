import { expect, test } from "@playwright/test"

test("el índice salta a la escena, abre su caso y vuelve al inicio", async ({
  page,
}) => {
  await page.goto("/")
  const index = page.getByRole("button", { name: "Abrir índice del recorrido" })
  await index.click()
  const nav = page.getByRole("navigation", { name: "Capítulos del recorrido" })
  await expect(nav.getByRole("link")).toHaveCount(10)
  await nav.getByRole("link", { name: "Naturalis" }).click()
  await expect(page.locator("#naturalis")).toBeFocused()
  const open = page.getByRole("button", { name: "Ver proyecto Naturalis" })
  await open.click()
  const dialog = page.getByRole("dialog")
  await expect(dialog.getByText("+900", { exact: true })).toBeAttached()
  await dialog.locator("summary").first().click()
  await expect(dialog.locator("details[open] p")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(open).toBeFocused()
  await index.click()
  await expect(nav.locator('[aria-current="location"]')).toHaveText(/Naturalis/)
  await nav.getByRole("link", { name: "Inicio" }).click()
  await expect(page.locator("#hero")).toBeFocused()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

test("archivo y galería con teclado", async ({ page }) => {
  await page.goto("/#archive")
  await expect(page.locator("#archive astro-island")).not.toHaveAttribute(
    "ssr",
    ""
  )
  const panels = page
    .getByRole("group", { name: "Vista previa de proyectos" })
    .getByRole("button")
  await expect(panels).toHaveCount(5)
  await panels.first().focus()
  await page.keyboard.press("ArrowRight")
  await expect(panels.nth(1)).toBeFocused()
  await expect(panels.nth(1)).toHaveAttribute("aria-pressed", "true")
  await page.keyboard.press("ArrowLeft")
  await page.getByRole("button", { name: /Ver detalles de Starbene/ }).click()
  const next = page.getByRole("button", { name: "Captura siguiente" })
  await next.click()
  await expect(page.getByText(/Captura 2 de/)).toBeVisible()
  await next.press("Home")
  await expect(page.getByText(/Captura 1 de/)).toBeVisible()
})

test.describe("pantalla táctil", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  })
  test("selecciona, abre y arrastra una captura sin desplazar la página", async ({
    page,
  }) => {
    await page.goto("/#archive")
    await expect(page.locator("#archive astro-island")).not.toHaveAttribute(
      "ssr",
      ""
    )
    await page.getByRole("button", { name: "Venta Duplex" }).tap()
    await page
      .getByRole("button", { name: /Ver detalles de Venta Duplex/ })
      .tap()
    const gallery = page.getByRole("group", { name: "Capturas del proyecto" })
    const image = gallery.getByRole("img").first()
    await expect(image).toBeVisible()
    const box = await image.boundingBox()
    if (!box) throw Error("Captura fuera de pantalla")
    const cdp = await page.context().newCDPSession(page)
    for (const [i, portion] of [0.8, 0.6, 0.4, 0.2].entries()) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [
          { x: box.x + box.width * portion, y: box.y + box.height / 2 },
        ],
      })
    }
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    })
    await expect(page.getByText(/Captura 2 de/)).toBeVisible()
    await expect(page.locator("[data-experience-stage]")).toHaveCount(0)
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    ).toBe(true)
  })
})
