import { useState } from "react"
import { ArrowUpRight } from "lucide-react"
import type { Project } from "@/lib/projects"
import { openProjectDialog } from "@/lib/projectDialogStore"
import "./accordionGallery.css"

type Entry = Pick<Project, "id" | "title" | "oneLiner"> & { cover?: string }

// React Bits · Accordion Gallery. El ancho y el paralaje se interpolan con CSS.
// En táctil, seleccionar y abrir son acciones independientes.
export function AccordionGallery({ projects }: { projects: Entry[] }) {
  const [active, setActive] = useState(0)
  const selected = projects[active]
  if (!selected) return null
  const grow = Math.max(1, (0.54 * (projects.length - 1)) / 0.46)

  return (
    <div className="archive-gallery">
      <div
        className="archive-panels"
        role="group"
        aria-label="Vista previa de proyectos"
      >
        {projects.map(({ id, title, cover }, i) => {
          const current = active === i
          const drift = Math.max(-1.5, Math.min(1.5, active - i))
          return (
            <button
              key={id}
              type="button"
              aria-pressed={current}
              aria-label={title}
              style={{ flexGrow: current ? grow : 1 }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setActive(i)
              }}
              onFocus={(e) => {
                if (e.currentTarget.matches(":focus-visible")) setActive(i)
              }}
              onClick={(e) => {
                if (
                  current &&
                  (e.detail === 0 || matchMedia("(hover:hover)").matches)
                )
                  openProjectDialog(id)
                else setActive(i)
              }}
              onKeyDown={(e) => {
                const step = ["ArrowRight", "ArrowDown"].includes(e.key)
                  ? 1
                  : ["ArrowLeft", "ArrowUp"].includes(e.key)
                    ? -1
                    : 0
                if (!step) return
                e.preventDefault()
                const next = (i + step + projects.length) % projects.length
                const button =
                  e.currentTarget.parentElement?.querySelectorAll("button")[
                    next
                  ]
                button?.focus({ preventScroll: true })
                setActive(next)
              }}
            >
              {cover && (
                <img
                  src={cover}
                  alt=""
                  loading="lazy"
                  draggable={false}
                  style={{
                    // La portada de Starbene tiene el logotipo en el borde izquierdo.
                    objectPosition:
                      current && id === "starbene"
                        ? "left center"
                        : 50 + drift * 10 + "% center",
                  }}
                />
              )}
              <span>{title.split(" — ")[0]}</span>
            </button>
          )
        })}
      </div>
      <div className="archive-caption">
        <p aria-live="polite" aria-atomic="true">
          <span className="sr-only">{selected.title}. </span>
          {selected.oneLiner}
        </p>
        <button
          type="button"
          className="specular"
          aria-label={"Ver detalles de " + selected.title}
          onClick={() => openProjectDialog(selected.id)}
        >
          Ver proyecto <ArrowUpRight size={19} aria-hidden />
        </button>
      </div>
    </div>
  )
}
