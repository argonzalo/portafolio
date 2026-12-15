import { expect, test } from "@playwright/test"

test("la credencial se puede arrastrar y la navegación solo muestra el icono del índice", async ({
  page,
}) => {
  await page.goto("/")
  const badge = page.locator(".pass-face")
  await page.waitForFunction(() =>
    document.querySelector(".tether path")?.hasAttribute("d")
  )
  const box = await badge.boundingBox()
  if (!box) throw new Error("Falta la credencial")
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 85, y - 16, { steps: 10 })
  await expect
    .poll(async () => (await badge.boundingBox())?.x)
    .toBeGreaterThan(box.x + 30)
  await page.mouse.up()
  await expect(badge).toContainText("Software Dev")
  await expect(page.locator("[data-pass] button")).toHaveCount(0)
  await expect(
    page.getByRole("button", { name: "Abrir índice del recorrido" })
  ).toHaveText("")
})

for (const mobile of [false, true]) {
  test.describe(
    mobile ? "Pirp táctil con movimiento reducido" : "Pirp escritorio",
    () => {
      test.use(
        mobile
          ? {
              viewport: { width: 390, height: 844 },
              isMobile: true,
              hasTouch: true,
              reducedMotion: "reduce",
            }
          : {}
      )
      test("la noticia persiste y el umbral decide el resultado", async ({
        page,
      }) => {
        await page.goto("/?chapter=pirp&progress=0.3")
        const steps = page.getByRole("navigation", { name: "Etapas de Pirp" })
        const source = page.locator(".pirp-news-buttons button").nth(3)
        if (mobile) await source.tap()
        else await source.click()
        await expect(page.locator(".pirp-readout")).toContainText("Positivo")
        await page.getByRole("button", { name: "Ver conexiones" }).click()
        await expect(
          page.locator(".pirp-sources [aria-pressed=true]")
        ).toHaveText("Minuto 24")
        await expect(
          page.locator(".pirp-groups [aria-pressed=true]")
        ).toContainText("Gabinete")
        await steps.getByText("Noticias").click()
        await expect(source).toHaveAttribute("aria-pressed", "true")
        await expect(source).toBeInViewport({ ratio: 0.8 })
        await steps.getByText("Alerta").click()
        const range = page.getByRole("slider")
        await range.press("End")
        await page.getByRole("button", { name: /Sin alerta/ }).click()
        await expect(page.locator(".pirp-strategy ol")).toHaveCount(0)
        await page.getByRole("button", { name: "Ver propuesta" }).click()
        await expect(page.locator(".pirp-strategy li")).toHaveCount(3)
        await page.getByRole("button", { name: "Ajustar umbral" }).click()
        await expect(range).toHaveValue("60")
        await range.press("Home")
        await page.getByRole("button", { name: /Alerta activada/ }).click()
        await expect(page.locator(".pirp-strategy li")).toHaveCount(3)
        if (mobile)
          await expect(page.locator("[data-experience-stage]")).toHaveCount(0)
      })
    }
  )
}
