'use client'

import { motion, type HTMLMotionProps } from 'framer-motion'
import { type ReactNode } from 'react'

interface PaperCardProps extends HTMLMotionProps<'div'> {
  children: ReactNode
  className?: string
}

export function PaperCard({ children, className = '', ...props }: PaperCardProps) {
  return (
    <motion.div
      className={`paper-texture rounded-lg border border-charcoal/10 bg-white/70 p-6 shadow-sm backdrop-blur-sm ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      {...props}
    >
      <div className="relative z-10">{children}</div>
    </motion.div>
  )
}
