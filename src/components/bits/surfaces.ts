// Glass Surface · variante SVG de React Bits. Canales R y B para desplazar
// cada eje. El centro gris mantiene quietos los textos detrás del vidrio.
function glass(bar: HTMLElement) {
  const map = document.querySelector("#nav-lens feImage")
  const resize = new ResizeObserver(([entry]) => {
    const w = Math.ceil(entry.contentRect.width)
    const h = Math.ceil(entry.contentRect.height)
    if (w < 30 || h < 30) return
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <defs>
        <linearGradient id="r"><stop stop-color="red"/><stop offset="1"/></linearGradient>
        <linearGradient id="b" x2="0" y2="1"><stop stop-color="blue"/><stop offset="1"/></linearGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="3"/></filter>
      </defs>
      <rect width="100%" height="100%" fill="url(#r)"/>
      <rect width="100%" height="100%" fill="url(#b)" style="mix-blend-mode:screen"/>
      <rect x="6" y="6" rx="26" width="${w - 12}" height="${h - 12}" fill="#808080" filter="url(#soft)"/>
    </svg>`
    map?.setAttribute("href", "data:image/svg+xml," + encodeURIComponent(svg))
  })
  resize.observe(bar)
  return resize
}

// Reflective Card y Specular Button. El reflejo y los dos lóbulos del
// borde se calculan en el mismo espacio local. Un solo listener delegado.
function mount() {
  const bar = document.querySelector<HTMLElement>("[data-app-bar]")
  if (!bar) return
  const lens = glass(bar)
  const motion = matchMedia("(prefers-reduced-motion:no-preference)")
  const fields =
    ".specular,.archive-panels button,[data-app-bar],.closing,.flex-strip button"
  function follow(e: PointerEvent) {
    if (!motion.matches || !(e.target instanceof Element)) return
    const el = e.target.closest<HTMLElement>(fields)
    if (!el) return
    const box = el.getBoundingClientRect()
    const x = (e.clientX - box.x) / box.width
    const y = (e.clientY - box.y) / box.height
    el.style.setProperty("--mx", x * 100 + "%")
    el.style.setProperty("--my", y * 100 + "%")
    el.style.setProperty("--spec", Math.atan2(y - 0.5, x - 0.5) + "rad")
  }
  document.addEventListener("pointermove", follow, { passive: true })
  document.addEventListener("pointerdown", follow, { passive: true })
  document.addEventListener(
    "astro:before-swap",
    () => {
      lens.disconnect()
      document.removeEventListener("pointermove", follow)
      document.removeEventListener("pointerdown", follow)
    },
    { once: true }
  )
}
document.addEventListener("astro:page-load", mount)
