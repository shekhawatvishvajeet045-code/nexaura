import { motion } from 'framer-motion'
import { cn } from '../lib/utils'

interface SkeletonProps {
  className?: string
}

export default function SkeletonLoader({ className }: SkeletonProps) {
  return (
    <div className={cn("relative overflow-hidden bg-white/5 rounded-lg", className)}>
      <motion.div
        animate={{
          x: ['-100%', '100%'],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
      />
    </div>
  )
}
