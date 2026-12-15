import { useEffect, useRef, useState } from "react"
import { site } from "@/lib/site"
import { ArrowUpRight, Check, Copy } from "lucide-react"

export function ContactContent({ chapter = false }: { chapter?: boolean }) {
  const [status, setStatus] = useState("")
  const reset = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(reset.current), [])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(site.email)
      setStatus("Copiado")
    } catch {
      setStatus("Seleccioná el correo para copiarlo.")
    }
    window.clearTimeout(reset.current)
    reset.current = window.setTimeout(() => setStatus(""), 3000)
  }

  return (
    <div className="min-w-0 text-white">
      <h2
        className={
          chapter
            ? "journey-gradient pb-2 text-[clamp(2rem,10vw,7.5rem)] leading-[1.1] font-medium tracking-[-0.065em]"
            : "text-3xl font-medium tracking-tight"
        }
      >
        Conversemos.
      </h2>
      <p className="mt-4 max-w-[45ch] text-base leading-relaxed text-pretty text-[#c4c9d7] sm:text-lg">
        ¿Tenés una idea o un problema por resolver? Escribime y pensemos juntos
        por dónde empezar.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <a
          href={"mailto:" + site.email}
          className="inline-flex min-h-11 items-center gap-2 text-[clamp(.84rem,4.2vw,1.5rem)] tracking-tight text-[#bad4ff] hover:underline"
        >
          {site.email}
          <ArrowUpRight size={20} aria-hidden />
        </a>
        <button
          type="button"
          onClick={copyEmail}
          aria-label="Copiar correo electrónico al portapapeles"
          className="specular inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/25 px-4 text-sm hover:bg-white/10"
        >
          {status === "Copiado" ? <Check size={16} /> : <Copy size={16} />}
          {status === "Copiado" ? "Copiado" : "Copiar"}
        </button>
        <span
          role="status"
          className={status === "Copiado" ? "sr-only" : "text-sm"}
        >
          {status}
        </span>
      </div>
      {!chapter && (
        <div className="mt-5 flex gap-5 text-sm">
          <a
            href={site.linkedin}
            className="inline-flex min-h-11 items-center gap-1 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn <ArrowUpRight size={16} />
          </a>
          <a
            href={site.instagram}
            className="inline-flex min-h-11 items-center gap-1 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram <ArrowUpRight size={16} />
          </a>
        </div>
      )}
    </div>
  )
}
