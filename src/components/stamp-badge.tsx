'use client'

import { motion } from 'framer-motion'

interface StampBadgeProps {
  text: string
  variant?: 'teal' | 'burnt' | 'red' | 'green'
  animate?: boolean
}

const variantStyles = {
  teal: 'text-teal border-teal',
  burnt: 'text-burnt border-burnt',
  red: 'text-red-600 border-red-600',
  green: 'text-green-700 border-green-700',
}

export function StampBadge({ text, variant = 'teal', animate = false }: StampBadgeProps) {
  if (animate) {
    return (
      <motion.span
        className={`stamp ${variantStyles[variant]}`}
        initial={{ scale: 2, opacity: 0, rotate: -12 }}
        animate={{ scale: 1, opacity: 0.85, rotate: -3 }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
      >
        {text}
      </motion.span>
    )
  }

  return (
    <span className={`stamp ${variantStyles[variant]}`}>
      {text}
    </span>
  )
}
