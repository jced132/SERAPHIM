import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useScrollContext } from './ScrollContext'

const SCENES = [
    // Scene 0 — was ScrollTrigger.jsx — zones 20-40%
    {
        trigger: 20,
        end: 40,
        camPos: new THREE.Vector3(0, 1.7, 3),
        camRot: new THREE.Euler(0, 0, 0),
        texts: [
            'Isaiah saw one. His first words were "woe to me, I am ruined."',
            'They are described as beautiful. No survivor has confirmed this.',
            'The cracks in the marble are not from age.',
            'It does not sleep. The concept does not apply.',
            'Wherever the dried blood came from — it is not its own.',
            'In every account, the human fell to the ground.',
            'The moss grows toward it, not away.',
            'It was sent here. It has not been recalled.',
            'Scripture lists what it looks like. It does not explain why.',
        ],
        textX: '50%',
        textY: '25%',
        cls: 'st',
        restoreOrigin: true,
        restoreOriginBelowPct: null, // always restore when not in zone
    },
    // Scene 1 — was ScrollTrigger1.jsx — zones 40-60%
    {
        trigger: 40,
        end: 60,
        camPos: new THREE.Vector3(2, 1, -26),
        camRot: new THREE.Euler(0, 9.5, 0),
        texts: [
            'Six wings. Isaiah counted them. He did not look long.',
            'Two to cover its face — even the holy cannot look at what it sees.',
            'Two to cover its feet — some translations say something else entirely.',
            'The stain between the wings has no natural explanation.',
            'It stands with its back to you. This is a mercy.',
            'The marble is cracking from the inside.',
            'In Ezekiel, they wept fire. The tears left marks.',
            'Something lives in the space between the feathers.',
            'You are looking at its back because it chose to let you.',
        ],
        textX: '40%',
        textY: '60%',
        cls: 'st1',
        letterSpacing: '.35em',
        restoreOrigin: true,
        restoreOriginBelowPct: 20,
    },
    // Scene 2 — was ScrollTrigger2.jsx — zones 60-80%
    {
        trigger: 60,
        end: 80,
        camPos: new THREE.Vector3(-0.5, 25, -12),
        camRot: new THREE.Euler(5, 9.5, 0),
        texts: [
            'From above, it looks smaller. It is not.',
            'The cracks run deepest at the crown.',
            'Something has been kneeling here. The stone remembers.',
            'Every religion has one. They do not all mean the same thing.',
            'The moss reaches the top last. It always does.',
            'From this angle, the wings look like they are folding inward.',
            'It has been looked down upon before. It did not mind.',
            'Whatever broke it — started from the top.',
            'The dried blood pools where you cannot see from below.',
        ],
        textX: '50%',
        textY: '30%',
        cls: 'st2',
        restoreOrigin: true,
        restoreOriginBelowPct: 40,
    },
    // Scene 3 — was ScrollTrigger3.jsx — zones 80-100%
    {
        trigger: 80,
        end: 100,
        camPos: new THREE.Vector3(0, 1.7, 3),
        camRot: new THREE.Euler(0, 0, 0),
        texts: [
            'It noticed you.',
            'You should not have come this far.',
            'And yet — keep going.',
            'The eyes were always open.',
            'There is one more thing to see.',
            'It will let you pass.',
        ],
        textX: '50%',
        textY: '70%',
        cls: 'st3',
        restoreOrigin: false,
    },
    // Scene 4 — was ScrollTrigger4.jsx — zones 100-120%
    {
        trigger: 100,
        end: 120,
        camPos: new THREE.Vector3(0, 1.7, 15.5),
        camRot: new THREE.Euler(0, 0, 0),
        texts: [
            'It is still there. You just cannot see it anymore.',
            'The darkness was here first.',
            'It does not need the light. It never did.',
            'Some things do not disappear. They just stop being visible.',
            'It is watching you leave.',
            'You will think about this later. In the dark.',
            'It has already forgotten you. You will not forget it.',
        ],
        textX: '50%',
        textY: '20%',
        cls: 'st4',
        restoreOrigin: false,
    },
    // Scene 5 — was ScrollTrigger5.jsx — zones 120-140%
    {
        trigger: 120,
        end: 140,
        camPos: new THREE.Vector3(0, 1.7, 19),
        camRot: new THREE.Euler(0, 0, 0),
        texts: [
            'Passion Projekt by Ced',
            'musik by ユウリ',
            'Passion Projekt by Ced',
        ],
        textX: '50%',
        textY: '50%',
        cls: 'st5',
        restoreOrigin: false,
    },
    // Scene 6 — was ScrollTrigger6.jsx — zones 140%+
    {
        trigger: 140,
        end: null, // no upper bound
        camPos: new THREE.Vector3(0, 0.4, 7.14),
        camRot: new THREE.Euler(0, 0, 0),
        texts: [],
        textX: '50%',
        textY: '50%',
        cls: 'st6',
        lerpSpeed: 0.03,
        noOverlayTransition: true,
        restoreOrigin: false,
        onActivate: (scrollPct) => {
            setTimeout(() => { scrollPct.current = 0 }, 6000)
        },
    },
]

export default function SceneController() {
    const scrollPct = useScrollContext()
    const { camera, get } = useThree()

    const originPos = useRef(null)
    const originRot = useRef(null)
    const wasActive = useRef(SCENES.map(() => false))
    const overlayRef = useRef(null)
    const pRef = useRef(null)

    const [activeIdx, setActiveIdx] = useState(-1)
    const [textIndex, setTextIndex] = useState(0)
    const [fadeIn, setFadeIn] = useState(false)

    // Capture initial camera transform once
    useEffect(() => {
        originPos.current = camera.position.clone()
        originRot.current = camera.rotation.clone()
    }, [])

    // Create the single persistent overlay div
    useEffect(() => {
        const style = document.createElement('style')
        style.textContent = STYLES
        document.head.appendChild(style)

        const overlay = document.createElement('div')
        overlay.className = 'sc-overlay'
        const p = document.createElement('p')
        p.className = 'sc-text'
        overlay.appendChild(p)
        document.body.appendChild(overlay)

        overlayRef.current = overlay
        pRef.current = p

        return () => {
            document.head.removeChild(style)
            document.body.removeChild(overlay)
        }
    }, [])

    // Reposition overlay and update styling when active scene changes
    useEffect(() => {
        if (!overlayRef.current) return
        const scene = SCENES[activeIdx]
        if (scene) {
            overlayRef.current.style.left = scene.textX
            overlayRef.current.style.top = scene.textY
            overlayRef.current.style.transition = scene.noOverlayTransition ? '' : 'opacity 0.6s ease'
            overlayRef.current.className = `sc-overlay ${scene.cls}-overlay`
            if (pRef.current) {
                pRef.current.style.letterSpacing = scene.letterSpacing ?? '.45em'
                pRef.current.className = `sc-text ${scene.cls}-text`
            }
        }
        overlayRef.current.style.opacity = activeIdx >= 0 ? '1' : '0'
    }, [activeIdx])

    // Reset text state when scene changes
    useEffect(() => {
        setTextIndex(0)
        setFadeIn(false)
    }, [activeIdx])

    // Sync text content and fade class to DOM
    useEffect(() => {
        if (!pRef.current || activeIdx < 0) return
        const scene = SCENES[activeIdx]
        if (!scene || !scene.texts.length) return
        const text = scene.texts[textIndex]
        pRef.current.textContent = text
        pRef.current.setAttribute('data-text', text)
        pRef.current.className = `sc-text ${scene.cls}-text${fadeIn ? ' sc-visible' : ''}`
    }, [textIndex, fadeIn, activeIdx])

    // Start text cycling interval for the active scene
    useEffect(() => {
        if (activeIdx < 0) return
        const scene = SCENES[activeIdx]
        if (!scene || !scene.texts.length) return

        requestAnimationFrame(() => setFadeIn(true))

        const interval = setInterval(() => {
            setFadeIn(false)
            setTimeout(() => {
                setTextIndex(i => (i + 1) % scene.texts.length)
                setFadeIn(true)
            }, 600)
        }, 6600)

        return () => clearInterval(interval)
    }, [activeIdx])

    useFrame(() => {
        if (!scrollPct) return
        const controls = get().controls
        const pct = scrollPct.current

        SCENES.forEach((scene, i) => {
            const inZone = pct >= scene.trigger && (scene.end == null || pct < scene.end)

            if (inZone) {
                if (!wasActive.current[i]) {
                    wasActive.current[i] = true
                    setActiveIdx(i)
                    if (scene.onActivate) scene.onActivate(scrollPct)
                }
                if (controls) controls.enabled = false
                const speed = scene.lerpSpeed ?? 0.005
                camera.position.lerp(scene.camPos, speed)
                camera.rotation.x += (scene.camRot.x - camera.rotation.x) * speed
                camera.rotation.y += (scene.camRot.y - camera.rotation.y) * speed
                camera.rotation.z += (scene.camRot.z - camera.rotation.z) * speed
            } else {
                if (wasActive.current[i]) {
                    wasActive.current[i] = false
                    setActiveIdx(-1)
                    setFadeIn(false)
                    if (controls) controls.enabled = true
                }
                if (scene.restoreOrigin && originPos.current) {
                    const shouldRestore =
                        scene.restoreOriginBelowPct == null || pct < scene.restoreOriginBelowPct
                    if (shouldRestore) {
                        camera.position.lerp(originPos.current, 0.01)
                        if (originRot.current) {
                            camera.rotation.x += (originRot.current.x - camera.rotation.x) * 0.01
                            camera.rotation.y += (originRot.current.y - camera.rotation.y) * 0.01
                            camera.rotation.z += (originRot.current.z - camera.rotation.z) * 0.01
                        }
                    }
                }
            }
        })
    })

    return null
}

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@300;400&family=IM+Fell+English:ital@1&family=Spectral:wght@300;400&display=swap');

  .sc-overlay {
    position: fixed;
    transform: translate(-50%, -50%);
    pointer-events: none;
    z-index: 9999;
    opacity: 0;
    transition: opacity 0.6s ease;
  }

  .sc-text {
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

  .sc-text.sc-visible {
    opacity: 1;
    transform: translateY(0);
  }
`
