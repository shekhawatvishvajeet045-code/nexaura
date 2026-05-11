import { motion } from 'framer-motion'
import { ShieldCheck, Zap, Globe, Users } from 'lucide-react'
import { fadeUp, staggerContainer } from '../../lib/motion'

const partners = [
  { name: 'Solana', logo: 'https://cryptologos.cc/logos/solana-sol-logo.png?v=024' },
  { name: 'Chainlink', logo: 'https://cryptologos.cc/logos/chainlink-link-logo.png?v=024' },
  { name: 'Filecoin', logo: 'https://cryptologos.cc/logos/filecoin-fil-logo.png?v=024' },
  { name: 'Helium', logo: 'https://cryptologos.cc/logos/helium-hnt-logo.png?v=024' },
]

export default function TrustSection() {
  return (
    <section className="relative py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div 
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="flex flex-col items-center"
        >
          <motion.div variants={fadeUp} className="flex items-center gap-4 mb-12">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-nexaura-primary/50" />
            <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-nexaura-text-dim">Ecosystem Partners</span>
            <div className="h-px w-12 bg-gradient-to-l from-transparent to-nexaura-primary/50" />
          </motion.div>

          <motion.div 
            variants={fadeUp}
            className="flex flex-wrap justify-center items-center gap-12 md:gap-20 opacity-40 grayscale hover:grayscale-0 transition-all duration-700"
          >
            {partners.map((partner) => (
              <img 
                key={partner.name} 
                src={partner.logo} 
                alt={partner.name} 
                className="h-8 md:h-10 w-auto object-contain hover:scale-110 transition-transform duration-300" 
              />
            ))}
          </motion.div>

          <motion.div 
            variants={fadeUp}
            className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 w-full"
          >
            {[
              { icon: ShieldCheck, label: 'Built on Solana', desc: 'Leveraging high-throughput L1 for sub-second data finality.' },
              { icon: Globe, label: 'Global Node Proof', desc: '12,847+ active nodes verifying environmental integrity.' },
              { icon: Zap, label: 'Real-time Metrics', desc: 'Sub-42ms latency for spatial intelligence delivery.' },
            ].map((item) => (
              <div key={item.label} className="p-8 rounded-2xl bg-nexaura-dark/20 border border-white/5 hover:border-nexaura-primary/20 transition-colors group">
                <item.icon className="w-6 h-6 text-nexaura-primary mb-6 group-hover:scale-110 transition-transform" />
                <h4 className="text-white font-medium mb-2">{item.label}</h4>
                <p className="text-xs text-nexaura-text-dim leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
