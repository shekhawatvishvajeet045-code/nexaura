import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  opacity: number
  color: string
  life: number
  maxLife: number
}

export default function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particles = useRef<Particle[]>([])
  const animationRef = useRef<number>(0)
  const mouseRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const rootStyle = getComputedStyle(document.documentElement)
    const primary = rootStyle.getPropertyValue('--color-nexaura-primary').trim() || '#00F5D4'
    const secondary = rootStyle.getPropertyValue('--color-nexaura-secondary').trim() || '#B9A7FF'
    // Avoid bright whites; keep the ambient layer subtle.
    const palette = [primary, primary, secondary]

    const createParticle = (width: number, height: number): Particle => {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12 - 0.04,
        size: Math.random() * 1.4 + 0.5,
        opacity: Math.random() * 0.22 + 0.04,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 0,
        maxLife: Math.random() * 900 + 500,
      }
    }

    // Initialize particles - fewer particles for a cleaner look
    const count = Math.min(52, Math.floor(window.innerWidth / 34))
    particles.current = Array.from({ length: count }, () =>
      createParticle(canvas.width, canvas.height)
    )

    const handleMouse = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('mousemove', handleMouse)

    const animate = () => {
      if (!canvas || !ctx) return
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      particles.current.forEach((p, i) => {
        p.life++
        p.x += p.vx
        p.y += p.vy

        // Gentle attraction to mouse
        const dx = mouseRef.current.x - p.x
        const dy = mouseRef.current.y - p.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 250 && dist > 0) {
          p.vx += (dx / dist) * 0.005 // Softer attraction
          p.vy += (dy / dist) * 0.005
        }

        // Damping
        p.vx *= 0.995
        p.vy *= 0.995

        // Life cycle opacity
        const lifeRatio = p.life / p.maxLife
        const alpha = lifeRatio < 0.2 ? lifeRatio * 5 : lifeRatio > 0.8 ? (1 - lifeRatio) * 5 : 1
        const finalOpacity = p.opacity * alpha

        // Wrap around smoothly
        if (p.x < -50) p.x = canvas.width + 50
        if (p.x > canvas.width + 50) p.x = -50
        if (p.y < -50) p.y = canvas.height + 50
        if (p.y > canvas.height + 50) p.y = -50

        // Reset dead particles
        if (p.life >= p.maxLife) {
          particles.current[i] = createParticle(canvas.width, canvas.height)
          return
        }

        // Draw particle
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.globalAlpha = finalOpacity
        ctx.fill()

        // Draw soft glow
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * 4, 0, Math.PI * 2)
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4)
        gradient.addColorStop(0, p.color)
        gradient.addColorStop(1, 'transparent')
        ctx.fillStyle = gradient
        ctx.globalAlpha = finalOpacity * 0.08
        ctx.fill()
      })

      // Draw connections - ultra subtle
      ctx.globalAlpha = 1
      particles.current.forEach((p1, i) => {
        for (let j = i + 1; j < particles.current.length; j++) {
          const p2 = particles.current[j]
          const dx = p1.x - p2.x
          const dy = p1.y - p2.y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < 130) {
            ctx.beginPath()
            ctx.moveTo(p1.x, p1.y)
            ctx.lineTo(p2.x, p2.y)
            // Color based on particle 1
            ctx.strokeStyle = p1.color
            ctx.globalAlpha = (1 - dist / 130) * 0.035
            ctx.lineWidth = 0.4
            ctx.stroke()
          }
        }
      })

      ctx.globalAlpha = 1
      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationRef.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', handleMouse)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none opacity-60"
      style={{ zIndex: 0 }}
    />
  )
}
