import type { Project } from "@/lib/projects"
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react"
import { useRef, useState } from "react"
import { AgntPreview } from "./AgntPreview"
import "./flexCarousel.css"

// Contador de Flex Carousel de React Bits, separado del anuncio accesible.
function Digits({ value }: { value: number }) {
  return (
    <span className="flex-digits">
      {String(value)
        .padStart(2, "0")
        .split("")
        .map((digit, i) => (
          <span
            key={i}
            style={{ transform: "translateY(" + -Number(digit) * 10 + "%)" }}
          >
            {"0123456789".split("").map((n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        ))}
    </span>
  )
}

type Slide = Project["images"][number] & { live?: boolean }

// Flex Carousel · la perspectiva responde al arrastre sin deformar las capturas en reposo.
function CaptureCarousel({ project }: { project: Project }) {
  const [index, setIndex] = useState(0)
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const rail = useRef<HTMLDivElement>(null)
  // AGNT abre con el resumen interactivo de su viñeta antes de las capturas.
  const images: Slide[] =
    project.id === "agnt"
      ? [
          { src: "agnt:interactivo", alt: "Vista interactiva", live: true },
          ...project.images,
        ]
      : project.images
  const image = images[index]
  if (!image)
    return (
      <p className="mt-6 text-sm text-white/70">
        Proyecto sin capturas públicas
      </p>
    )

  function goTo(value: number) {
    const next = Math.max(0, Math.min(value, images.length - 1))
    setIndex(next)
    const strip = rail.current
    const thumb = strip?.children[next] as HTMLElement | undefined
    if (strip && thumb)
      strip.scrollLeft =
        thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2
    return thumb
  }
  const control =
    "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-white/20 hover:bg-white/10 aria-disabled:opacity-30 aria-disabled:cursor-default"

  return (
    <div
      role="group"
      aria-label="Capturas del proyecto"
      aria-roledescription="carrusel"
      className="mt-6"
      onKeyDown={(e) => {
        const keys: Record<string, number> = {
          ArrowRight: index + 1,
          ArrowLeft: index - 1,
          Home: 0,
          End: images.length - 1,
        }
        if (!Object.hasOwn(keys, e.key)) return
        e.preventDefault()
        const thumb = goTo(keys[e.key])
        if (rail.current?.contains(e.target as Node))
          thumb?.focus({ preventScroll: true })
      }}
    >
      <div
        className="flex-stage aspect-[16/10] max-h-[44dvh] w-full touch-pan-y touch-pinch-zoom overflow-hidden rounded-xl bg-black/50 select-none"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0 || images.length < 2) return
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const start = drag.current
          if (!start || e.pointerId !== start.id) return
          const t = Math.max(
            -1,
            Math.min(1, (e.clientX - start.x) / e.currentTarget.clientWidth)
          )
          e.currentTarget.style.setProperty("--drag", String(t))
        }}
        onLostPointerCapture={(e) => {
          drag.current = null
          e.currentTarget.style.removeProperty("--drag")
        }}
        onPointerUp={(e) => {
          const start = drag.current
          if (!start || e.pointerId !== start.id) return
          drag.current = null
          const dx = start.x - e.clientX
          if (Math.abs(dx) > Math.max(32, Math.abs(e.clientY - start.y)))
            goTo(index + Math.sign(dx))
        }}
      >
        {image.live ? (
          <AgntPreview />
        ) : (
          <img
            key={image.src}
            src={image.src}
            alt={image.alt || project.title}
            draggable={false}
            className="h-full w-full object-contain motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in"
          />
        )}
      </div>
      {image.caption && (
        <p className="mt-2 text-sm text-white/80">{image.caption}</p>
      )}
      {images.length > 1 && (
        <>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              className={control}
              aria-label="Captura anterior"
              onClick={() => goTo(index - 1)}
              aria-disabled={index === 0}
            >
              <ChevronLeft size={18} />
            </button>
            <div
              ref={rail}
              className="flex-strip relative flex min-w-0 flex-1 [scrollbar-width:thin] gap-2 overflow-x-auto p-1"
            >
              {images.map((img, i) => (
                <button
                  key={img.src}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-pressed={index === i}
                  style={{
                    transform:
                      "perspective(240px) rotateY(" +
                      Math.max(-22, Math.min(22, (index - i) * 13)) +
                      "deg) scale(" +
                      (index === i ? 1 : 0.88) +
                      ")",
                  }}
                  aria-label={"Ver captura " + (i + 1)}
                  className="h-12 w-16 shrink-0 cursor-pointer overflow-hidden rounded-md opacity-55 hover:opacity-100 aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-[#91baff]"
                >
                  {img.live ? (
                    <span className="agnt-thumb" />
                  ) : (
                    <img
                      src={img.src}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  )}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={control}
              aria-label="Captura siguiente"
              onClick={() => goTo(index + 1)}
              aria-disabled={index === images.length - 1}
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div aria-hidden="true" className="flex-counter">
            <Digits value={index + 1} />
            <span>/</span>
            <Digits value={images.length} />
          </div>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            Captura {index + 1} de {images.length}
          </p>
        </>
      )}
    </div>
  )
}

export function ProjectDetailBody({ project }: { project: Project }) {
  const narrative = project.decisions.length > 0
  return (
    <>
      <CaptureCarousel project={project} />
      <div className="mt-7 space-y-6 text-sm leading-relaxed text-white/80 sm:text-base">
        <div>
          <h3 className="mb-2 text-lg font-medium text-white">
            {narrative ? "El problema" : "Descripción"}
          </h3>
          <p>{project.problem || project.description}</p>
        </div>
        {narrative && (
          <div>
            <h3 className="mb-3 text-lg font-medium text-white">
              Decisiones y motivos
            </h3>
            {project.decisions.map(({ decision, why }) => (
              <details key={decision} className="border-t border-white/15">
                <summary className="cursor-pointer py-3 text-white marker:text-[#91baff]">
                  {decision}
                </summary>
                <p className="pb-4 pl-5">{why}</p>
              </details>
            ))}
          </div>
        )}
        {project.impact.length > 0 && (
          <div>
            <h3 className="mb-3 text-lg font-medium text-white">Resultados</h3>
            <dl className="grid gap-5 sm:grid-cols-2">
              {project.impact.map(({ value, label }) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-sm">{label}</dt>
                  <dd className="text-xl font-medium tracking-tight text-[#a8c9ff] sm:text-2xl">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        {project.stack.length > 0 && (
          <p className="border-t border-white/10 pt-5 text-sm">
            <strong className="mr-3 font-medium text-white">Tecnologías</strong>
            {project.stack.join(" · ")}
          </p>
        )}
        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 text-[#adccff] hover:underline"
          >
            Visitar sitio <ArrowUpRight size={17} aria-hidden />
          </a>
        )}
      </div>
    </>
  )
}
