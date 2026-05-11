import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Radio, Wind, Thermometer, Volume2, Database, Globe, Play } from 'lucide-react'
import { staggerContainer, fadeUp, transitionSmooth } from '../../lib/motion'

const floatingData = [
  { label: 'AQI', value: '42', unit: '', icon: Wind, x: '5%', y: '18%', delay: 0 },
  { label: 'NOISE', value: '38', unit: 'dB', icon: Volume2, x: '82%', y: '15%', delay: 0.5 },
  { label: 'PM2.5', value: '12', unit: 'μg/m³', icon: Radio, x: '88%', y: '72%', delay: 1 },
  { label: 'TEMP', value: '24.5', unit: '°C', icon: Thermometer, x: '3%', y: '75%', delay: 1.5 },
]

function AuroraBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let frame = 0
    let animId = 0
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight }
    resize()
    window.addEventListener('resize', resize)
    
    const animate = () => {
      frame++
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      for (let i = 0; i < 4; i++) {
        const x = canvas.width * (0.2 + i * 0.2) + Math.sin(frame * 0.003 + i) * 120
        const gradient = ctx.createLinearGradient(x, 0, x + 150, canvas.height)
        gradient.addColorStop(0, 'transparent')
        const color1 = i % 2 === 0 ? 'rgba(0,245,212,0.02)' : 'rgba(185,167,255,0.015)'
        const color2 = i % 2 === 0 ? 'rgba(0,245,212,0.04)' : 'rgba(185,167,255,0.03)'
        gradient.addColorStop(0.3, color1)
        gradient.addColorStop(0.6, color2)
        gradient.addColorStop(1, 'transparent')
        ctx.fillStyle = gradient
        ctx.fillRect(x - 100, 0, 300 + Math.sin(frame * 0.002 + i * 2) * 100, canvas.height)
      }
      
      animId = requestAnimationFrame(animate)
    }
    animId = requestAnimationFrame(animate)
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ filter: 'blur(8px)' }} />
}

export default function HeroSection() {
  const [typedText, setTypedText] = useState('')
  const fullText = "NexAura is building the world's first decentralized environmental intelligence network."
  const containerRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  })

  const y1 = useTransform(scrollYProgress, [0, 1], [0, -100])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  
  useEffect(() => {
    let i = 0
    const timer = setInterval(() => { 
      setTypedText(fullText.slice(0, i + 1))
      i++
      if (i >= fullText.length) clearInterval(timer) 
    }, 30)
    return () => clearInterval(timer)
  }, [])

  return (
    <section 
      ref={containerRef}
      id="hero" 
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4 sm:px-6 py-24 sm:py-32"
    >
      <div className="absolute inset-0 bg-nexaura-black" />
      <AuroraBackground />
      <div className="absolute inset-0 grid-overlay opacity-30" />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at center, transparent 0%, #030305 80%)' }} />

      {/* Floating data badges with Parallax */}
      {floatingData.map((data, i) => (
        <motion.div key={data.label}
          style={{ 
            left: data.x, 
            top: data.y,
            y: useTransform(scrollYProgress, [0, 1], [0, -150 * (i + 1) * 0.5]) 
          }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            opacity: { delay: 1 + data.delay, duration: 0.8 },
            scale: { delay: 1 + data.delay, duration: 0.8 },
          }}
          className="absolute hidden xl:flex items-center gap-3 px-4 py-2.5 rounded-lg border border-nexaura-border bg-nexaura-dark/40 backdrop-blur-xl shadow-2xl shadow-black/50 z-0 will-change-transform"
        >
          <data.icon className="w-4 h-4 text-nexaura-primary/70" />
          <div className="font-mono text-xs">
            <span className="text-nexaura-text-dim tracking-wider">{data.label}</span>
            <span className="text-nexaura-text ml-2 font-medium">{data.value}</span>
            <span className="text-nexaura-text-dim/50 ml-1 text-[10px]">{data.unit}</span>
          </div>
        </motion.div>
      ))}

      {/* Main content */}
      <motion.div 
        style={{ y: y1, opacity }}
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="relative z-10 max-w-5xl mx-auto text-center w-full"
      >
        <motion.div variants={fadeUp} className="inline-flex items-center gap-2 mb-8 sm:mb-10">
          <span className="section-label text-[10px] sm:text-xs">Proof of Environment Network</span>
        </motion.div>

        <motion.h1 
          variants={fadeUp}
          className="relative text-4xl sm:text-5xl md:text-6xl lg:text-[4.5rem] font-bold leading-[1.08] sm:leading-[1.08] tracking-tight mb-6 sm:mb-8"
        >
          <motion.span
            aria-hidden="true"
            className="absolute -inset-x-10 -inset-y-8 -z-10 blur-3xl opacity-40"
            style={{
              background:
                'radial-gradient(600px 220px at 50% 40%, rgba(0,245,212,0.16), transparent 70%), radial-gradient(520px 200px at 60% 55%, rgba(185,167,255,0.12), transparent 70%)',
            }}
            animate={{ opacity: [0.32, 0.48, 0.32], scale: [1, 1.03, 1] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />

          <span className="text-white">Real-World Data.</span><br />
          <span className="relative inline-block text-nexaura-primary glow-text-primary">
            <span
              aria-hidden="true"
              className="absolute -inset-x-6 -inset-y-4 -z-10 rounded-full blur-2xl opacity-50"
              style={{ background: 'radial-gradient(circle, rgba(0,245,212,0.18), transparent 65%)' }}
            />
            Verified by AI.
          </span>
          <br />
          <span className="text-white">Powered by </span>
          <span className="text-nexaura-secondary glow-text-secondary">Decentralization.</span>
        </motion.h1>

        <motion.p 
          variants={fadeUp}
          className="font-mono text-sm sm:text-base text-nexaura-text-dim max-w-[650px] mx-auto mb-8 sm:mb-10 min-h-[3rem] tracking-wider leading-[1.7]"
        >
          {typedText}<span className="inline-block w-2 h-4 sm:h-5 bg-nexaura-primary ml-1 align-middle opacity-80" style={{ animation: 'blink 1s step-end infinite' }} />
        </motion.p>

        <motion.div 
          variants={fadeUp}
          className="flex flex-col sm:flex-row items-center justify-center gap-6"
        >
          {/* Primary CTA */}
          <button className="btn-primary group flex items-center justify-center gap-3 w-full sm:w-auto px-6 py-3 sm:px-8 sm:py-3.5 hover:shadow-[0_0_30px_rgba(0,245,212,0.4)] transition-all duration-300">
            <Database className="w-4 h-4" />
            Start Contributing Data
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
          
          {/* Secondary CTA */}
          <button className="btn-secondary group flex items-center justify-center gap-3 w-full sm:w-auto px-6 py-3 sm:px-8 sm:py-3.5 hover:shadow-[0_0_30px_rgba(185,167,255,0.4)] transition-all duration-300">
            <Play className="w-4 h-4 fill-current" />
            View Live Data
          </button>

          {/* Tertiary CTA */}
          <button className="btn-outline flex items-center justify-center gap-3 w-full sm:w-auto px-6 py-3 sm:px-8 sm:py-3.5 hover:text-white transition-all duration-300">
            <Globe className="w-4 h-4" />
            Explore Network
          </button>
        </motion.div>
      </motion.div>

        {/* Stats bar */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 1.0, duration: 0.8 }}
          className="mt-16 sm:mt-24 w-full border-t border-nexaura-border/20 bg-nexaura-dark/30 backdrop-blur-md"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 divide-x divide-nexaura-border/0 md:divide-nexaura-border/20">
              {[{ value: '12,847', label: 'Active Nodes' }, { value: '847K+', label: 'Daily Data' }, { value: '99.97%', label: 'Network Uptime' }, { value: '42ms', label: 'Avg Latency' }].map((stat, i) => (
                <div key={stat.label} className={`text-center group ${i % 2 !== 0 ? 'border-l border-nexaura-border/20 md:border-none pl-6 sm:pl-0' : ''}`}>
                  <div className="font-display text-xl sm:text-2xl text-nexaura-text font-semibold mb-1 group-hover:text-nexaura-primary transition-colors duration-300">{stat.value}</div>
                  <div className="font-mono text-[9px] sm:text-[10px] text-nexaura-text-dim uppercase tracking-[0.15em] opacity-80">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        transition={{ delay: 2, duration: 1 }} 
        className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 z-10"
      >
        <motion.div 
          animate={{ y: [0, 10, 0] }} 
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }} 
          className="flex flex-col items-center gap-3 cursor-pointer"
        >
          <span className="font-mono text-[9px] text-nexaura-text-dim uppercase tracking-widest-plus opacity-70">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-nexaura-primary/50 to-transparent" />
        </motion.div>
      </motion.div>
    </section>
  )
}
