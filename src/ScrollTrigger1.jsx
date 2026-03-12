import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
const TEXTS = [
  'Six wings. Isaiah counted them. He did not look long.',
  'Two to cover its face — even the holy cannot look at what it sees.',
  'Two to cover its feet — some translations say something else entirely.',
  'The stain between the wings has no natural explanation.',
  'It stands with its back to you. This is a mercy.',
  'The marble is cracking from the inside.',
  'In Ezekiel, they wept fire. The tears left marks.',
  'Something lives in the space between the feathers.',
  'You are looking at its back because it chose to let you.',
]
const TRIGGER = 40
const CAM_TARGET   = new THREE.Vector3(2, 1, -26)
const CAM_ROTATION = new THREE.Euler(0, 9.5, 0) // x, y, z in radians
const TEXT_X = '40%'
const TEXT_Y = '60%'

export default function ScrollTrigger1({ scrollPct }) {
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
        overlay.className = 'st1-overlay'
        const p = document.createElement('p')
        p.className = 'st1-text'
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
        pRef.current.className = `st1-text ${fadeIn ? 'st1-visible' : ''}`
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
        const inZone   = scrollPct.current >= TRIGGER && scrollPct.current < 60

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
            // only restore if fully below ST's zone — don't fight ScrollTrigger
            if (originPos.current && scrollPct.current < 20) {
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
  .st1-overlay {
    position: fixed;
    left: ${TEXT_X};
    top: ${TEXT_Y};
    transform: translate(-50%, -50%);
    pointer-events: none;
    z-index: 9999;
    opacity: 0;
    transition: opacity 0.6s ease;
  }

  .st1-text {
    font-family: 'Cinzel', serif;
    font-weight: 200;
    font-size: clamp(1.2rem, 4vw, 2.4rem);
    letter-spacing: .35em;
    text-transform: uppercase;
    color: #c8b89a;
    text-shadow: 0 0 60px rgba(200,170,100,.25);
    opacity: 0;
    transform: translateY(6px);
    transition: opacity .6s ease, transform .6s ease;
    text-align: center;
    white-space: pre-wrap;
  }

  .st1-text.st1-visible {
    opacity: 1;
    transform: translateY(0);
  }
`
