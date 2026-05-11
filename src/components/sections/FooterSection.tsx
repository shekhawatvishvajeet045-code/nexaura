import { Zap, GitFork, BookOpen, MessageSquare, Radio } from 'lucide-react'

const links = {
  protocol: [
    { label: 'Documentation', href: '#', icon: BookOpen },
    { label: 'GitHub', href: '#', icon: GitFork },
    { label: 'API Reference', href: '#', icon: Radio },
    { label: 'Discord', href: '#', icon: MessageSquare },
  ],
  network: [
    { label: 'Explorer', href: '#' },
    { label: 'Node Setup', href: '#' },
    { label: 'Tokenomics', href: '#' },
    { label: 'Governance', href: '#' },
  ],
  legal: [
    { label: 'Terms of Service', href: '#' },
    { label: 'Privacy Policy', href: '#' },
    { label: 'Data Agreement', href: '#' },
  ]
}

export default function FooterSection() {
  return (
    <footer className="relative bg-[#020202] mt-48 pt-40 sm:pt-48 lg:pt-56 pb-12 sm:pb-16 overflow-hidden">
      {/* Massive Gradient Transition Top Border - End of Journey */}
      <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-nexaura-primary/5 via-transparent to-transparent pointer-events-none opacity-40" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-nexaura-border/40 to-transparent" />
      
      <div className="absolute inset-0 scan-lines opacity-[0.02] pointer-events-none" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Top bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-nexaura-border/20 pb-8 sm:pb-10 mb-16 sm:mb-24 gap-6 sm:gap-8">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-nexaura-primary/5 border border-nexaura-primary/20 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-nexaura-primary/80" />
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-widest text-white/90">
                NEX<span className="text-nexaura-primary/90">AURA</span>
              </div>
              <div className="font-mono text-[8px] sm:text-[9px] text-nexaura-text-dim/80 uppercase tracking-widest-plus mt-0.5">
                Spatial Intelligence Network
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-8 font-mono text-[8px] sm:text-[9px] uppercase tracking-widest-plus">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-nexaura-text-dim/70">STATUS:</span>
              <span className="text-nexaura-primary/90 flex items-center gap-1 sm:gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-nexaura-primary animate-pulse shadow-[0_0_8px_rgba(0,245,212,0.4)]" />
                OPTIMAL
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-nexaura-text-dim/70">VERSION:</span>
              <span className="text-nexaura-secondary/80">1.0.0-rc.4</span>
            </div>
          </div>
        </div>

        {/* Columns */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-12 sm:gap-16 lg:gap-20 mb-16 sm:mb-20 lg:mb-24 font-mono text-xs">
          
          <div className="col-span-2 md:col-span-2">
            <div className="text-white/90 font-display text-sm uppercase tracking-widest mb-6">Our Mission</div>
            <div className="text-nexaura-text-dim leading-loose tracking-wider mb-8 text-[12px] sm:text-[13px]">
              We are building the decentralized spatial intelligence layer for the planet. By converting environmental signals into verified digital assets, we empower humanity to make data-driven decisions for a sustainable future.
            </div>
            <div className="flex gap-4">
              {['Twitter', 'Discord', 'Telegram', 'Github'].map(platform => (
                <a key={platform} href="#" className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center hover:bg-nexaura-primary/20 hover:border-nexaura-primary/50 transition-all group">
                  <span className="sr-only">{platform}</span>
                  <div className="w-1 h-1 rounded-full bg-nexaura-primary opacity-50 group-hover:opacity-100" />
                </a>
              ))}
            </div>
          </div>


          <div>
            <h4 className="text-white/70 font-semibold uppercase tracking-widest-plus mb-6 sm:mb-8 text-[9px] sm:text-[10px] opacity-80">Protocol</h4>
            <ul className="space-y-4 sm:space-y-6">
              {links.protocol.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-[11px] sm:text-xs text-nexaura-text-dim/60 hover:text-nexaura-primary/90 transition-all flex items-center gap-2 group">
                    <link.icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 opacity-40 group-hover:opacity-100 transition-opacity shrink-0" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white/70 font-semibold uppercase tracking-widest-plus mb-6 sm:mb-8 text-[9px] sm:text-[10px] opacity-80">Network</h4>
            <ul className="space-y-4 sm:space-y-6">
              {links.network.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-[11px] sm:text-xs text-nexaura-text-dim/60 hover:text-nexaura-primary/90 transition-all">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white/70 font-semibold uppercase tracking-widest-plus mb-6 sm:mb-8 text-[9px] sm:text-[10px] opacity-80">Legal</h4>
            <ul className="space-y-4 sm:space-y-6">
              {links.legal.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-[11px] sm:text-xs text-nexaura-text-dim/60 hover:text-nexaura-primary/90 transition-all">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-16 sm:mt-24 pt-8 border-t border-nexaura-border/10 flex flex-col md:flex-row items-center justify-between gap-6 text-[10px] text-nexaura-text-dim/40 uppercase tracking-[0.15em]">
          <div>© 2026 NexAura Protocol. All rights reserved.</div>
          <div className="flex items-center gap-2">
            <span>TERMINAL<span className="animate-pulse">_</span></span>
          </div>
        </div>
      </div>
    </footer>
  )
}
