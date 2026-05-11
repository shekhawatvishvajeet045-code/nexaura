export default function Logo() {
  return (
    <div className="flex items-center gap-3">
      {/* 
        This SVG is designed to mimic the overlapping "N" and "A" shape
        with the swoosh as seen in the reference image.
      */}
      <div className="w-10 h-10 sm:w-12 sm:h-12 relative flex-shrink-0">
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00F5D4" />
              <stop offset="100%" stopColor="#0077FF" />
            </linearGradient>
            <linearGradient id="purpleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E0B0FF" />
              <stop offset="100%" stopColor="#8A2BE2" />
            </linearGradient>
            <linearGradient id="swooshGrad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#0077FF" />
              <stop offset="50%" stopColor="#8A2BE2" />
              <stop offset="100%" stopColor="#E0B0FF" />
            </linearGradient>
          </defs>
          
          {/* N Shape - Cyan */}
          <path d="M20 75 L40 25 L55 60" stroke="url(#cyanGrad)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          
          {/* A Shape - Purple */}
          <path d="M45 60 L60 25 L80 75" stroke="url(#purpleGrad)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          
          {/* Central Swoop */}
          <path d="M35 55 Q 55 80, 85 45 Q 90 40, 85 30 Q 75 15, 45 25" fill="none" stroke="url(#swooshGrad)" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00F5D4] to-[#0077FF]">Nex</span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#B9A7FF] to-[#E0B0FF]">Aura</span>
        </h1>
      </div>
    </div>
  )
}
