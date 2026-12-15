import { useEffect, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { Vector2, Vector3, type ShaderMaterial } from "three"

// React Bits · Particles. El movimiento y la atracción del puntero se
// proyectan sobre puntos del canvas compartido, detrás del retrato.
export function Particles() {
  const material = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      view: { value: new Vector2() },
      time: { value: 0 },
      pointer: { value: new Vector3() },
      ratio: { value: 1 },
      fade: { value: 1 },
    }),
    []
  )
  const positions = useMemo(
    () =>
      Float32Array.from(
        { length: 960 },
        (_, i) => (Math.sin((i + 3) * 127.1) * 43758.5453) % 1
      ),
    []
  )
  useEffect(() => {
    const point = (e: PointerEvent) =>
      uniforms.pointer.value.set(e.clientX, innerHeight - e.clientY, 1)
    const leave = () => {
      uniforms.pointer.value.z = 0
    }
    document.addEventListener("pointermove", point)
    document.documentElement.addEventListener("pointerleave", leave)
    return () => {
      document.removeEventListener("pointermove", point)
      document.documentElement.removeEventListener("pointerleave", leave)
    }
  }, [uniforms])
  useFrame(({ size, gl }, dt) => {
    if (!material.current) return
    const u = material.current.uniforms
    u.view.value.set(size.width, size.height)
    u.time.value += dt * 0.64
    u.ratio.value = gl.getPixelRatio()
    u.fade.value = Math.max(0, 1 - (scrollY / size.height) * 1.8)
  })
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
   uniform vec2 view;
   uniform float time,ratio,fade;
   uniform vec3 pointer;
   varying float alpha;
   void main(){
    vec3 r=abs(position);
    vec2 wobble=vec2(sin(time*r.z+6.28*r.y),sin(time*r.y+6.28*r.x));
    vec2 screen=(position.xy*.5+.5)*view+wobble*22.;
    vec2 delta=screen-pointer.xy;
    float falloff=exp(-dot(delta,delta)/22500.)*pointer.z;
    screen-=delta*.44*falloff;
    alpha=(.24+.22*sin(time*3.+position.x*14.)+.44*falloff)*fade;
    gl_PointSize=(1.+r.z*2.+falloff*2.)*ratio;
    gl_Position=vec4(screen/view*2.-1.,.9,1.);
   }`}
        fragmentShader={`
   varying float alpha;
   void main(){gl_FragColor=vec4(.62,.74,1.,alpha*(1.-smoothstep(.14,.5,length(gl_PointCoord-.5))));}
   `}
      />
    </points>
  )
}
