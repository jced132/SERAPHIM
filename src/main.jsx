import './style.css'
import ReactDOM from 'react-dom/client'
import { Canvas } from '@react-three/fiber'
import App from './App.jsx'
import { Suspense, useState } from 'react'
import Loader from './Loader.jsx'
import Loader2 from './Loader2.jsx'

function Root() {
    const [entered, setEntered] = useState(false)

    return (
        <>
            {!entered && <Loader onEnter={() => setEntered(true)} />}

            {entered && (
                <>
                    <Canvas
                        shadows
                        camera={{ fov: 45, near: 0.1, far: 200, position: [0, 0.4, 7.14] }}
                        gl={{ clearColor: '#000000' }}
                    >
                        <Suspense fallback={null}>
                            <App />
                        </Suspense>
                    </Canvas>

                    <Loader2 />
                </>
            )}
        </>
    )
}

const root = ReactDOM.createRoot(document.querySelector('#root'))
root.render(<Root />)
