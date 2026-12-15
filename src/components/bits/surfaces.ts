// Reflective Card y Specular Button. El reflejo y los dos lóbulos del
// borde se calculan en el mismo espacio local. Un solo listener delegado.
function mount() {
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
      document.removeEventListener("pointermove", follow)
      document.removeEventListener("pointerdown", follow)
    },
    { once: true }
  )
}
document.addEventListener("astro:page-load", mount)
