import { useEffect, useRef, useState, type RefObject } from "react"
import { createPortal } from "react-dom"
import {
  Activity,
  ArrowRight,
  BellRing,
  Check,
  Radio,
  ScanLine,
  Waves,
} from "lucide-react"
import type { SceneProps } from "@/experience/types"
import type { Presentation } from "@/experience/presentation"
import { beatCopyOpacity } from "@/experience/choreography"
import { emitInteract } from "@/guide/signals"
import SpotlightCard from "@/components/bits/SpotlightCard.jsx"
import data from "./dataset.json"
import "./pirp.css"

const steps = ["Pulso", "Noticias", "Temas", "Alerta", "Acción"]
const titles = [
  "Escuchar antes de decidir.",
  "Muchas voces. Una conversación.",
  "Cada señal encuentra su lugar.",
  "Detectar el cambio a tiempo.",
  "Del análisis a la acción.",
]
const descriptions = [
  "Pirp conecta noticias y mide cómo cambia el tono de la conversación pública.",
  "Elegí una noticia para ver qué tema y tono detecta Pirp.",
  "Cambiá de fuente y seguí el recorrido de cada noticia.",
  "Ajustá la caída necesaria para activar una alerta.",
  "Una propuesta para revisar antes de actuar.",
]
const sentiment: Record<string, string> = {
  positive: "Positivo",
  negative: "Negativo",
  neutral: "Neutral",
}
const tones: Record<string, string> = {
  positive: "↗",
  negative: "↘",
  neutral: "→",
}
const { headlines, topics } = data
const actionLabels = [
  "Aclarar el mensaje",
  "Ordenar la agenda",
  "Reducir la exposición",
]
const drop = Math.abs(parseFloat(data.sceneBeats.beat4_alert.change))
const times = [0.1, 0.3, 0.5, 0.7, 0.87]

function seek(i: number) {
  const scene = document.getElementById("pirp")
  if (!scene) return
  window.scrollTo({
    top:
      scene.getBoundingClientRect().top +
      scrollY -
      innerHeight / 2 +
      scene.offsetHeight * times[i],
    behavior: "instant",
  })
  window.dispatchEvent(new Event("experience:seek"))
}

function Pulse() {
  return (
    <svg
      className="pirp-pulse"
      viewBox="0 0 1200 360"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="signal">
          <stop stopColor="#7A1F2B" stopOpacity="0" />
          <stop offset=".26" stopColor="#A8434F" />
          <stop offset=".52" stopColor="#EFE9DD" />
          <stop offset=".66" stopColor="#B98F6A" />
          <stop offset=".84" stopColor="#A8434F" />
          <stop offset="1" stopColor="#7A1F2B" stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: 28 }, (_, i) => {
        const a = i / 27
        return (
          <path
            key={i}
            stroke="url(#signal)"
            opacity={0.28 + Math.pow(a, 4) * 0.6}
            fill="none"
            d={`M0 180 C220 180 250 ${355 - 254 * a} 380 180 S495 ${5 + a * 219} 590 180 S690 ${399 - 310 * a} 805 180 S987 ${75 + a * 175} 1200 180`}
          />
        )
      })}
    </svg>
  )
}

export function PirpOverlay({
  progress,
  active,
  presentation,
}: Pick<SceneProps, "progress" | "active"> & {
  presentation: RefObject<Presentation> | null
}) {
  const root = useRef<HTMLDivElement>(null)
  const block = useRef<HTMLDivElement>(null)
  const [beat, setBeat] = useState(0)
  const [index, setIndex] = useState(0)
  const rail = useRef<HTMLDivElement>(null)
  const [threshold, setThreshold] = useState(30)
  const [review, setReview] = useState(false)
  const item = headlines[index]
  const category = topics.findIndex((t) => t.id === item.topic)
  const alert = threshold <= drop
  const showPlan = alert || review
  useEffect(() => {
    const track = rail.current
    if (!track || track.scrollWidth <= track.clientWidth) return
    const cards = Array.from(track.children) as HTMLElement[]
    const current = cards.find((el) => el.querySelector("[aria-pressed=true]"))
    if (current) track.scrollLeft = current.offsetLeft - 5
    let timer = 0
    const sync = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        const closest = cards.reduce((best, card) =>
          Math.abs(card.offsetLeft - track.scrollLeft) <
          Math.abs(best.offsetLeft - track.scrollLeft)
            ? card
            : best
        )
        setIndex(cards.indexOf(closest))
      }, 90)
    }
    track.addEventListener("scroll", sync)
    return () => {
      track.removeEventListener("scroll", sync)
      clearTimeout(timer)
    }
  }, [beat, active])
  useEffect(() => {
    if (!active) return
    let frame = 0,
      last = -1
    const update = () => {
      const p = progress.current
      const alpha = presentation?.current.opacity ?? 1
      const next = Math.max(0, Math.min(4, Math.floor(p * 5)))
      if (next !== last) {
        last = next
        setBeat(next)
      }
      if (root.current) {
        root.current.style.opacity = String(alpha)
        root.current.inert = alpha < 0.85
      }
      if (block.current) {
        const fade = beatCopyOpacity(p, 5, 0.022)
        block.current.style.opacity = String(fade)
        block.current.inert = fade < 0.7
      }
      frame = requestAnimationFrame(update)
    }
    update()
    return () => cancelAnimationFrame(frame)
  }, [active, progress, presentation])
  const choose = (i: number) => {
    setIndex(i)
    const track = rail.current
    if (track && track.scrollWidth > track.clientWidth)
      track.scrollLeft = (track.children[i] as HTMLElement).offsetLeft - 5
    emitInteract("pirp:card:" + i)
  }
  if (!active) return null
  return createPortal(
    <div
      ref={root}
      className="pirp-overlay"
      data-step={beat}
      data-static={!presentation}
    >
      <div className="pirp-frame" ref={block}>
        <header className="pirp-heading">
          <span className="pirp-caption">
            <Radio size={15} /> Pirp &nbsp; / &nbsp; Simulación con datos
            ficticios
          </span>
          <h2>
            {beat === 4 && !showPlan ? "Sin alerta por ahora." : titles[beat]}
          </h2>
          <p>
            {beat === 4 && !showPlan
              ? "El umbral que elegiste mantiene el monitoreo activo."
              : descriptions[beat]}
          </p>
        </header>
        {beat === 0 && (
          <>
            <Pulse />
            <div className="pirp-start">
              <button className="specular" onClick={() => seek(1)}>
                <Waves size={18} />
                Explorar las seis noticias <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
        {beat === 1 && (
          <section
            className="pirp-feed"
            aria-label="Noticias ficticias para clasificar"
          >
            <div className="pirp-news-buttons" ref={rail}>
              {headlines.map((news, i) => (
                <SpotlightCard
                  key={news.source}
                  spotlightColor="#E78A95"
                  intensity={0.32}
                  borderGlow={1}
                  spotlightSize={180}
                  grain={0.12}
                  style={undefined}
                >
                  <button
                    type="button"
                    aria-pressed={index === i}
                    onClick={() => choose(i)}
                  >
                    <span>
                      {news.source}{" "}
                      {index === i ? (
                        <Check size={15} />
                      ) : (
                        <ScanLine size={14} />
                      )}
                    </span>
                    <strong>{news.headline}</strong>
                    <small>{news.time}</small>
                  </button>
                </SpotlightCard>
              ))}
            </div>
            <div className="pirp-readout" role="status">
              <div key={item.source}>
                <span className="pirp-caption">
                  <Activity size={16} /> {item.source}
                </span>
                <h3>{topics[category].label}</h3>
                <strong data-tone={item.sentiment}>
                  {tones[item.sentiment]} {sentiment[item.sentiment]}
                </strong>
                <p>{item.snippet}</p>
              </div>
              <button onClick={() => seek(2)}>
                Ver conexiones <ArrowRight size={16} />
              </button>
            </div>
          </section>
        )}
        {beat === 2 && (
          <section className="pirp-map" aria-label="Clasificación por temas">
            <div className="pirp-network">
              <div className="pirp-sources">
                {headlines.map((news, i) => (
                  <button
                    key={news.source}
                    aria-pressed={index === i}
                    onClick={() => choose(i)}
                  >
                    {news.source}
                  </button>
                ))}
              </div>
              <svg
                viewBox="0 0 400 300"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {headlines.map((news, i) => {
                  const y =
                    topics.findIndex((t) => t.id === news.topic) * 75 + 37.5
                  const d =
                    "M0 " +
                    (25 + i * 50) +
                    " C100 " +
                    (25 + i * 50) +
                    " 115 150 200 150 S300 " +
                    y +
                    " 400 " +
                    y
                  return (
                    <g key={news.source}>
                      <path d={d} />
                      {i === index && (
                        <>
                          <path className="lit" d={d} />
                          <path className="flow" d={d} />
                        </>
                      )}
                    </g>
                  )
                })}
              </svg>
              <span className="pirp-node">
                <Activity aria-hidden="true" />
              </span>
              <div className="pirp-groups">
                {topics.map((topic, i) => (
                  <button
                    key={topic.id}
                    aria-pressed={category === i}
                    onClick={() =>
                      choose(headlines.findIndex((h) => h.topic === topic.id))
                    }
                  >
                    {topic.label}
                    <small>
                      {headlines.filter((h) => h.topic === topic.id).length}
                    </small>
                  </button>
                ))}
              </div>
            </div>
            <div role="status" className="pirp-selected">
              <span data-tone={item.sentiment}>
                {tones[item.sentiment]} {sentiment[item.sentiment]}
              </span>{" "}
              {item.headline}
            </div>
          </section>
        )}
        {beat === 3 && (
          <section
            className="pirp-dashboard"
            aria-label="Termómetro de reputación ficticio"
          >
            <span className="pirp-caption">
              Variación de sentimiento · 60 minutos
            </span>
            <strong className="pirp-score">−{drop}%</strong>
            <svg
              viewBox="0 0 400 110"
              preserveAspectRatio="none"
              role="img"
              aria-label="Tendencia descendente, comparada con el umbral elegido"
            >
              <defs>
                <linearGradient id="area" x2="0" y2="1">
                  <stop stopColor="#a8434f" stopOpacity=".7" />
                  <stop offset="1" stopColor="#7a1f2b" stopOpacity=".02" />
                </linearGradient>
              </defs>
              <path
                d="M0 10H400M0 55H400M0 100H400"
                stroke="#EFE9DD"
                opacity=".12"
              />
              <path
                d="M0 10 35 5 65 20 100 8 130 17 160 9 190 25 220 20 245 40 270 30 300 68 325 54 355 62 397 73V110H0Z"
                fill="url(#area)"
              />
              <path
                className="pirp-trace"
                d="M0 10 35 5 65 20 100 8 130 17 160 9 190 25 220 20 245 40 270 30 300 68 325 54 355 62 397 73"
                fill="none"
                stroke="#eb9e9e"
                strokeWidth="2"
                pathLength="1"
              />
              <circle cx="397" cy="73" r="3" fill="#EFE9DD" />
              <path
                d={"M0 " + (10 + threshold * 1.5) + "H400"}
                stroke="#e9c496"
                strokeDasharray="5 5"
              />
            </svg>
            <label>
              Alertar si cae un {threshold}% o más
              <input
                type="range"
                min={10}
                max={60}
                step={1}
                value={threshold}
                aria-valuetext={threshold + " por ciento"}
                onChange={(e) => {
                  setThreshold(+e.target.value)
                  setReview(false)
                }}
              />
            </label>
            <button
              className="pirp-outcome"
              data-alert={alert}
              onClick={() => seek(4)}
            >
              <BellRing size={17} />
              <span aria-live="polite">
                {alert
                  ? "Alerta activada · Ver propuesta"
                  : "Sin alerta · Ver seguimiento"}
              </span>
              <ArrowRight size={16} />
            </button>
          </section>
        )}
        {beat === 4 && (
          <section
            className="pirp-strategy"
            aria-label="Propuesta estratégica ficticia"
          >
            <span className="pirp-caption">
              {alert ? "Alerta activada" : "Seguimiento"} · Caída del {drop}% ·
              Umbral del {threshold}%
            </span>
            {showPlan ? (
              <ol>
                {data.sceneBeats.beat5_strategy.actions.map((text, i) => (
                  <li key={text}>
                    <span>0{i + 1}</span>
                    <div>
                      <strong>{actionLabels[i]}</strong>
                      <p>{text.slice(3)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p>
                La caída del {drop}% no alcanzó el umbral del {threshold}%.
                Podés consultar la propuesta de ejemplo de forma manual.
              </p>
            )}
            <div className="pirp-options">
              <button onClick={() => seek(3)}>Ajustar umbral</button>
              {!alert && (
                <button onClick={() => setReview(!review)}>
                  {review ? "Ocultar propuesta" : "Ver propuesta"}
                </button>
              )}
            </div>
          </section>
        )}
      </div>
      <nav className="pirp-steps" aria-label="Etapas de Pirp">
        {steps.map((step, i) => (
          <button
            key={step}
            aria-current={beat === i ? "step" : undefined}
            onClick={() => seek(i)}
          >
            {step}
          </button>
        ))}
      </nav>
    </div>,
    document.body
  )
}
