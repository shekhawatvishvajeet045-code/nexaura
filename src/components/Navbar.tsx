import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import Logo from './Logo'
const navLinks = [
  { label: 'Network', href: '#live-data' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'DePIN', href: '#depin' },
  { label: 'Use Cases', href: '#use-cases' },
  { label: 'Token', href: '#token' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-nexaura-black/60 backdrop-blur-3xl border-b border-nexaura-border'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-8 py-5 flex items-center justify-between">
          {/* Logo */}
          <a href="#" className="flex items-center group scale-[0.6] origin-left sm:scale-75">
            <Logo />
          </a>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-10">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="font-mono text-xs uppercase tracking-widest-plus text-nexaura-text-dim hover:text-nexaura-primary transition-colors duration-300 relative group"
              >
                {link.label}
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-[2px] rounded-full bg-nexaura-primary/50 group-hover:w-full transition-all duration-300" />
              </a>
            ))}
          </div>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-5">
            <button className="font-mono text-xs tracking-widest-plus text-nexaura-text-dim hover:text-nexaura-text transition-colors">Docs</button>
            <button className="btn-primary text-xs tracking-widest-plus">Launch App</button>
          </div>

          {/* Mobile Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-nexaura-primary p-2 focus:outline-none"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ type: 'spring', stiffness: 200, damping: 25 }}
            className="fixed inset-0 z-40 bg-nexaura-black/95 backdrop-blur-3xl pt-24 px-8"
          >
            <div className="flex flex-col gap-8">
              {navLinks.map((link, i) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1, type: 'spring', stiffness: 200, damping: 20 }}
                  onClick={() => setMobileOpen(false)}
                  className="font-mono text-sm uppercase tracking-widest-plus text-nexaura-text-dim hover:text-nexaura-primary transition-colors py-4 border-b border-nexaura-border"
                >
                  <span className="text-nexaura-primary mr-4 opacity-50">0{i + 1}</span>
                  {link.label}
                </motion.a>
              ))}
              <div className="flex flex-col gap-4 mt-8">
                <button className="btn-outline text-sm py-4">Documentation</button>
                <button className="btn-primary text-sm py-4">Launch App</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
