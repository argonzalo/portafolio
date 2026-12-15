import { useEffect, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { GLSL3, Vector2, Vector3, Vector4, type RawShaderMaterial } from "three"
import { fragmentShader, buildTints } from "./laser"

// El shader recibe la caja real del panel de contacto en píxeles CSS.
// La salida de Laser Flow ya está en sRGB y usa alfa premultiplicado.
export default function LaserFlow() {
  const panel = useRef<HTMLElement | null>(null)
  const material = useRef<RawShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      uResolution: { value: new Vector2() },
      uDpr: { value: 1 },
      uScale: { value: 1 },
      uTime: { value: 0 },
      uBeamX: { value: 0 },
      uSurface: { value: new Vector4() },
      uRadius: { value: 30 },
      uIntro: { value: new Vector3(2000, 1, 0) },
      uPour: { value: new Vector4(1000, 1000, 1, 1) },
      uRun: { value: new Vector2(100000, 0) },
      uLens: { value: new Vector4() },
      uReveal: { value: null },
      uRevealMap: { value: new Vector4(0, 0, 1, 1) },
      uRevealInfo: { value: new Vector2(120, 0) },
      uAtmosphere: { value: 1 },
      uAmount: { value: new Vector4(0.76, 0.038, 1.5, 1.4) },
      uShape: { value: new Vector4(0.9, 1.45, 1.65, 1) },
      uExtra: { value: new Vector4(1.5, 1, 56.27, 21.09) },
      uTheme: { value: 0 },
      uTint: { value: buildTints([0.24, 0.36, 1]) },
    }),
    []
  )
  useEffect(() => {
    panel.current = document.querySelector("[data-laser]")
    const lens = uniforms.uLens.value
    const point = (e: PointerEvent) => {
      lens.set(e.clientX, e.clientY, 120, 1)
    }
    const clear = () => {
      lens.w = 0
    }
    window.addEventListener("pointermove", point)
    document.documentElement.addEventListener("pointerleave", clear)
    return () => {
      window.removeEventListener("pointermove", point)
      document.documentElement.removeEventListener("pointerleave", clear)
    }
  }, [uniforms])
  useFrame(({ size, gl }, dt) => {
    const bounds = panel.current?.getBoundingClientRect()
    if (!bounds || !material.current) return
    const { width, height } = size
    const u = material.current.uniforms
    u.uResolution.value.set(width, height)
    u.uDpr.value = gl.getPixelRatio()
    u.uScale.value = Math.min(width / 510, height / 635)
    u.uTime.value += Math.min(0.05, dt) * 1.25
    u.uSurface.value.set(bounds.left, bounds.top, bounds.right, bounds.bottom)
    u.uBeamX.value = bounds.left + bounds.width * 0.5
    u.uAmount.value.x =
      0.82 * Math.min(1, Math.max(0, (height - bounds.top) / (height * 0.4)))
  })
  return (
    <mesh frustumCulled={false} renderOrder={100}>
      <planeGeometry args={[2, 2]} />
      <rawShaderMaterial
        ref={material}
        transparent
        premultipliedAlpha
        depthTest={false}
        depthWrite={false}
        glslVersion={GLSL3}
        uniforms={uniforms}
        vertexShader="in vec3 position; void main(){gl_Position=vec4(position.xy,0.,1.);}"
        fragmentShader={fragmentShader}
      />
    </mesh>
  )
}
