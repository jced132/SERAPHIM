import { useFrame } from "@react-three/fiber"
import { useRef } from "react"



export default function Eye({ scrollPct }) {
    const eyeref  = useRef()
    const meshL   = useRef()
    const meshR   = useRef()

    useFrame(({ clock }) => {
        if (!eyeref.current) return
        const pct = scrollPct.current
        eyeref.current.visible = pct >= 80 && pct < 100
        const s = 0.08
         + Math.sin(clock.elapsedTime * 0.5) * 0.05
        meshL.current.scale.setScalar(s)
        meshR.current.scale.setScalar(s)
    })

  return <>
  <group ref={eyeref} visible={false}>
    <mesh ref={meshL} position={[0.06, 1.35, 0.26]} scale={0.2}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="gold" emissive="white" emissiveIntensity={5} />
    </mesh>
    <mesh ref={meshR} position={[-0.06, 1.35, 0.26]} scale={0.2}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="gold" emissive="white" emissiveIntensity={5} />
    </mesh>
  </group>
</>
}