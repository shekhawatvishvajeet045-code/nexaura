import ParticleCanvas from './components/ParticleCanvas'
import Navbar from './components/Navbar'
import HeroSection from './components/sections/HeroSection'
import { motion } from 'framer-motion'
import CursorGlow from './components/CursorGlow'
import { fadeUp, transitionSmooth } from './lib/motion'

import HowItWorksSection from './components/sections/HowItWorksSection'
import DePINPipelineSection from './components/sections/DePINPipelineSection'
import UseCasesSection from './components/sections/UseCasesSection'
import TokenEconomySection from './components/sections/TokenEconomySection'
import TrustSection from './components/sections/TrustSection'
import FooterSection from './components/sections/FooterSection'

function SectionDivider({ label }: { label?: string }) {
  return (
    <div className="relative py-12 overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-full max-w-4xl px-8 flex items-center gap-6">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-nexaura-primary/10 to-transparent" />
          {label && (
            <motion.span 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="font-mono text-[9px] uppercase tracking-[0.3em] text-nexaura-text-dim whitespace-nowrap"
            >
              {label}
            </motion.span>
          )}
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-nexaura-secondary/10 to-transparent" />
        </div>
      </div>
    </div>
  )
}

function SectionReveal({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={fadeUp}
      initial="initial"
      whileInView="animate"
      viewport={{ once: true, margin: '-10%' }}
      transition={transitionSmooth}
    >
      {children}
    </motion.div>
  )
}

export default function App() {
  return (
    <div className="relative min-h-screen bg-nexaura-black text-nexaura-text overflow-x-hidden selection:bg-nexaura-primary/20 selection:text-nexaura-primary">
      {/* Visual Infrastructure */}
      <div className="noise-overlay" aria-hidden="true" />
      <div className="ambient-depth" aria-hidden="true" />
      <CursorGlow />
      <ParticleCanvas />

      {/* Navigation */}
      <Navbar />

      {/* Page sections */}
      <main className="relative z-10">
        <HeroSection />

        <SectionDivider label="How it works" />
        <SectionReveal>
          <HowItWorksSection />
        </SectionReveal>

        <SectionDivider label="Process Pipeline" />
        <SectionReveal>
          <DePINPipelineSection />
        </SectionReveal>

        <SectionDivider label="What this enables" />
        <SectionReveal>
          <UseCasesSection />
        </SectionReveal>

        <SectionDivider label="Why it matters" />
        <SectionReveal>
          <TokenEconomySection />
        </SectionReveal>

        <TrustSection />
      </main>

      <FooterSection />
    </div>
  )
}
