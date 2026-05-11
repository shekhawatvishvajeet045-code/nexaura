import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Activity, Volume2, CheckCircle2, Wifi } from 'lucide-react'
import GlowingCard from '../GlowingCard'
import AnimatedCounter from '../AnimatedCounter'
import { aqiData24h, sensorNodes, pollutionWeekly } from '@/lib/mockData'

function MiniLineChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const w = canvas.width = canvas.offsetWidth * 2
    const h = canvas.height = canvas.offsetHeight * 2
    ctx.scale(2, 2)
    const cw = w / 2, ch = h / 2
    const data = aqiData24h.map(d => d.value)
    const max = Math.max(...data) + 10
    const min = Math.min(...data) - 5
    const xStep = cw / (data.length - 1)

    ctx.strokeStyle = 'rgba(255,255,255,0.03)'
    ctx.lineWidth = 0.5
    for (let i = 0; i < 5; i++) {
      const y = (i / 4) * ch
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke()
    }

    const grad = ctx.createLinearGradient(0, 0, 0, ch)
    grad.addColorStop(0, 'rgba(0,245,212,0.15)')
    grad.addColorStop(1, 'rgba(0,245,212,0)')
    ctx.beginPath()
    ctx.moveTo(0, ch)
    data.forEach((v, i) => {
      const x = i * xStep
      const y = ch - ((v - min) / (max - min)) * ch
      if (i === 0) ctx.lineTo(x, y)
      else {
        const px = (i - 1) * xStep
        const py = ch - ((data[i - 1] - min) / (max - min)) * ch
        const cx1 = px + xStep / 2, cx2 = px + xStep / 2
        ctx.bezierCurveTo(cx1, py, cx2, y, x, y)
      }
    })
    ctx.lineTo(cw, ch)
    ctx.fillStyle = grad
    ctx.fill()

    ctx.beginPath()
    data.forEach((v, i) => {
      const x = i * xStep
      const y = ch - ((v - min) / (max - min)) * ch
      if (i === 0) ctx.moveTo(x, y)
      else {
        const px = (i - 1) * xStep
        const py = ch - ((data[i - 1] - min) / (max - min)) * ch
        ctx.bezierCurveTo(px + xStep / 2, py, px + xStep / 2, y, x, y)
      }
    })
    ctx.strokeStyle = '#00F5D4'
    ctx.lineWidth = 2
    ctx.shadowColor = 'rgba(0,245,212,0.4)'
    ctx.shadowBlur = 10
    ctx.stroke()
    ctx.shadowBlur = 0

    const lastX = (data.length - 1) * xStep
    const lastY = ch - ((data[data.length - 1] - min) / (max - min)) * ch
    ctx.beginPath()
    ctx.arc(lastX, lastY, 4, 0, Math.PI * 2)
    ctx.fillStyle = '#00F5D4'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(lastX, lastY, 8, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(0,245,212,0.2)'
    ctx.fill()
  }, [])
  return <canvas ref={canvasRef} className="w-full h-full" style={{ imageRendering: 'auto' }} />
}

function MiniBarChart() {
  const data = pollutionWeekly
  const max = Math.max(...data.map(d => d.pm10))
  return (
    <div className="flex items-end gap-1.5 sm:gap-2 h-full px-2 pb-2">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
          <div className="w-full flex gap-0.5 justify-center" style={{ height: '100%', alignItems: 'flex-end' }}>
            <motion.div initial={{ height: 0 }} whileInView={{ height: `${(d.pm25 / max) * 100}%` }}
              transition={{ delay: i * 0.1, duration: 0.8, type: 'spring' }}
              className="w-1/2 rounded-t-sm" style={{ background: '#00F5D4', opacity: 0.8, minHeight: 2 }} />
            <motion.div initial={{ height: 0 }} whileInView={{ height: `${(d.pm10 / max) * 100}%` }}
              transition={{ delay: i * 0.1 + 0.1, duration: 0.8, type: 'spring' }}
              className="w-1/2 rounded-t-sm" style={{ background: '#B9A7FF', opacity: 0.8, minHeight: 2 }} />
          </div>
          <span className="font-mono text-[8px] sm:text-[9px] text-nexaura-text-dim">{d.zone.split(' ')[1]}</span>
        </div>
      ))}
    </div>
  )
}

function DataGrid() {
  return (
    <div className="relative w-full h-52 sm:h-64 md:h-80 lg:h-[400px] rounded-xl overflow-hidden glass-card">
      <div className="absolute inset-0 grid-overlay-dense opacity-30" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,245,212,0.05),transparent_70%)]" />

      <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 right-4 sm:right-6 h-px bg-nexaura-border" />
      <div className="absolute top-4 sm:top-6 bottom-4 sm:bottom-6 left-4 sm:left-6 w-px bg-nexaura-border" />
      
      {sensorNodes.map((node, i) => (
        <motion.div key={node.id}
          initial={{ opacity: 0, scale: 0 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.08, duration: 0.5, type: 'spring' }}
          viewport={{ once: true }}
          className="absolute group cursor-pointer"
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
        >
          <div className={`relative z-10 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full ${node.status === 'warning' ? 'bg-nexaura-secondary' : 'bg-nexaura-primary'}`}
            style={{ boxShadow: `0 0 12px ${node.status === 'warning' ? '#B9A7FF' : '#00F5D4'}88` }} />
          <div className={`absolute w-6 h-6 sm:w-8 sm:h-8 rounded-full -top-2 -left-2 sm:-top-[11px] sm:-left-[11px] ${node.status === 'warning' ? 'bg-nexaura-secondary' : 'bg-nexaura-primary'} animate-ping opacity-20`}
            style={{ animationDuration: `${3 + i * 0.2}s` }} />
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 hidden group-hover:block z-20">
            <div className="bg-nexaura-dark/90 backdrop-blur-md border border-nexaura-border rounded-lg px-3 py-2 font-mono text-[10px] whitespace-nowrap shadow-xl">
              <div className={node.status === 'warning' ? 'text-nexaura-secondary' : 'text-nexaura-primary'}>{node.id}</div>
              <div className="text-nexaura-text-dim mt-0.5">AQI: <span className="text-nexaura-text">{node.aqi}</span> | {node.type}</div>
            </div>
          </div>
        </motion.div>
      ))}
      <div className="absolute top-3 sm:top-5 left-3 sm:left-5 font-mono text-[9px] sm:text-[10px] text-nexaura-text-dim flex items-center gap-2 tracking-widest-plus">
        <Wifi className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-nexaura-primary opacity-80" /> LIVE SPATIAL GRID
      </div>
    </div>
  )
}

export default function LiveDataSection() {
  return (
    <section id="live-data" className="relative py-32 md:py-40 overflow-hidden">
      <div className="absolute inset-0 grid-overlay opacity-20" />
      <div className="absolute top-0 right-0 w-[400px] sm:w-[600px] lg:w-[800px] h-[400px] sm:h-[600px] lg:h-[800px] bg-nexaura-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[300px] sm:w-[400px] lg:w-[600px] h-[300px] sm:h-[400px] lg:h-[600px] bg-nexaura-secondary/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
          className="text-center mb-20 md:mb-28">
          <span className="section-label justify-center mb-6">Live Network Data</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-wide mt-4 mb-6 sm:mb-8 leading-snug">
            <span className="text-nexaura-text">Spatial </span>
            <span className="text-nexaura-primary glow-text-primary">Intelligence</span>
          </h2>
          <p className="font-mono text-sm sm:text-base text-nexaura-text-dim max-w-3xl mx-auto leading-[1.8] tracking-wider">
            Real-time environmental monitoring across 12,847 active sensor nodes. All spatial data is cryptographically signed and verified by the NexAura AI engine.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 sm:gap-16">
          {/* Main grid */}
          <div className="lg:col-span-2 space-y-8 sm:space-y-12">
            <DataGrid />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
              <GlowingCard className="p-8 md:p-10">
                <div className="flex items-center justify-between mb-6 sm:mb-8">
                  <span className="font-mono text-[9px] sm:text-[10px] text-nexaura-text-dim uppercase tracking-widest-plus">24h AQI Trend</span>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-nexaura-primary animate-pulse" />
                    <span className="font-mono text-[8px] sm:text-[9px] text-nexaura-primary tracking-widest-plus">LIVE</span>
                  </div>
                </div>
                <div className="h-24 sm:h-32"><MiniLineChart /></div>
              </GlowingCard>
              <GlowingCard className="p-8 md:p-10">
                <div className="flex items-center justify-between mb-6 sm:mb-8">
                  <span className="font-mono text-[9px] sm:text-[10px] text-nexaura-text-dim uppercase tracking-widest-plus">Pollution by Zone</span>
                  <div className="flex items-center gap-3 sm:gap-4">
                    <span className="flex items-center gap-1 font-mono text-[8px] sm:text-[9px] text-nexaura-primary"><span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-sm bg-nexaura-primary" />PM2.5</span>
                    <span className="flex items-center gap-1 font-mono text-[8px] sm:text-[9px] text-nexaura-secondary"><span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-sm bg-nexaura-secondary" />PM10</span>
                  </div>
                </div>
                <div className="h-24 sm:h-32"><MiniBarChart /></div>
              </GlowingCard>
            </div>
          </div>

          {/* Stats sidebar */}
          <div className="space-y-6 sm:space-y-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6 sm:gap-8 lg:gap-0">
            <GlowingCard className="p-8 md:p-10" glowColor="#00F5D4">
              <div className="flex items-center gap-4 sm:gap-6 mb-6 sm:mb-8">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-nexaura-primary/10 flex items-center justify-center">
                  <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-nexaura-primary" />
                </div>
                <span className="font-mono text-[10px] sm:text-[11px] text-nexaura-text-dim uppercase tracking-widest-plus">Air Quality Index</span>
              </div>
              <div className="font-display text-4xl sm:text-5xl font-medium text-nexaura-primary glow-text-primary mb-2 sm:mb-3">
                <AnimatedCounter target={42} duration={1500} />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-nexaura-primary shadow-[0_0_8px_rgba(0,245,212,0.6)]" />
                <span className="font-mono text-xs text-nexaura-text">Optimal Quality</span>
              </div>
            </GlowingCard>

            <GlowingCard className="p-8 md:p-10" glowColor="#B9A7FF">
              <div className="flex items-center gap-4 sm:gap-6 mb-6 sm:mb-8">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-nexaura-secondary/10 flex items-center justify-center">
                  <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-nexaura-secondary" />
                </div>
                <span className="font-mono text-[10px] sm:text-[11px] text-nexaura-text-dim uppercase tracking-widest-plus">Noise Level</span>
              </div>
              <div className="font-display text-4xl sm:text-5xl font-medium text-nexaura-secondary glow-text-secondary mb-2 sm:mb-3">
                <AnimatedCounter target={38} duration={1500} suffix=" dB" />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-nexaura-secondary shadow-[0_0_8px_rgba(185,167,255,0.6)]" />
                <span className="font-mono text-xs text-nexaura-text">Below Threshold</span>
              </div>
            </GlowingCard>

            <motion.div whileInView={{ opacity: 1, scale: 1 }} initial={{ opacity: 0, scale: 0.95 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.4 }}
              className="sm:col-span-2 lg:col-span-1 flex items-start gap-6 p-8 md:p-10 rounded-xl border border-nexaura-primary/20 bg-gradient-to-r from-nexaura-primary/5 to-transparent relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-nexaura-primary" />
              <CheckCircle2 className="w-5 h-5 text-nexaura-primary mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="font-mono text-[10px] sm:text-xs text-nexaura-primary font-bold tracking-widest mb-1">VERIFIED INTELLIGENCE</div>
                <div className="text-[11px] sm:text-xs text-nexaura-text-dim leading-relaxed">All active spatial data points are cryptographically verified by the NexAura AI validation layer.</div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
