import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useRef } from 'react'
import {
  Radio, BrainCircuit, Link, Globe,
  Zap, Shield, Database,
  ArrowRight, ArrowDown
} from 'lucide-react'
import { fadeUp, staggerContainer, transitionSmooth } from '../../lib/motion'

/* ─────────────────────────────────────────────
 * PIPELINE DATA — the core 4-node system flow
 * ──────────────────────────────────────────── */
const pipelineNodes = [
  {
    id: 'sensor',
    label: 'IoT Sensors',
    sublabel: 'Collect',
    icon: Radio,
    color: '#00F5D4',
    stat: '12.8K',
    statLabel: 'Active Nodes',
    desc: 'Environmental sensors capture air quality, noise, temperature & pollution data in real-time.',
  },
  {
    id: 'ai',
    label: 'AI Engine',
    sublabel: 'Verify',
    icon: BrainCircuit,
    color: '#B9A7FF',
    stat: '99.97%',
    statLabel: 'Accuracy',
    desc: 'Machine learning models validate data integrity and filter anomalies autonomously.',
  },
  {
    id: 'chain',
    label: 'Blockchain',
    sublabel: 'Secure',
    icon: Link,
    color: '#00F5D4',
    stat: '2.8M+',
    statLabel: 'Records Sealed',
    desc: 'Verified intelligence is immutably committed to a decentralized ledger.',
  },
  {
    id: 'api',
    label: 'API Gateway',
    sublabel: 'Monetize',
    icon: Globe,
    color: '#B9A7FF',
    stat: '42ms',
    statLabel: 'Avg Latency',
    desc: 'Enterprise-grade REST & GraphQL endpoints deliver spatial intelligence globally.',
  },
]

/* ─────────────────────────────────────────────
 * CONNECTOR LINE — The animated SVG pipeline
 * Desktop: horizontal line connecting nodes
 * ──────────────────────────────────────────── */
function PipelineConnector({ index, color }: { index: number; color: string }) {
  return (
    <div className="hidden lg:flex items-center justify-center mx-[-16px] z-0">
      <div className="relative w-20 h-px flex items-center overflow-hidden">
        <div className="absolute inset-0 rounded-full" style={{ background: `linear-gradient(90deg, ${color}18, ${pipelineNodes[index + 1]?.color || color}18)` }} />
        
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ background: `linear-gradient(90deg, transparent, ${color}70, transparent)` }}
          initial={{ x: '-100%' }}
          whileInView={{ x: '100%' }}
          viewport={{ once: false }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        />
        
        <motion.div
          className="absolute w-2.5 h-2.5 rounded-full"
          style={{ background: color, boxShadow: `0 0 10px ${color}` }}
          initial={{ left: '-10px', opacity: 0 }}
          whileInView={{ left: '100%', opacity: [0, 1, 1, 0] }}
          viewport={{ once: false }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        />
      </div>
    </div>
  )
}

function PipelineNode({ node, index }: { node: typeof pipelineNodes[0]; index: number }) {
  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -5 }}
      className="relative group z-10 flex flex-col items-center text-center p-7 md:p-9 transition-all duration-300"
    >
      <div className="absolute -inset-2 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none blur-2xl"
        style={{ background: `radial-gradient(circle, ${node.color}10, transparent 70%)` }} />
      
      <div className="absolute inset-0 rounded-2xl bg-nexaura-dark/20 border border-white/5 group-hover:border-white/10 transition-colors duration-300" />

      <div className="relative z-10 flex flex-col items-center">
        <div className="absolute -top-4 right-0 font-display text-4xl font-bold opacity-[0.03] text-white select-none">
          0{index + 1}
        </div>

        <motion.div 
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-full mb-6 flex items-center justify-center relative"
          style={{ background: `${node.color}15`, border: `1px solid ${node.color}30`, boxShadow: `0 0 30px ${node.color}20` }}
          whileHover={{ scale: 1.05, boxShadow: `0 0 50px ${node.color}40` }}
        >
          <div className="absolute inset-0 rounded-full blur-md opacity-30" style={{ background: node.color }} />
          <node.icon className="w-6 h-6 sm:w-8 sm:h-8 relative z-10" style={{ color: node.color }} />
        </motion.div>

        <h4 className="font-sans text-base lg:text-lg font-semibold text-white mb-1 tracking-wide">{node.label}</h4>
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] mb-4" style={{ color: node.color }}>
          {node.sublabel}
        </div>
        <p className="text-[12px] text-nexaura-text-dim leading-[1.8] mb-6 max-w-[200px]">
          {node.desc}
        </p>

        <div className="w-full flex items-center justify-between pt-4 border-t border-white/5 mt-auto">
          <span className="font-display text-lg sm:text-xl font-medium" style={{ color: node.color }}>
            {node.stat}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-wider text-nexaura-text-dim">
            {node.statLabel}
          </span>
        </div>
      </div>
    </motion.div>
  )
}

function MobilePipelineFlow() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"]
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div ref={containerRef} className="lg:hidden flex flex-col items-center relative py-10">
      {/* Background line */}
      <div className="absolute top-0 bottom-0 w-px bg-white/5 left-1/2 -translate-x-1/2" />
      
      {/* Animated progress line */}
      <motion.div 
        className="absolute top-0 w-[2px] bg-nexaura-primary origin-top left-1/2 -translate-x-1/2 shadow-[0_0_15px_rgba(0,245,212,0.5)]"
        style={{ scaleY }}
      />

      {pipelineNodes.map((node, i) => (
        <div key={node.id} className="w-full flex flex-col items-center mb-12 last:mb-0">
          <PipelineNode node={node} index={i} />
          {i < pipelineNodes.length - 1 && (
            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              className="py-4"
            >
              <ArrowDown className="w-5 h-5 text-nexaura-primary/50 animate-bounce" />
            </motion.div>
          )}
        </div>
      ))}
    </div>
  )
}

function DesktopPipelineFlow() {
  return (
    <motion.div 
      variants={staggerContainer}
      initial="initial"
      whileInView="animate"
      viewport={{ once: true, margin: "-100px" }}
      className="hidden lg:grid lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-stretch"
    >
      {pipelineNodes.map((node, i) => (
        <div key={node.id} className="contents">
          <PipelineNode node={node} index={i} />
          {i < pipelineNodes.length - 1 && (
            <PipelineConnector index={i} color={node.color} />
          )}
        </div>
      ))}
    </motion.div>
  )
}

export default function DePINPipelineSection() {
  const sectionRef = useRef<HTMLElement>(null)

  return (
    <section
      ref={sectionRef}
      id="depin"
      className="relative py-32 md:py-40 overflow-hidden"
    >
      {/* ── BACKGROUND LAYERS ── */}
      {/* Animated grid overlay */}
      <div className="absolute inset-0 grid-overlay opacity-[0.06]" />

      {/* Radial ambient glows — positioned behind the pipeline for depth */}
      <div className="absolute top-[20%] left-[10%] w-[500px] h-[500px] rounded-full blur-[180px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(0,245,212,0.06), transparent 70%)' }} />
      <div className="absolute top-[40%] right-[5%] w-[400px] h-[400px] rounded-full blur-[160px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(185,167,255,0.05), transparent 70%)' }} />
      <div className="absolute bottom-[10%] left-[40%] w-[350px] h-[350px] rounded-full blur-[140px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(185,167,255,0.04), transparent 70%)' }} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">

        {/* ── SECTION HEADER ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20 md:mb-28"
        >
          <span className="section-label mb-4 justify-center">DePIN + AI Infrastructure</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-wide mt-3 mb-5 sm:mb-6 leading-snug">
            <span className="text-nexaura-text">Decentralized Physical </span>
            <span className="text-nexaura-primary glow-text-primary">Intelligence</span>
          </h2>
          <p className="font-mono text-xs sm:text-sm text-nexaura-text-dim max-w-2xl mx-auto leading-[1.8] tracking-wider">
            A trustless pipeline converting raw sensor signals into verified,
            monetizable spatial data — powered by DePIN and advanced AI.
          </p>
        </motion.div>



        {/* ── DATA FLOW PIPELINE — The connected centerpiece ── */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          {/* Pipeline label */}
          <div className="flex items-center gap-3 mb-6 sm:mb-8">
            <Database className="w-3.5 h-3.5 text-nexaura-primary opacity-60" />
            <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-widest-plus text-nexaura-text-dim">
              Data Flow Pipeline
            </span>
            <div className="flex-1 h-[1px] bg-gradient-to-r from-nexaura-border/60 to-transparent ml-2" />
          </div>

          {/* Horizontal pipeline (desktop) / Vertical pipeline (mobile) */}
          <DesktopPipelineFlow />
          <MobilePipelineFlow />
        </motion.div>

        {/* ── BOTTOM TRUST INDICATORS ── */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-10 sm:mt-14 pt-6 sm:pt-8 border-t border-nexaura-border/30"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {[
              { icon: Zap, label: 'Trustless Verification', color: '#00F5D4' },
              { icon: Shield, label: 'Cryptographic Proofs', color: '#B9A7FF' },
              { icon: Database, label: 'Immutable Storage', color: '#00F5D4' },
              { icon: Globe, label: 'Global Distribution', color: '#B9A7FF' },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.6 + i * 0.08, duration: 0.5 }}
                className="flex items-center gap-2.5 sm:gap-3 group cursor-default"
              >
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-300"
                  style={{
                    background: `${item.color}08`,
                    border: `1px solid ${item.color}15`,
                  }}
                >
                  <item.icon className="w-3.5 h-3.5 transition-colors duration-300" style={{ color: `${item.color}99` }} />
                </div>
                <span className="font-mono text-[9px] sm:text-[10px] text-nexaura-text-dim uppercase tracking-widest-plus group-hover:text-nexaura-text transition-colors duration-300">
                  {item.label}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </section>
  )
}
