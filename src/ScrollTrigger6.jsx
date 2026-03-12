import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const TEXTS = []
const TRIGGER      = 140
const CAM_TARGET   = new THREE.Vector3(0, 0.4, 7.14)
const CAM_ROTATION = new THREE.Euler(0, 0, 0)
const TEXT_X = '50%'
const TEXT_Y = '50%'

export default function ScrollTrigger6({ scrollPct }) {
    const { camera, get } = useThree()
    const wasActive = useRef(false)
    const overlayRef = useRef(null)
    const pRef      = useRef(null)

    const [active, setActive] = useState(false)

    useEffect(() => {
        const style = document.createElement('style')
        style.textContent = STYLES
        document.head.appendChild(style)

        const overlay = document.createElement('div')
        overlay.className = 'st6-overlay'
        const p = document.createElement('p')
        p.className = 'st6-text'
        overlay.appendChild(p)
        document.body.appendChild(overlay)

        overlayRef.current = overlay
        pRef.current = p

        return () => {
            document.head.removeChild(style)
            document.body.removeChild(overlay)
        }
    }, [])

    useEffect(() => {
        if (!overlayRef.current) return
        overlayRef.current.style.opacity = active ? '1' : '0'
    }, [active])

    useFrame(() => {
        if (!scrollPct) return
        const controls = get().controls
        const inZone   = scrollPct.current >= TRIGGER

        if (inZone) {
            if (!wasActive.current) {
                wasActive.current = true
                setActive(true)
                setTimeout(() => { scrollPct.current = 0 }, 6000)
            }
            if (controls) controls.enabled = false
            camera.position.lerp(CAM_TARGET, 0.03)
            camera.rotation.x += (CAM_ROTATION.x - camera.rotation.x) * 0.005
            camera.rotation.y += (CAM_ROTATION.y - camera.rotation.y) * 0.005
            camera.rotation.z += (CAM_ROTATION.z - camera.rotation.z) * 0.005
        } else {
            if (wasActive.current) {
                wasActive.current = false
                setActive(false)
                if (controls) controls.enabled = true
            }
        }
    })

    return null
}

const STYLES = `
  .st6-overlay {
    position: fixed;
    left: ${TEXT_X};
    top: ${TEXT_Y};
    transform: translate(-50%, -50%);
    pointer-events: none;
    z-index: 9999;
    opacity: 0;
  }

  .st6-text {
    font-family: 'Cinzel', serif;
    font-weight: 200;
    font-size: clamp(1.2rem, 4vw, 2.4rem);
    letter-spacing: .45em;
    text-transform: uppercase;
    color: #c8b89a;
    opacity: 0;
    text-align: center;
  }
`
