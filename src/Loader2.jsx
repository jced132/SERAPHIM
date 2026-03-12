import { useEffect, useRef } from 'react'

export default function Loader2() {
  const ref = useRef(null)

  useEffect(() => {
    // force a paint at opacity 1, then ease to 0
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (ref.current) ref.current.style.opacity = '0'
      })
    })
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <div
      ref={ref}
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000',
        opacity: 1,
        transition: 'opacity 2.5s ease',
        zIndex: 200,
        pointerEvents: 'none',
      }}
    />
  )
}
