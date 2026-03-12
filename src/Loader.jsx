import { useRef, useState, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// ─────────────────────────────────────────────────────────
// EDIT HERE — all content and geometry settings in one place
// ─────────────────────────────────────────────────────────
const CONFIG = {
  // UI text
  sigil:          '✦ ⊕ ✦',
  title:          'Seraphim',
  subtitle:       '"Before you enter —"',
  hint:           'headphones recommended',
  geoLabel:       'Ophanim · The Wheel · Ezekiel 1:16',
  btnSound:       'Experience with Sound',
  btnSilence:     'Experience in Silence',
  quoteSound:     '"And the sound of their wings was like the sound of many waters..."',
  quoteSilence:   '"A great silence fell over the earth."',
  modeSound:      '— Entering with sound',
  modeSilence:    '— Entering in silence',

  // geometry — change p/q for different knot shapes
  knot1: { p: 3, q: 7, radius: 1.4, tube: 0.28, tubeSeg: 200, radSeg: 20 },
  knot2: { p: 2, q: 5, radius: 1.8, tube: 0.06, tubeSeg: 150, radSeg: 12 },
  ringRadius:     2.4,
  icoDetail:      1,
  particleCount:  300,

  // color — change this one value to retheme everything
  color: '#c8a870',

  // timing (ms) — how long each UI element waits before appearing
  timing: {
    sigil:    400,
    title:    800,
    subtitle: 1600,
    divider:  2000,
    buttons:  2600,
    hint:     3300,
    corners:  2800,
    label:    3600,
  },
}
// ─────────────────────────────────────────────────────────


// ── WIREFRAME SCENE — lives inside Canvas ────────────────
function LoaderScene() {
  const knot1Ref    = useRef()
  const knot2Ref    = useRef()
  const ring1Ref    = useRef()
  const ring2Ref    = useRef()
  const icoRef      = useRef()
  const dustRef     = useRef()
  const { camera }  = useThree()
  const pointer     = useRef({ x: 0, y: 0 })
  const smoothP     = useRef({ x: 0, y: 0 })

  // track mouse for parallax
  useEffect(() => {
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth  - 0.5) * 0.8
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 0.5
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime

    // smooth mouse lerp
    smoothP.current.x += (pointer.current.x - smoothP.current.x) * 0.03
    smoothP.current.y += (pointer.current.y - smoothP.current.y) * 0.03

    // knot 1 — main alien shape
    knot1Ref.current.rotation.x = t * 0.18 + smoothP.current.y * 0.5
    knot1Ref.current.rotation.y = t * 0.25 + smoothP.current.x * 0.5
    knot1Ref.current.rotation.z = t * 0.08
    // breathing opacity
    knot1Ref.current.material.opacity = 0.08 + Math.sin(t * 1.5) * 0.04

    // knot 2 — counter-rotate
    knot2Ref.current.rotation.x = -t * 0.12
    knot2Ref.current.rotation.y =  t * 0.18 + smoothP.current.x * 0.3
    knot2Ref.current.rotation.z = -t * 0.06

    // rings spin on different axes
    ring1Ref.current.rotation.z = t * 0.06
    ring2Ref.current.rotation.x = t * 0.05 + Math.PI / 4
    ring2Ref.current.rotation.y = t * 0.08

    // icosahedron slow tumble
    icoRef.current.rotation.x = t * 0.15
    icoRef.current.rotation.y = t * 0.22

    // dust drifts
    dustRef.current.rotation.y = t * 0.02
    dustRef.current.rotation.x = t * 0.01

    // camera sways with mouse
    camera.position.x += (smoothP.current.x * 0.5 - camera.position.x) * 0.02
    camera.position.y += (-smoothP.current.y * 0.3 - camera.position.y) * 0.02
    camera.lookAt(0, 0, 0)
  })

  // build particle positions once
  const dustPositions = new Float32Array(CONFIG.particleCount * 3)
  for (let i = 0; i < CONFIG.particleCount; i++) {
    const r     = 2 + Math.random() * 4
    const theta = Math.random() * Math.PI * 2
    const phi   = Math.acos(2 * Math.random() - 1)
    dustPositions[i * 3]     = r * Math.sin(phi) * Math.cos(theta)
    dustPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
    dustPositions[i * 3 + 2] = r * Math.cos(phi)
  }

  const mat = { color: CONFIG.color, wireframe: true, transparent: true }

  return <>
    {/* main knot */}
    <mesh ref={knot1Ref}>
      <torusKnotGeometry args={[
        CONFIG.knot1.radius, CONFIG.knot1.tube,
        CONFIG.knot1.tubeSeg, CONFIG.knot1.radSeg,
        CONFIG.knot1.p, CONFIG.knot1.q
      ]} />
      <meshBasicMaterial {...mat} opacity={0.12} />
    </mesh>

    {/* second knot — counter-rotating outer layer */}
    <mesh ref={knot2Ref} rotation={[Math.PI / 3, 0, Math.PI / 6]}>
      <torusKnotGeometry args={[
        CONFIG.knot2.radius, CONFIG.knot2.tube,
        CONFIG.knot2.tubeSeg, CONFIG.knot2.radSeg,
        CONFIG.knot2.p, CONFIG.knot2.q
      ]} />
      <meshBasicMaterial {...mat} opacity={0.05} />
    </mesh>

    {/* halo ring 1 — flat */}
    <mesh ref={ring1Ref} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[CONFIG.ringRadius, 0.008, 4, 120]} />
      <meshBasicMaterial color={CONFIG.color} transparent opacity={0.08} />
    </mesh>

    {/* halo ring 2 — tilted like ophanim wheel */}
    <mesh ref={ring2Ref} rotation={[Math.PI / 4, Math.PI / 4, 0]}>
      <torusGeometry args={[CONFIG.ringRadius, 0.006, 4, 120]} />
      <meshBasicMaterial color={CONFIG.color} transparent opacity={0.05} />
    </mesh>

    {/* icosahedron — sacred geometry hint */}
    <mesh ref={icoRef}>
      <icosahedronGeometry args={[0.9, CONFIG.icoDetail]} />
      <meshBasicMaterial {...mat} opacity={0.06} />
    </mesh>

    {/* dust particles */}
    <points ref={dustRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[dustPositions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial color={CONFIG.color} size={0.015} transparent opacity={0.3} />
    </points>
  </>
}


// ── MAIN LOADER COMPONENT ────────────────────────────────
// Props:
//   onEnter(withSound: boolean) — called when user clicks a button
//   Pass this up to your App.jsx to control the scene
export default function Loader({ onEnter }) {
  const [visible, setVisible]     = useState({})   // tracks which UI els are shown
  const [fading,  setFading]      = useState(false) // fade to black
  const [entered, setEntered]     = useState(null)  // 'sound' | 'silence'

  // staggered entrance — reads from CONFIG.timing
  useEffect(() => {
    const timers = Object.entries(CONFIG.timing).map(([key, delay]) =>
      setTimeout(() => setVisible(prev => ({ ...prev, [key]: true })), delay)
    )
    return () => timers.forEach(clearTimeout)
  }, [])

  const handleEnter = (withSound) => {
  if (withSound) {
    const audio = new Audio('/行ってはいけない.mp3')
    audio.loop = true
    audio.volume = 0.1
    audio.play()
  }

  setFading(true)
  setTimeout(() => {
    setEntered(withSound ? 'sound' : 'silence')
    setFading(false)
  }, 800)
  setTimeout(() => onEnter(withSound), 4600)
}

  // helper — cleaner than repeating the class logic
  const cx = (key) => visible[key] ? 'show' : ''

  return (
    <>
      <style>{STYLES}</style>

      {/* ── 3D BACKGROUND ── */}
      <div className="loader-canvas">
        <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
          <LoaderScene />
        </Canvas>
      </div>

      {/* ── ATMOSPHERE ── */}
      <div className="loader-grain" />
      <div className="loader-vignette" />

      {/* ── CORNER DECORATIONS ── */}
      {['tl','tr','bl','br'].map(pos => (
        <div key={pos} className={`loader-corner corner-${pos} ${cx('corners')}`} />
      ))}

      {/* ── UI ── */}
      {!entered && (
        <div className="loader-ui">
          <span className={`loader-sigil ${cx('sigil')}`}>{CONFIG.sigil}</span>
          <h1 className={`loader-title ${cx('title')}`}>{CONFIG.title}</h1>
          <p className={`loader-subtitle ${cx('subtitle')}`}>{CONFIG.subtitle}</p>
          <div className={`loader-divider ${cx('divider')}`} />

          <div className={`loader-buttons ${cx('buttons')}`}>
            <button className="btn-sound"   onClick={() => handleEnter(true)}>
              {CONFIG.btnSound}
            </button>
            <button className="btn-silence" onClick={() => handleEnter(false)}>
              {CONFIG.btnSilence}
            </button>
          </div>

          <p className={`loader-hint ${cx('hint')}`}>{CONFIG.hint}</p>
        </div>
      )}

      {/* ── POST-ENTER QUOTE ── */}
      {entered && (
        <div className="loader-entered">
          <p className="entered-quote">
            {entered === 'sound' ? CONFIG.quoteSound : CONFIG.quoteSilence}
          </p>
          <span className="entered-mode">
            {entered === 'sound' ? CONFIG.modeSound : CONFIG.modeSilence}
          </span>
        </div>
      )}

      {/* ── FADE OVERLAY ── */}
      <div className={`loader-fade ${fading ? 'active' : ''}`} />

      {/* ── GEO LABEL ── */}
      <p className={`loader-geo-label ${cx('label')}`}>{CONFIG.geoLabel}</p>
    </>
  )
}


// ─────────────────────────────────────────────────────────
// STYLES — scoped to loader, edit colors/fonts here
// ─────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@300;400&family=IM+Fell+English:ital@1&family=Spectral:wght@300;400&display=swap');

  .loader-canvas {
    position: fixed; inset: 0; z-index: 0;
  }
  .loader-grain {
    position: fixed; inset: 0; z-index: 1; pointer-events: none;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
    opacity: .5; mix-blend-mode: overlay;
  }
  .loader-vignette {
    position: fixed; inset: 0; z-index: 2; pointer-events: none;
    background: radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,.7) 70%, rgba(0,0,0,.95) 100%);
  }

  /* corners */
  .loader-corner {
    position: fixed; width: 28px; height: 28px;
    z-index: 5; pointer-events: none;
    opacity: 0; transition: opacity 2s ease;
  }
  .loader-corner.show { opacity: .12; }
  .corner-tl { top: 1.5rem; left: 1.5rem; border-top: 1px solid #c8b89a; border-left: 1px solid #c8b89a; }
  .corner-tr { top: 1.5rem; right: 1.5rem; border-top: 1px solid #c8b89a; border-right: 1px solid #c8b89a; }
  .corner-bl { bottom: 1.5rem; left: 1.5rem; border-bottom: 1px solid #c8b89a; border-left: 1px solid #c8b89a; }
  .corner-br { bottom: 1.5rem; right: 1.5rem; border-bottom: 1px solid #c8b89a; border-right: 1px solid #c8b89a; }

  /* main ui wrapper */
  .loader-ui {
    position: fixed; inset: 0; z-index: 10;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 0;
  }

  .loader-sigil {
    font-size: 1.1rem; color: rgba(200,170,100,.25);
    letter-spacing: .4em; margin-bottom: 2.5rem;
    display: inline-block;
    opacity: 0; transition: opacity 2s ease;
    animation: sigil-spin 20s linear infinite;
  }
  .loader-sigil.show { opacity: 1; }
  @keyframes sigil-spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }

  .loader-title {
    font-family: 'Cinzel', serif; font-weight: 300;
    font-size: clamp(2rem, 8vw, 4.5rem);
    letter-spacing: .6em; text-transform: uppercase;
    color: #c8b89a; margin-bottom: 1.2rem;
    opacity: 0; transform: translateY(10px);
    transition: opacity 1.5s ease, transform 1.5s ease;
    text-shadow: 0 0 80px rgba(200,170,100,.15);
  }
  .loader-title.show { opacity: 1; transform: translateY(0); }

  .loader-subtitle {
    font-family: 'IM Fell English', serif; font-style: italic;
    font-size: clamp(.8rem, 2vw, 1rem);
    color: rgba(200,170,100,.35); letter-spacing: .15em;
    margin-bottom: 3.5rem;
    opacity: 0; transition: opacity 1.5s ease;
  }
  .loader-subtitle.show { opacity: 1; }

  .loader-divider {
    width: 0; height: 1px; margin-bottom: 3.5rem;
    background: linear-gradient(90deg, transparent, rgba(200,170,100,.2), transparent);
    transition: width 1.5s ease;
  }
  .loader-divider.show { width: 200px; }

  .loader-buttons {
    display: flex; flex-direction: column;
    gap: 1rem; align-items: center;
    opacity: 0; transform: translateY(8px);
    transition: opacity 1.2s ease, transform 1.2s ease;
  }
  .loader-buttons.show { opacity: 1; transform: translateY(0); }

  /* shared button base */
  .loader-buttons button {
    font-family: 'Cinzel', serif;
    font-size: .7rem; letter-spacing: .3em; text-transform: uppercase;
    padding: .9rem 2.8rem; background: transparent;
    cursor: pointer; border-radius: 0;
    transition: all .4s ease; position: relative; overflow: hidden;
  }
  .loader-buttons button::before {
    content: ''; position: absolute; inset: 0;
    background: rgba(200,170,100,.04);
    transform: scaleX(0); transform-origin: left;
    transition: transform .4s ease;
  }
  .loader-buttons button:hover::before { transform: scaleX(1); }

  .btn-sound {
    border: 1px solid rgba(200,170,100,.3); color: #c8b89a;
  }
  .btn-sound:hover {
    border-color: rgba(200,170,100,.6); color: #e8d8ba;
    box-shadow: 0 0 30px rgba(200,170,100,.08);
  }
  .btn-silence {
    border: 1px solid rgba(200,170,100,.08);
    color: rgba(200,170,100,.35);
  }
  .btn-silence:hover {
    border-color: rgba(200,170,100,.2);
    color: rgba(200,170,100,.6);
  }

  .loader-hint {
    font-family: 'Spectral', serif; margin-top: 2.5rem;
    font-size: .6rem; letter-spacing: .25em; text-transform: uppercase;
    color: rgba(200,170,100,.15);
    opacity: 0; transition: opacity 1s ease;
    display: flex; align-items: center; gap: .6rem;
  }
  .loader-hint.show { opacity: 1; }
  .loader-hint::before, .loader-hint::after {
    content: ''; display: block; width: 20px; height: 1px;
    background: rgba(200,170,100,.1);
  }

  /* post-enter quote */
  .loader-entered {
    position: fixed; inset: 0; z-index: 10;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 1rem;
    animation: fade-in 1s ease forwards;
  }
  .entered-quote {
    font-family: 'IM Fell English', serif; font-style: italic;
    font-size: clamp(1rem, 2.5vw, 1.4rem);
    color: rgba(200,170,100,.5); letter-spacing: .06em;
    max-width: 500px; text-align: center; line-height: 1.7;
  }
  .entered-mode {
    font-family: 'Spectral', serif; font-size: .65rem;
    letter-spacing: .3em; text-transform: uppercase;
    color: rgba(200,170,100,.2);
  }

  /* fade overlay */
  .loader-fade {
    position: fixed; inset: 0; z-index: 50;
    background: #000; opacity: 0; pointer-events: none;
    transition: opacity .8s ease;
  }
  .loader-fade.active { opacity: 1; pointer-events: all; }

  /* geo label bottom */
  .loader-geo-label {
    position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%);
    font-family: 'Spectral', serif; font-size: .55rem;
    letter-spacing: .3em; text-transform: uppercase;
    color: rgba(200,170,100,.1); z-index: 5;
    opacity: 0; transition: opacity 2s ease;
  }
  .loader-geo-label.show { opacity: 1; }

  @keyframes fade-in {
    from { opacity: 0; } to { opacity: 1; }
  }
`
