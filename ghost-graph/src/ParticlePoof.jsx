import { useEffect, useRef } from 'react'

const PARTICLES = 28

export default function ParticlePoofCanvas({ x, y, onDone }) {
  const canvasRef = useRef()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    const W = canvas.width / dpr
    const H = canvas.height / dpr

    const particles = Array.from({ length: PARTICLES }, () => {
      const angle = Math.random() * Math.PI * 2
      const speed = 1.5 + Math.random() * 4
      const hue = 260 + Math.random() * 60
      return {
        x: W / 2,
        y: H / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        alpha: 1,
        r: 2 + Math.random() * 4,
        color: `hsl(${hue}, 90%, 70%)`,
      }
    })

    let frame
    let tick = 0
    const MAX = 60

    function draw() {
      ctx.clearRect(0, 0, W, H)
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.12
        p.alpha = Math.max(0, 1 - tick / MAX)
        p.r *= 0.97
        ctx.save()
        ctx.globalAlpha = p.alpha
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.fill()
        ctx.restore()
      }

      // "poof" text
      if (tick < 30) {
        ctx.save()
        ctx.globalAlpha = Math.max(0, 1 - tick / 30)
        ctx.font = `bold ${18 + tick * 0.4}px Inter, sans-serif`
        ctx.fillStyle = '#a855f7'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('POOF!', W / 2, H / 2 - 20 - tick * 0.5)
        ctx.restore()
      }

      tick++
      if (tick < MAX) {
        frame = requestAnimationFrame(draw)
      } else {
        onDone()
      }
    }

    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [onDone])

  const size = 200
  const dpr = window.devicePixelRatio || 1

  return (
    <canvas
      ref={canvasRef}
      width={size * dpr}
      height={size * dpr}
      style={{
        position: 'fixed',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        pointerEvents: 'none',
        zIndex: 200,
      }}
    />
  )
}
