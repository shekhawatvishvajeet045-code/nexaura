import { motion } from 'framer-motion'
import { Users, Database, Coins, TrendingUp, ChevronRight } from 'lucide-react'
import GlowingCard from '../GlowingCard'
import AnimatedCounter from '../AnimatedCounter'
import { tokenomics } from '@/lib/mockData'
import { fadeUp, staggerContainer } from '../../lib/motion'

const flowNodes = [
  { id: 'contrib', label: 'Contributors', sub: 'Submit Data', icon: Users, color: '#00F5D4', value: '35%' },
  { id: 'ai', label: 'Verification', sub: 'AI Engine', icon: Database, color: '#B9A7FF', value: '25%' },
  { id: 'pool', label: 'Rewards Pool', sub: 'Distribution', icon: Coins, color: '#00F5D4', value: '25%' },
  { id: 'stake', label: 'Stakers', sub: 'Governance', icon: TrendingUp, color: '#B9A7FF', value: '15%' },
 ]

export default function TokenEconomySection() {
  return (
    <section id="token" className="relative py-32 md:py-40 overflow-hidden bg-nexaura-black/50">
      <div className="absolute inset-0 grid-overlay opacity-5" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div 
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="text-center mb-20 md:mb-28"
        >
          <motion.span variants={fadeUp} className="section-label mb-6 justify-center">Economic Model</motion.span>
          <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-medium tracking-wide mt-4 mb-8 sm:mb-10 leading-snug">
            <span className="text-nexaura-primary glow-text-primary">$NAURA </span>
            <span className="text-nexaura-text">Token Economy</span>
          </motion.h2>
          <motion.p variants={fadeUp} className="font-mono text-sm sm:text-base text-nexaura-text-dim max-w-3xl mx-auto leading-[1.8] tracking-wider">
            A sustainable cryptographic economy designed to incentivize high-fidelity spatial data contribution while securing the decentralized verification layer.
          </motion.p>
        </motion.div>

        {/* 2. PRIMARY: Stats Row */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }} 
          transition={{ duration: 0.6 }}
          className="mb-16 sm:mb-24 max-w-5xl mx-auto bg-nexaura-dark/30 border border-white/5 rounded-2xl p-8 sm:p-12"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 divide-x divide-nexaura-border/0 md:divide-nexaura-border/10">
            {tokenomics.stats.map((stat, i) => (
              <div key={stat.label} className={`flex flex-col items-center justify-center text-center ${i % 2 !== 0 ? 'border-l border-nexaura-border/10 md:border-none' : ''}`}>
                <div className="font-display text-2xl sm:text-3xl font-semibold text-white/90 mb-2">
                  {stat.prefix}
                  {stat.value.includes('.') 
                    ? <AnimatedCounter target={parseFloat(stat.value)} duration={2000} suffix={stat.suffix} />
                    : <AnimatedCounter target={parseInt(stat.value.replace(/,/g, ''))} duration={2000} suffix={stat.suffix} />}
                </div>
                <div className="font-mono text-[9px] text-nexaura-text-dim uppercase tracking-[0.2em] opacity-70">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* 3. SECONDARY: Utility Flow */}
        <div className="relative max-w-6xl mx-auto mt-14 sm:mt-16">
          <div className="flex items-center gap-3 mb-10">
            <div className="px-3 py-1 rounded-full bg-nexaura-primary/10 border border-nexaura-primary/30 font-mono text-[10px] text-nexaura-primary uppercase tracking-widest font-bold">Token Utility Flow</div>
            <div className="flex-1 h-px bg-gradient-to-r from-nexaura-primary/20 to-transparent" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-stretch relative">
            {flowNodes.map((node, i) => {
              const isLast = i === flowNodes.length - 1;
              return (
                <div key={node.id} className="relative group">
                  <motion.div
                    variants={fadeUp}
                    initial="initial"
                    whileInView="animate"
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="h-full"
                  >
                    <GlowingCard 
                      className="p-8 flex flex-col h-full hover:scale-[1.03] transition-all duration-300 ease-out border-white/5 group-hover:border-white/10" 
                      glowColor={node.color}
                      variant={i === 0 ? "featured" : "base"}
                    >
                      <div className="flex items-center justify-between mb-8">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                          style={{ background: `${node.color}10`, border: `1px solid ${node.color}20` }}>
                          <node.icon className="w-5 h-5" style={{ color: node.color }} />
                        </div>
                        <div className="font-mono text-[10px] font-bold bg-nexaura-dark/40 px-3 py-1.5 rounded-full border border-white/5" style={{ color: node.color }}>{node.value}</div>
                      </div>
                      
                      <div className="font-sans text-lg font-medium text-white/90 mb-2">{node.label}</div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-nexaura-text-dim opacity-70">{node.sub}</div>
                    </GlowingCard>
                  </motion.div>
                  
                  {!isLast && (
                    <div className="hidden md:flex absolute top-1/2 -right-6 -translate-y-1/2 z-20">
                      <ChevronRight className="w-6 h-6 text-nexaura-primary/30 animate-pulse" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>


        {/* 4. Footer Transition */}
        <div className="mt-24 sm:mt-32 w-full max-w-3xl mx-auto h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>
    </section>
  )
}
