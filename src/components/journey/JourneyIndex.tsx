import {
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from "react"
import { ListTree, XIcon } from "lucide-react"
import { journeyChapters } from "./chapters"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { experienceStore } from "@/experience/store"
import "./journeyIndex.css"

const colors: Record<string, string> = {
  vibo: "#63acff",
  pirp: "#ec8392",
  naturalis: "#98cfba",
  "banner-2": "#ff955a",
  agnt: "#49dcb6",
  about: "#d8b48a",
}

// React Bits · Line Sidebar. El navegador interpola la proximidad, sin un bucle de RAF.
function followPointer(e: PointerEvent<HTMLOListElement>) {
  if (e.pointerType !== "mouse") return
  const rows = Array.from(e.currentTarget.children) as HTMLElement[]
  const y = e.clientY - e.currentTarget.getBoundingClientRect().top
  const effects = rows.map((row) => {
    const distance = Math.abs(y - row.offsetTop - row.offsetHeight / 2)
    const p = Math.max(0, 1 - distance / 110)
    return p * p * (3 - 2 * p)
  })
  rows.forEach((row, i) =>
    row.style.setProperty("--effect", String(effects[i]))
  )
}

export function JourneyIndex() {
  const [open, setOpen] = useState(false)
  const destination = useRef<string | null>(null)
  const active = useSyncExternalStore(
    experienceStore.subscribe,
    () => experienceStore.getSnapshot().chapterId,
    () => null
  )
  const index = Math.max(
    0,
    journeyChapters.findIndex((ch) => ch.id === active)
  )

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="flex size-11 cursor-pointer items-center justify-center hover:text-primary-soft"
          aria-label="Abrir índice del recorrido"
        >
          <ListTree size={18} aria-hidden />
        </button>
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="gap-0 overflow-y-auto border-white/10 bg-[#0c0e14] text-white data-[side=right]:w-[min(100vw,26rem)] motion-reduce:animate-none"
        onCloseAutoFocus={(e) => {
          const id = destination.current
          destination.current = null
          if (!id) return
          const target = document.getElementById(id)
          if (!target) return
          e.preventDefault()
          // Salto directo para no cargar las escenas intermedias.
          const top = target.getBoundingClientRect().top + scrollY
          window.scrollTo({
            top:
              id === "hero"
                ? 0
                : top - (target.classList.contains("scene-chapter") ? 0 : 76),
            behavior: "instant",
          })
          window.dispatchEvent(new Event("experience:seek"))
          history.replaceState(history.state, "", "#" + id)
          target.tabIndex = -1
          target.focus({ preventScroll: true })
        }}
      >
        <div className="flex items-center justify-between px-6 pt-6">
          <SheetTitle className="text-xl text-white">Recorrido</SheetTitle>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Cerrar índice"
            className="grid size-11 cursor-pointer place-items-center rounded-full border border-white/20 hover:bg-white/10"
          >
            <XIcon size={18} />
          </button>
        </div>
        <SheetDescription className="px-6 text-sm text-white/65">
          Capítulo {index + 1} de {journeyChapters.length}
        </SheetDescription>
        <nav aria-label="Capítulos del recorrido" className="my-auto py-7">
          <ol
            className="journey-lines"
            onPointerMove={followPointer}
            onPointerLeave={(e) => {
              for (const row of e.currentTarget.children)
                (row as HTMLElement).style.removeProperty("--effect")
            }}
          >
            {journeyChapters.map(({ id, indexLabel }, i) => (
              <li key={id} style={{ color: colors[id] ?? "#91baff" }}>
                <a
                  href={"#" + id}
                  aria-current={index === i ? "location" : undefined}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                    e.preventDefault()
                    destination.current = id
                    setOpen(false)
                  }}
                >
                  <span aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                  {indexLabel}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </SheetContent>
    </Sheet>
  )
}
