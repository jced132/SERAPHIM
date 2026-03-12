import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const TEXTS = [
  'It is still there. You just cannot see it anymore.',
  'The darkness was here first.',
  'It does not need the light. It never did.',
  'Some things do not disappear. They just stop being visible.',
  'It is watching you leave.',
  'You will think about this later. In the dark.',
  'It has already forgotten you. You will not forget it.',
]
const TRIGGER    = 100
const CAM_TARGET   = new THREE.Vector3(0, 1.7, 15.5)
const CAM_ROTATION = new THREE.Euler(0, 0, 0)
const TEXT_X = '50%'
const TEXT_Y = '20%'

export default function ScrollTrigger4({ scrollPct }) {
    const { camera, get } = useThree()
    const originPos = useRef(null)
    const originRot = useRef(null)
    const wasActive = useRef(false)
    const overlayRef = useRef(null)
    const pRef      = useRef(null)

    const [active,    setActive]    = useState(false)
    const [textIndex, setTextIndex] = useState(0)
    const [fadeIn,    setFadeIn]    = useState(false)

    useEffect(() => {
        originPos.current = camera.position.clone()
        originRot.current = camera.rotation.clone()
    }, [])

    useEffect(() => {
        const style = document.createElement('style')
        style.textContent = STYLES
        document.head.appendChild(style)

        const overlay = document.createElement('div')
        overlay.className = 'st4-overlay'
        const p = document.createElement('p')
        p.className = 'st4-text'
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

    useEffect(() => {
        if (!pRef.current) return
        pRef.current.textContent = TEXTS[textIndex]
        pRef.current.setAttribute('data-text', TEXTS[textIndex])
        pRef.current.className = `st4-text ${fadeIn ? 'st4-visible' : ''}`
    }, [textIndex, fadeIn])

    useEffect(() => {
        if (!active) return
        requestAnimationFrame(() => setFadeIn(true))
        const interval = setInterval(() => {
            setFadeIn(false)
            setTimeout(() => {
                setTextIndex(i => (i + 1) % TEXTS.length)
                setFadeIn(true)
            }, 600)
        }, 6600)
        return () => clearInterval(interval)
    }, [active])

    useFrame(() => {
        if (!scrollPct) return
        const controls = get().controls
        const inZone   = scrollPct.current >= TRIGGER && scrollPct.current < 120

        if (inZone) {
            if (!wasActive.current) {
                wasActive.current = true
                setActive(true)
            }
            if (controls) controls.enabled = false
            camera.position.lerp(CAM_TARGET, 0.005)
            camera.rotation.x += (CAM_ROTATION.x - camera.rotation.x) * 0.005
            camera.rotation.y += (CAM_ROTATION.y - camera.rotation.y) * 0.005
            camera.rotation.z += (CAM_ROTATION.z - camera.rotation.z) * 0.005
        } else {
            if (wasActive.current) {
                wasActive.current = false
                setActive(false)
                setFadeIn(false)
                if (controls) controls.enabled = true
            }
        }
    })

    return null
}

const STYLES = `
  .st4-overlay {
    position: fixed;
    left: ${TEXT_X};
    top: ${TEXT_Y};
    transform: translate(-50%, -50%);
    pointer-events: none;
    z-index: 9999;
    opacity: 0;
    transition: opacity 0.6s ease;
  }

  .st4-text {
    font-family: 'Cinzel', serif;
    font-weight: 200;
    font-size: clamp(1.2rem, 4vw, 2.4rem);
    letter-spacing: .45em;
    text-transform: uppercase;
    color: #c8b89a;
    text-shadow: 0 0 60px rgba(200,170,100,.25);
    opacity: 0;
    transform: translateY(6px);
    transition: opacity .6s ease, transform .6s ease;
    text-align: center;
    white-space: pre-wrap;
  }

  .st4-text.st4-visible {
    opacity: 1;
    transform: translateY(0);
  }
`
