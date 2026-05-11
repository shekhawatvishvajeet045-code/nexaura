import { motion } from 'framer-motion'
import { Satellite, BrainCircuit, Coins } from 'lucide-react'
import GlowingCard from '../GlowingCard'
import { howItWorks } from '@/lib/mockData'

const icons = { Satellite, BrainCircuit, Coins }
const stepColors = ['#00F5D4', '#B9A7FF', '#00F5D4']

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative py-32 md:py-40 overflow-hidden">
      <div className="absolute inset-0 grid-overlay opacity-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] sm:w-[600px] lg:w-[800px] h-[300px] sm:h-[400px] bg-nexaura-secondary/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
          
          {/* Left Side: Sticky Content */}
          <div className="lg:col-span-4 lg:sticky lg:top-32 self-start relative">
            {/* Subtle balancing visual (kept minimal to reduce clutter) */}
            <motion.div
              aria-hidden="true"
              className="absolute -inset-x-10 -inset-y-8 -z-10 blur-3xl opacity-60"
              style={{
                background:
                  'radial-gradient(520px 240px at 25% 35%, rgba(0,245,212,0.10), transparent 70%), radial-gradient(540px 260px at 65% 65%, rgba(185,167,255,0.10), transparent 70%)',
              }}
              animate={{ opacity: [0.35, 0.55, 0.35], scale: [1, 1.03, 1] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
              <span className="section-label mb-6">Core Process</span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight mt-4 mb-6 leading-tight text-white">
                How NexAura Operates
              </h2>
              <p className="text-sm sm:text-base text-nexaura-text-dim max-w-sm leading-[1.8] mb-10">
                A frictionless pipeline transforming raw environmental sensor data into verified, monetizable spatial intelligence on-chain.
              </p>
              
              {/* Supporting Element: System Status */}
              <div className="inline-flex flex-col gap-3 p-5 rounded-xl border border-nexaura-border/20 bg-nexaura-dark/20">
                <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-nexaura-text-dim">Pipeline Status</div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-nexaura-primary" />
                  <span className="font-sans text-sm font-medium text-white">All Systems Operational</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Side: Stacked Cards */}
          <div className="lg:col-span-8 flex flex-col gap-6 sm:gap-8">
            {howItWorks.map((step, i) => {
              const Icon = icons[step.icon as keyof typeof icons]
              const color = stepColors[i]
              
              return (
                <motion.div key={step.step}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-10%" }}
                  transition={{ duration: 0.4 }}
                >
                  <GlowingCard className="p-10 flex flex-col sm:flex-row gap-8 items-start group hover:scale-[1.01] transition-transform duration-300 bg-nexaura-dark/10" glowColor={color} variant="base">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border border-nexaura-border/10 bg-nexaura-black/30 group-hover:border-opacity-30 transition-colors duration-300">
                      <Icon className="w-5 h-5" style={{ color }} />
                    </div>
                    
                    <div className="flex-1">
                      <div className="font-mono text-[9px] uppercase tracking-[0.15em] opacity-50 mb-2" style={{ color }}>
                        {step.subtitle}
                      </div>
                      <h3 className="text-lg sm:text-xl font-semibold text-white mb-3">
                        {step.title}
                      </h3>
                      <p className="text-sm text-nexaura-text-dim leading-[1.7]">
                        {step.description}
                      </p>
                    </div>
                  </GlowingCard>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
