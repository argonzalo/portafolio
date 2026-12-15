"use client"

// Glass Surface de React Bits (MIT + Commons Clause, © David Haz).
// Port de la variante SVG: mapa de desplazamiento generado con gradientes,
// tres feDisplacementMap con desfase por canal (aberración cromática) y
// mezcla en pantalla. Se omiten los renderizadores WebGL y espejo del
// original: ADR-002 reserva un único canvas WebGL para la experiencia.
// Donde el navegador no acepta `backdrop-filter: url()` (Safari, Firefox)
// queda el modo esmerilado del original.
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react"

import "./GlassSurface.css"

type Channel = "R" | "G" | "B" | "A"

export interface GlassSurfaceProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  children?: ReactNode
  /** Sin valor, el ancho lo decide el CSS (la barra lo anima con GSAP). */
  width?: number | string
  height?: number | string
  borderRadius?: number
  borderWidth?: number
  brightness?: number
  opacity?: number
  blur?: number
  displace?: number
  backgroundOpacity?: number
  saturation?: number
  distortionScale?: number
  redOffset?: number
  greenOffset?: number
  blueOffset?: number
  xChannel?: Channel
  yChannel?: Channel
  mixBlendMode?: CSSProperties["mixBlendMode"]
  refraction?: boolean
}

let svgBackdrop: boolean | undefined

function supportsSvgBackdrop() {
  if (svgBackdrop !== undefined) return svgBackdrop
  svgBackdrop = probeSvgBackdrop()
  return svgBackdrop
}

function probeSvgBackdrop() {
  const agent = navigator.userAgent
  const webkit =
    /AppleWebKit/.test(agent) && !/Chrome|Chromium|Edg\//.test(agent)
  if (webkit || /Firefox\//.test(agent)) return false
  const probe = document.createElement("div")
  probe.style.backdropFilter = "url(#glass)"
  return probe.style.backdropFilter !== ""
}

const noop = () => () => {}

const toSize = (value?: number | string) =>
  typeof value === "number" ? `${value}px` : value

export default function GlassSurface({
  children,
  width,
  height,
  borderRadius = 20,
  borderWidth = 0.07,
  brightness = 50,
  opacity = 0.93,
  blur = 11,
  displace = 0,
  backgroundOpacity = 0,
  saturation = 1,
  distortionScale = -180,
  redOffset = 0,
  greenOffset = 10,
  blueOffset = 20,
  xChannel = "R",
  yChannel = "G",
  mixBlendMode = "difference",
  refraction = true,
  className = "",
  style,
  ...rest
}: GlassSurfaceProps) {
  const uniqueId = useId().replace(/:/g, "-")
  const filterId = `glass-filter-${uniqueId}`
  const redGradId = `red-grad-${uniqueId}`
  const blueGradId = `blue-grad-${uniqueId}`
  const softId = `soft-${uniqueId}`

  // El SSR y la hidratación usan el modo esmerilado; el motor solo se
  // detecta en el cliente.
  const engineSvg = useSyncExternalStore(noop, supportsSvgBackdrop, () => false)
  const svg = refraction && engineSvg
  const [boxSize, setBoxSize] = useState("")

  const containerRef = useRef<HTMLDivElement>(null)
  const feImageRef = useRef<SVGFEImageElement>(null)
  const redChannelRef = useRef<SVGFEDisplacementMapElement>(null)
  const greenChannelRef = useRef<SVGFEDisplacementMapElement>(null)
  const blueChannelRef = useRef<SVGFEDisplacementMapElement>(null)
  const gaussianBlurRef = useRef<SVGFEGaussianBlurElement>(null)

  useEffect(() => {
    const element = containerRef.current
    if (!element) return undefined
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() =>
        setBoxSize(`${element.offsetWidth}x${element.offsetHeight}`)
      )
    })
    observer.observe(element)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!svg) return
    const rect = containerRef.current?.getBoundingClientRect()
    const w = rect?.width || 400
    const h = rect?.height || 200
    const edge = Math.min(w, h) * (borderWidth * 0.5)
    const map = `
      <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${redGradId}" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="red"/>
          </linearGradient>
          <linearGradient id="${blueGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="blue"/>
          </linearGradient>
          <filter id="${softId}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">
            <feGaussianBlur stdDeviation="${blur}" />
          </filter>
        </defs>
        <rect x="0" y="0" width="${w}" height="${h}" fill="black"></rect>
        <rect x="0" y="0" width="${w}" height="${h}" rx="${borderRadius}" fill="url(#${redGradId})" />
        <rect x="0" y="0" width="${w}" height="${h}" rx="${borderRadius}" fill="url(#${blueGradId})" style="mix-blend-mode: ${mixBlendMode}" />
        <rect x="${edge}" y="${edge}" width="${w - edge * 2}" height="${h - edge * 2}" rx="${borderRadius}" fill="hsl(0 0% ${brightness}% / ${opacity})" filter="url(#${softId})" />
      </svg>`
    feImageRef.current?.setAttribute(
      "href",
      `data:image/svg+xml,${encodeURIComponent(map)}`
    )
  }, [
    svg,
    boxSize,
    borderRadius,
    borderWidth,
    brightness,
    opacity,
    blur,
    mixBlendMode,
    redGradId,
    blueGradId,
    softId,
  ])

  useEffect(() => {
    const channels = [
      { ref: redChannelRef, offset: redOffset },
      { ref: greenChannelRef, offset: greenOffset },
      { ref: blueChannelRef, offset: blueOffset },
    ]
    for (const { ref, offset } of channels) {
      ref.current?.setAttribute("scale", String(distortionScale + offset))
      ref.current?.setAttribute("xChannelSelector", xChannel)
      ref.current?.setAttribute("yChannelSelector", yChannel)
    }
    gaussianBlurRef.current?.setAttribute("stdDeviation", String(displace))
  }, [
    distortionScale,
    redOffset,
    greenOffset,
    blueOffset,
    xChannel,
    yChannel,
    displace,
  ])

  const containerStyle = {
    ...style,
    ...(width !== undefined && { width: toSize(width) }),
    ...(height !== undefined && { height: toSize(height) }),
    borderRadius: `${borderRadius}px`,
    "--glass-frost": backgroundOpacity,
    "--glass-saturation": saturation,
    "--filter-id": `url(#${filterId})`,
  } as CSSProperties

  return (
    <div
      {...rest}
      ref={containerRef}
      className={`glass-surface glass-surface--${svg ? "svg" : "fallback"} ${className}`}
      style={containerStyle}
    >
      <svg
        className="glass-surface__filter"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <filter
            id={filterId}
            colorInterpolationFilters="sRGB"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
          >
            <feImage
              ref={feImageRef}
              x="0"
              y="0"
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="map"
            />
            <feDisplacementMap
              ref={redChannelRef}
              in="SourceGraphic"
              in2="map"
              result="dispRed"
            />
            <feColorMatrix
              in="dispRed"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="red"
            />
            <feDisplacementMap
              ref={greenChannelRef}
              in="SourceGraphic"
              in2="map"
              result="dispGreen"
            />
            <feColorMatrix
              in="dispGreen"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="green"
            />
            <feDisplacementMap
              ref={blueChannelRef}
              in="SourceGraphic"
              in2="map"
              result="dispBlue"
            />
            <feColorMatrix
              in="dispBlue"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="blue"
            />
            <feBlend in="red" in2="green" mode="screen" result="rg" />
            <feBlend in="rg" in2="blue" mode="screen" result="output" />
            <feGaussianBlur
              ref={gaussianBlurRef}
              in="output"
              stdDeviation="0.7"
            />
          </filter>
        </defs>
      </svg>

      {!svg && <span className="glass-surface__sheen" aria-hidden="true" />}
      {!svg && <span className="glass-surface__rim" aria-hidden="true" />}

      <div className="glass-surface__content">{children}</div>
    </div>
  )
}
