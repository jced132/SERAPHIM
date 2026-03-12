import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
// import { useControls, folder } from 'leva'

const TEXTS   = [
  'Isaiah saw one. His first words were "woe to me, I am ruined."',
  'They are described as beautiful. No survivor has confirmed this.',
  'The cracks in the marble are not from age.',
  'It does not sleep. The concept does not apply.',
  'Wherever the dried blood came from — it is not its own.',
  'In every account, the human fell to the ground.',
  'The moss grows toward it, not away.',
  'It was sent here. It has not been recalled.',
  'Scripture lists what it looks like. It does not explain why.',
]
const TRIGGER = 20
const CAM_TARGET   = new THREE.Vector3(0, 1.7, 3)
const CAM_ROTATION = new THREE.Euler(0, 0, 0) // x, y, z in radians
// text position on screen — change these to move the text
const TEXT_X = '50%'   // left
const TEXT_Y = '25%' // top

export default function ScrollTrigger({ scrollPct }) {
    const { camera, get } = useThree()
    const originPos = useRef(null)
    const wasActive = useRef(false)
    const overlayRef = useRef(null)
    const pRef      = useRef(null)

    // const { x, y, z } = useControls('Cam Target', {
    //     x: { value: 0,  min: -20, max: 20, step: 0.1 },
    //     y: { value: 2,  min: -5,  max: 20, step: 0.1 },
    //     z: { value: 10, min: -20, max: 20, step: 0.1 },
    // })

    const [active,    setActive]    = useState(false)
    const [textIndex, setTextIndex] = useState(0)
    const [fadeIn,    setFadeIn]    = useState(false)

    const originRot = useRef(null)

    // store original camera position + rotation once on mount
    useEffect(() => {
        originPos.current = camera.position.clone()
        originRot.current = camera.rotation.clone()
    }, [])

    // create DOM overlay once, remove on unmount
    useEffect(() => {
        const style = document.createElement('style')
        style.textContent = STYLES
        document.head.appendChild(style)

        const overlay = document.createElement('div')
        overlay.className = 'st-overlay'
        const p = document.createElement('p')
        p.className = 'st-text'
        overlay.appendChild(p)
        document.body.appendChild(overlay)

        overlayRef.current = overlay
        pRef.current = p

        return () => {
            document.head.removeChild(style)
            document.body.removeChild(overlay)
        }
    }, [])

    // sync active → overlay opacity
    useEffect(() => {
        if (!overlayRef.current) return
        overlayRef.current.style.opacity = active ? '1' : '0'
    }, [active])

    // sync text + fade
    useEffect(() => {
        if (!pRef.current) return
        pRef.current.textContent = TEXTS[textIndex]
        pRef.current.setAttribute('data-text', TEXTS[textIndex])
        pRef.current.className = `st-text ${fadeIn ? 'st-visible' : ''}`
    }, [textIndex, fadeIn])

    // cycle text every 2 s while active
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
        const inZone   = scrollPct.current >= TRIGGER && scrollPct.current < 40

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
            if (originPos.current) {
                camera.position.lerp(originPos.current, 0.01)
            }
            if (originRot.current) {
                camera.rotation.x += (originRot.current.x - camera.rotation.x) * 0.01
                camera.rotation.y += (originRot.current.y - camera.rotation.y) * 0.01
                camera.rotation.z += (originRot.current.z - camera.rotation.z) * 0.01
            }
        }
    })

    return null
}

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@300;400&family=IM+Fell+English:ital@1&family=Spectral:wght@300;400&display=swap');

  .st-overlay {
    position: fixed;
    left: ${TEXT_X};
    top: ${TEXT_Y};
    transform: translate(-50%, -50%);
    pointer-events: none;
    z-index: 9999;
    opacity: 0;
    transition: opacity 0.6s ease;
  }

  .st-text {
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

  .st-text.st-visible {
    opacity: 1;
    transform: translateY(0);
  }
`
