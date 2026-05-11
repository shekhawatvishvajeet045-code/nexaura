import { motion, AnimatePresence } from 'framer-motion'
import { Building2, Leaf, Home, Shield, Activity, MapPin } from 'lucide-react'
import { useState, useEffect } from 'react'
import GlowingCard from '../GlowingCard'
import { useCases, sensorNodes } from '@/lib/mockData'
import { fadeUp, staggerContainer, transitionSmooth } from '../../lib/motion'

const icons = { Building2, Leaf, Home, Shield }
const colors = [
  'var(--color-nexaura-primary)',
  'var(--color-nexaura-secondary)',
  'var(--color-nexaura-secondary)',
  'var(--color-nexaura-primary)',
]

function SmartCityDashboard() {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const [fluctuation, setFluctuation] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setFluctuation(Math.random() * 2 - 1)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="w-full max-w-[900px] h-[450px] sm:h-[500px] relative overflow-hidden bg-nexaura-dark/30 rounded-3xl border border-white/5 flex items-center justify-center mx-auto mt-[60px] z-0 group/dashboard">
      <div className="absolute inset-0 opacity-10" style={{ background: `radial-gradient(circle at center, var(--color-nexaura-primary), transparent 70%)` }} />
      
      {/* Background Grid */}
      <div className="absolute inset-0 grid-overlay-dense opacity-[0.03]" />

      {/* Connection Lines */}
      <svg className="absolute inset-0 w-full h-full opacity-40 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--color-nexaura-primary)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--color-nexaura-primary)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--color-nexaura-primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {sensorNodes.slice(0, 8).map((node, i) => {
          const nextNode = sensorNodes[(i + 1) % 8]
          return (
            <motion.line
              key={`line-${i}`}
              x1={node.x} y1={node.y} x2={nextNode.x} y2={nextNode.y}
              stroke="url(#lineGrad)" strokeWidth="0.2"
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 2, delay: i * 0.1 }}
            />
          )
        })}
      </svg>

      {/* Nodes */}
      {sensorNodes.map((node) => (
        <div 
          key={node.id}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10"
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
          onMouseEnter={() => setHoveredNode(node.id)}
          onMouseLeave={() => setHoveredNode(null)}
        >
          <motion.div
            animate={{ 
              scale: hoveredNode === node.id ? 1.5 : [1, 1.2, 1],
              opacity: hoveredNode === node.id ? 1 : [0.5, 0.8, 0.5]
            }}
            transition={{ 
              duration: hoveredNode === node.id ? 0.3 : 2 + Math.random() * 2, 
              repeat: hoveredNode === node.id ? 0 : Infinity 
            }}
            className="w-3 h-3 rounded-full flex items-center justify-center"
            style={{ 
              backgroundColor: hoveredNode === node.id ? 'var(--color-nexaura-primary)' : 'rgba(0, 245, 212, 0.4)',
              boxShadow: hoveredNode === node.id ? '0 0 15px var(--color-nexaura-primary)' : '0 0 10px rgba(0, 245, 212, 0.2)'
            }}
          >
            {hoveredNode === node.id && (
              <div className="absolute w-6 h-6 rounded-full border border-nexaura-primary/50 animate-ping" />
            )}
          </motion.div>

          {/* Tooltip */}
          <AnimatePresence>
            {hoveredNode === node.id && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: -45, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                className="absolute left-1/2 -translate-x-1/2 pointer-events-none whitespace-nowrap z-50"
              >
                <div className="bg-nexaura-dark/90 backdrop-blur-md border border-nexaura-primary/30 px-3 py-1.5 rounded-lg shadow-xl shadow-black/50">
                  <div className="flex items-center gap-2 mb-0.5">
                    <Activity className="w-3 h-3 text-nexaura-primary" />
                    <span className="font-mono text-[10px] text-white font-bold">{node.id}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-[9px] text-nexaura-text-dim uppercase tracking-wider">AQI</span>
                    <span className="font-mono text-xs text-nexaura-primary font-bold">{(node.aqi + fluctuation).toFixed(1)}</span>
                  </div>
                </div>
                <div className="w-2 h-2 bg-nexaura-dark/90 border-r border-b border-nexaura-primary/30 rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}

      {/* Dashboard Overlays */}
      <div className="absolute top-6 left-6 flex flex-col gap-2">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          className="bg-black/40 backdrop-blur-md border border-white/5 p-3 rounded-xl"
        >
          <div className="font-mono text-[8px] uppercase tracking-widest text-nexaura-text-dim mb-1">Live Sensors</div>
          <div className="font-display text-xl text-white font-medium">1,248</div>
        </motion.div>
      </div>

      <div className="absolute bottom-6 right-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-3 bg-nexaura-primary/10 backdrop-blur-md border border-nexaura-primary/20 px-4 py-2 rounded-full"
        >
          <MapPin className="w-3.5 h-3.5 text-nexaura-primary animate-pulse" />
          <span className="font-mono text-[10px] text-nexaura-primary uppercase tracking-widest font-bold">San Francisco, CA</span>
        </motion.div>
      </div>
    </div>
  )
}

export default function UseCasesSection() {
  return (
    <section id="use-cases" className="relative mt-[120px] pt-10 pb-32 md:pb-40 overflow-hidden">
      <div className="absolute inset-0 grid-overlay opacity-10" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div 
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="text-center mb-20 md:mb-28"
        >
          <motion.span variants={fadeUp} className="section-label mb-6 justify-center">Enterprise Applications</motion.span>
          <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight mt-4 mb-6 sm:mb-8 leading-snug relative inline-block">
            <span className="text-white/90">Engineered for </span>
            <span className="text-nexaura-primary glow-text-primary">Impact</span>
          </motion.h2>
          
          <motion.div 
            variants={fadeUp}
            className="flex flex-wrap justify-center gap-14 sm:gap-24 mt-12 sm:mt-14"
          >
            {[{ label: 'Daily Queries', val: '12M+' }, { label: 'Data Points', val: '2.4B' }, { label: 'Avg Accuracy', val: '99.9%' }].map(m => (
              <div key={m.label} className="text-center">
                <div className="font-display text-2xl font-medium text-white/90 leading-none">{m.val}</div>
                <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-nexaura-text-dim opacity-70 mt-2">{m.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {useCases.map((uc, i) => {
            const Icon = icons[uc.icon as keyof typeof icons]
            const color = colors[i]
            const isFeatured = i === 0
            
            return (
              <motion.div key={uc.title}
                variants={fadeUp}
                initial="initial"
                whileInView="animate"
                viewport={{ once: true }}
                className={isFeatured ? "lg:col-span-3 mt-20 md:mt-24" : "lg:col-span-1"}
              >
                <GlowingCard 
                  className={`h-full group flex flex-col hover:scale-[1.01] transition-all duration-300 overflow-hidden ${isFeatured ? 'p-8 sm:p-12 items-center text-center' : 'p-6 sm:p-8 cursor-pointer'}`} 
                  glowColor={color} 
                  variant={isFeatured ? "featured" : "base"}
                >
                  {isFeatured ? (
                    <>
                      <div className="flex flex-col items-center max-w-3xl mx-auto z-10 relative">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center border border-nexaura-border/10 bg-nexaura-black/30 mb-6">
                          <Icon className="w-6 h-6" style={{ color }} />
                        </div>
                        <h3 className="text-3xl lg:text-4xl font-medium text-white/90 mb-3 tracking-tight">{uc.title}</h3>
                        <p className="text-sm sm:text-base text-nexaura-text-dim leading-[1.8] mt-4">{uc.description}</p>
                      </div>

                      <SmartCityDashboard />
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between mb-6 sm:mb-8">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-nexaura-border/10 bg-nexaura-black/30 transition-transform duration-300 group-hover:scale-110">
                          <Icon className="w-5 h-5" style={{ color }} />
                        </div>
                        <div className="text-right">
                          <div className="font-display text-xl sm:text-2xl font-medium" style={{ color }}>{uc.stat}</div>
                          <div className="font-mono text-[9px] text-nexaura-text-dim uppercase tracking-[0.15em] mt-1">{uc.statLabel}</div>
                        </div>
                      </div>
                      
                      <div className="flex-1 border-t border-white/5 pt-6 sm:pt-8 mt-auto">
                        <h3 className="text-lg sm:text-xl font-medium text-white/90 mb-2 tracking-tight">{uc.title}</h3>
                        <p className="text-[13px] sm:text-sm text-nexaura-text-dim leading-[1.8]">{uc.description}</p>
                      </div>
                    </>
                  )}
                </GlowingCard>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
