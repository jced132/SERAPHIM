import { useRef, forwardRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const CONFIG = {
  position:     [0, 8, 0],
  coneHeight:   10,
  coneRadius:   2,
  color:        '#fce0ad',
  opacity:      0.01,
}

const VolumetricCone = forwardRef(function VolumetricCone(props, ref) {
  const meshRef = useRef()

  useFrame(({ clock }) => {
    meshRef.current.material.uniforms.opacity.value =
      CONFIG.opacity + Math.sin(clock.elapsedTime * 0.6) * 0.015
  })

  return (
    <group ref={ref}>
    <mesh
      ref={meshRef}
      position={[
        CONFIG.position[0],
        CONFIG.position[1] - CONFIG.coneHeight / 2,
        CONFIG.position[2],
      ]}
      rotation={[0, 0, 0]}
      renderOrder={2}
    >
      <coneGeometry args={[CONFIG.coneRadius, CONFIG.coneHeight, 64, 1, true]} />
      <shaderMaterial
  transparent
  depthWrite={false}
  side={THREE.DoubleSide}
  uniforms={{
    color:   { value: new THREE.Color(CONFIG.color) },
    opacity: { value: CONFIG.opacity },
  }}
  vertexShader={`
    varying vec3 vNormal;
    varying vec3 vViewDir;
    void main() {
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vNormal  = normalize(normalMatrix * normal);
      vViewDir = normalize(-mvPosition.xyz);
      gl_Position = projectionMatrix * mvPosition;
    }
  `}
  fragmentShader={`
    uniform vec3 color;
    uniform float opacity;
    varying vec3 vNormal;
    varying vec3 vViewDir;
    void main() {
      // fresnel — 0 at silhouette edges, 1 facing camera
      float fresnel = abs(dot(vNormal, vViewDir));
      // pow controls how fast it falls off toward the edge
      float alpha = opacity * pow(fresnel, 1.5);
      gl_FragColor = vec4(color, alpha);
    }
  `}
/>
    </mesh>
    </group>
  )
})

export default VolumetricCone