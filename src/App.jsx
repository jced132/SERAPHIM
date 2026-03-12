import { Float, OrbitControls, useTexture, MeshReflectorMaterial } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { Perf } from 'r3f-perf'
import { Model } from './Model'
import { useRef, useMemo, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import VolumetricCone from './VolumentricCone'
import ScrollTrigger from './ScrollTrigger'
import ScrollTrigger1 from './ScrollTrigger1'
import ScrollTrigger2 from './ScrollTrigger2'
import ScrollTrigger3 from './ScrollTrigger3'
import ScrollTrigger4 from './ScrollTrigger4'
import ScrollTrigger5 from './ScrollTrigger5'
import ScrollTrigger6 from './ScrollTrigger6'
import Eye from './eye'





function WaterPlane() {
    const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, 48, 48), [])

    useFrame(({ clock }) => {
        const t = clock.elapsedTime
        const pos = geo.attributes.position

        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i)
            const y = pos.getY(i)
            const z =
                Math.sin(x * 2.8 + t * 0.7)            * 0.010 +
                Math.sin(y * 2.2 + t * 0.55)            * 0.008 +
                Math.sin(x * 1.6 - y * 1.8 + t * 0.45) * 0.007 +
                Math.sin(x * 6.5 + t * 1.6)             * 0.004 +
                Math.sin(y * 5.8 - t * 1.4)             * 0.003 +
                Math.sin(x * 11  + y * 8   + t * 2.5)   * 0.002 +
                Math.sin(x * 14  - y * 10  + t * 3.0)   * 0.001
            pos.setZ(i, z)
        }

        pos.needsUpdate = true
        geo.computeVertexNormals()
    })

    return (
        <mesh
            position-y={ -1.5 }
            rotation-x={ -Math.PI * 0.5 }
            scale={ 15 }
            renderOrder={ 1 }
            geometry={ geo }
        >
            <MeshReflectorMaterial
                color="ivory"
                roughness={ 0.1}
                metalness={ 0.96 }
                blur={ [200, 100] }
                mixBlur={ 1 }
                mixStrength={ 10 }
                depthScale={ 1 }
                minDepthThreshold={ 0.4 }
                maxDepthThreshold={ 1.4 }
                mirror={ 0.9}
                resolution={ 512 }
                transparent
                opacity={ 0.7 }
                depthWrite={ false }
            />
        </mesh>
    )
}

const LIGHT_X = 0
const LIGHT_TOP_Y = 8
const LIGHT_BOT_Y = 1.5
const CONE_RADIUS = 1.4

function buildDustData(count) {
    const positions = new Float32Array(count * 3)
    const offsets = []

    for (let i = 0; i < count; i++) {
        const t = Math.random()
        const y = LIGHT_BOT_Y + t * (LIGHT_TOP_Y - LIGHT_BOT_Y)
        const maxR = CONE_RADIUS * (1 - t * 0.6)
        const angle = Math.random() * Math.PI * 2
        const r = Math.sqrt(Math.random()) * maxR

        positions[i * 3]     = LIGHT_X + Math.cos(angle) * r
        positions[i * 3 + 1] = y
        positions[i * 3 + 2] = Math.sin(angle) * r

        offsets.push({
            baseX: positions[i * 3],
            baseY: y,
            baseZ: positions[i * 3 + 2],
            speedY: 0.04 + Math.random() * 0.08,
            phaseX: Math.random() * Math.PI * 2,
            phaseZ: Math.random() * Math.PI * 2,
            driftAmp: 0.05 + Math.random() * 0.1,
        })
    }

    return { positions, offsets }
}

function DustPoints({ count, size, color, opacity, blending, pointsRef, data, texture }) {
    useFrame(({ clock }) => {
        const t = clock.elapsedTime
        const pos = pointsRef.current.geometry.attributes.position
        const range = LIGHT_TOP_Y - LIGHT_BOT_Y

        for (let i = 0; i < count; i++) {
            const o = data.offsets[i]
            const y = LIGHT_BOT_Y + ((o.baseY - LIGHT_BOT_Y + o.speedY * t) % range)
            pos.setXYZ(
                i,
                o.baseX + Math.sin(t * 0.4 + o.phaseX) * o.driftAmp,
                y,
                o.baseZ + Math.sin(t * 0.35 + o.phaseZ) * o.driftAmp
            )
        }

        pos.needsUpdate = true
    })

    return (
        <points ref={ pointsRef }>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    array={ data.positions }
                    count={ count }
                    itemSize={ 3 }
                />
            </bufferGeometry>
            <pointsMaterial
                size={ size }
                color={ color }
                transparent
                opacity={ opacity }
                sizeAttenuation
                depthWrite={ false }
                blending={ blending }
                map={ texture }
                alphaMap={ texture }
            />
        </points>
    )
}

function FloorMesh() {
    const [diffuse, arm, normal] = useTexture([
        '/large_floor_tiles_02_diff_1k.jpg',
        '/large_floor_tiles_02_arm_1k.jpg',
        '/large_floor_tiles_02_nor_gl_1k.jpg',
    ])

    useMemo(() => {
        ;[diffuse, arm, normal].forEach((t) => {
            t.wrapS = t.wrapT = THREE.RepeatWrapping
            t.repeat.set(4, 4)
        })
    }, [diffuse, arm, normal])

    return (
        <mesh position-y={ -2 } rotation-x={ -Math.PI * 0.5 } scale={ 50 }>
            <planeGeometry />
            <meshStandardMaterial
                map={ diffuse }
                aoMap={ arm }
                roughnessMap={ arm }
                metalnessMap={ arm }
                normalMap={ normal }
                normalScale={ [1, 1] }
            />
        </mesh>
    )
}

// Box spanning x/z ±4, y from -1 (floor/water) to 8 (ceiling)
const BOX_W = 8
const BOX_H = 9     // -1 to 8
const BOX_CY = 3.5  // center y = (-1 + 8) / 2
const BOX_HALF = 4



function SpotlightDust() {
    const dustRef  = useRef()
    const glowRef  = useRef()
    const texture  = useTexture('/9.png')

    const dustData = useMemo(() => buildDustData(120), [])
    const glowData = useMemo(() => buildDustData(28), [])

    return <>
        {/* regular dust */}
        <DustPoints
            count={ 120 }
            size={ 0.035 }
            color="white"
            opacity={ 0.5 }
            blending={ THREE.NormalBlending }
            pointsRef={ dustRef }
            data={ dustData }
            texture={ texture }
        />
        {/* glowing emissive particles — additive blending + bloom picks these up */}
        <DustPoints
            count={ 28 }
            size={ 0.07 }
            color="#ffffff"
            opacity={ 1 }
            blending={ THREE.AdditiveBlending }
            pointsRef={ glowRef }
            data={ glowData }
            texture={ texture }
        />
    </>
}


// function Walls (){{/* ceiling */}
//         <mesh position={ [ 0, 8, 0 ] } rotation-x={ Math.PI / 2 }>
//             <planeGeometry args={ [ BOX_W, BOX_W ] } />
//             <meshPhysicalMaterial
//                 color="red"
//                 transmission={ 0.85 }
//                 roughness={ 0.05 }
//                 metalness={ 0.1 }
//                 thickness={ 0.5 }
//                 transparent
//                 opacity={ 0.6 }
//                 depthWrite={ false }
//              side={ THREE.DoubleSide } />
//         </mesh>

//         {/* back wall */}
//          <mesh position={ [ 0, BOX_CY, -BOX_HALF ] }>
//             <planeGeometry args={ [ BOX_W, BOX_H ] } />
//             <meshPhysicalMaterial
//                 color="white"
//                 transmission={ 0.85 }
//                 roughness={ 0.05 }
//                 metalness={ 0.1 }
//                 thickness={ 0.5 }
//                 transparent
//                 opacity={ 0.6 }
//                 depthWrite={ false }
//              side={ THREE.DoubleSide } />
//         </mesh> 

//         {/* front wall */}
//        <mesh position={ [ 0, BOX_CY, BOX_HALF ] } rotation-y={ Math.PI }>
//             <planeGeometry args={ [ BOX_W, BOX_H ] } />
//             <meshPhysicalMaterial
//                 color="white"
//                 transmission={ 0.85 }
//                 roughness={ 0.05 }
//                 metalness={ 0.1 }
//                 thickness={ 0.5 }
//                 transparent
//                 opacity={ 0.6 }
//                 depthWrite={ false }
//              side={ THREE.DoubleSide } /> 
//         </mesh>

//         {/* left wall */}
//         <mesh position={ [ -BOX_HALF, BOX_CY, 0 ] } rotation-y={ Math.PI / 2 }>
//             <planeGeometry args={ [ BOX_W, BOX_H ] } />
//             <meshPhysicalMaterial
//                 color="white"
//                 transmission={ 0.85 }
//                 roughness={ 0.05 }
//                 metalness={ 0.1 }
//                 // thickness={ 0.5 }
//                 transparent
//                 opacity={ 0.6 }
//                 depthWrite={ false }
//              side={ THREE.DoubleSide } />
//         </mesh> 

        

//         {/* right wall */}
//         <mesh position={ [ BOX_HALF, BOX_CY, 0 ] } rotation-y={ -Math.PI / 2 }>
//             <planeGeometry args={ [ BOX_W, BOX_H ] } />
//             <meshPhysicalMaterial
//                 color="white"
//                 transmission={ 0.85 }
//                 roughness={ 0.05 }
//                 metalness={ 0.1 }
//                 thickness={ 0.5 }
//                 transparent
//                 opacity={ 0.6 }
//                 depthWrite={ false }
//              side={ THREE.DoubleSide } />
//         </mesh>

        

// }
export default function App() {
    const ModelRef = useRef()
    const spotLightRef = useRef()
    const coneRef = useRef()
    const scrollPct = useRef(0)

    useEffect(() => {
        // console.log('scroll: 0%')

        const onWheel = (e) => {
            scrollPct.current -= e.deltaY * 0.1
            // console.log(`scroll: ${ scrollPct.current.toFixed(1) }%`)
        }

        window.addEventListener('wheel', onWheel, { capture: true })
        return () => window.removeEventListener('wheel', onWheel, { capture: true })
    }, [])

    useFrame(({ camera }) => {
        const t = performance.now() * 0.001

        // model floating animation
        // ModelRef.current.position.y = 1 + Math.sin(t) * 0.1
        // ModelRef.current.rotation.y = Math.sin(t * 0.5) * 0.2

        // spotlight slow circular movement
        // const radius = 0.3
        // spotLightRef.current.position.x = LIGHT_X + Math.cos(t * 0.3) * radius
        // spotLightRef.current.position.z = Math.sin(t * 0.3) * radius

        // console.log(`camera x: ${ camera.position.x.toFixed(2) }  y: ${ camera.position.y.toFixed(2) }  z: ${ camera.position.z.toFixed(2) }`)
    })
    useFrame(({ clock }) => {
        const s = 5 + Math.sin(clock.elapsedTime * 0.6) * 0.05
        ModelRef.current.scale.setScalar(s)
        const inST5 = scrollPct.current >= 120 && scrollPct.current < 140
        spotLightRef.current.intensity = inST5 ? 0 : 250
        if (coneRef.current) coneRef.current.visible = !inST5
    })
    return <>

        <fog attach="fog" args={ ['#000000', 8, 10] } />

        {/* <Perf position="top-left" /> */}

        {/* <OrbitControls/> */}

        <ambientLight intensity={ 0.3 } />

        <spotLight
            ref={ spotLightRef }
            position={ [ 0, 8, 0 ] }
            target-position={ [ 0, 1, 0 ] }
            angle={ 0.4 }
            penumbra={ 0.5 }
            intensity={ 250 }
            castShadow = {false}
            shadow-mapSize={ [ 512, 512 ] }
            color="ivory"
        />
        <VolumetricCone ref={coneRef} />

        <SpotlightDust />

        <WaterPlane />
        
        <Model ref={ ModelRef } scale={ 5 } position-x={ 0 } position-y={ 0.5 } />
        <FloorMesh />
        <ScrollTrigger scrollPct={ scrollPct } />
        <ScrollTrigger1 scrollPct={ scrollPct } />
        <ScrollTrigger2 scrollPct={ scrollPct } />
        <ScrollTrigger3 scrollPct={ scrollPct } />
        <ScrollTrigger4 scrollPct={ scrollPct } />
        <ScrollTrigger5 scrollPct={ scrollPct } />
        <ScrollTrigger6 scrollPct={ scrollPct } />
        <Eye scrollPct={ scrollPct } />
              
       
        <EffectComposer>
            <Bloom
                luminanceThreshold={ 0.6 }
                luminanceSmoothing={ 0.4 }
                intensity={ 2}
                mipmapBlur
            />
        </EffectComposer>
    </>
}
