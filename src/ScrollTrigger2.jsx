import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const TEXTS = [
  'From above, it looks smaller. It is not.',
  'The cracks run deepest at the crown.',
  'Something has been kneeling here. The stone remembers.',
  'Every religion has one. They do not all mean the same thing.',
  'The moss reaches the top last. It always does.',
  'From this angle, the wings look like they are folding inward.',
  'It has been looked down upon before. It did not mind.',
  'Whatever broke it — started from the top.',
  'The dried blood pools where you cannot see from below.',
]
const TRIGGER = 60
const CAM_TARGET   = new THREE.Vector3(-0.5, 25, -12)
const CAM_ROTATION = new THREE.Euler(5, 9.5, 0)
const TEXT_X = '50%'
const TEXT_Y = '30%'

export default function ScrollTrigger2({ scrollPct }) {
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
        overlay.className = 'st2-overlay'
        const p = document.createElement('p')
        p.className = 'st2-text'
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
        pRef.current.className = `st2-text ${fadeIn ? 'st2-visible' : ''}`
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
        const inZone   = scrollPct.current >= TRIGGER && scrollPct.current < 80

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
            if (originPos.current && scrollPct.current < 40) {
                camera.position.lerp(originPos.current, 0.01)
                if (originRot.current) {
                    camera.rotation.x += (originRot.current.x - camera.rotation.x) * 0.01
                    camera.rotation.y += (originRot.current.y - camera.rotation.y) * 0.01
                    camera.rotation.z += (originRot.current.z - camera.rotation.z) * 0.01
                }
            }
        }
    })

    return null
}

const STYLES = `
  .st2-overlay {
    position: fixed;
    left: ${TEXT_X};
    top: ${TEXT_Y};
    transform: translate(-50%, -50%);
    pointer-events: none;
    z-index: 9999;
    opacity: 0;
    transition: opacity 0.6s ease;
  }

  .st2-text {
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

  .st2-text.st2-visible {
    opacity: 1;
    transform: translateY(0);
  }
`
