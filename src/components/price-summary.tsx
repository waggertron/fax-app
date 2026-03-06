'use client'

import { motion } from 'framer-motion'
import { calculatePrice, formatPrice } from '@/lib/pricing'

interface PriceSummaryProps {
  pageCount: number
  hasCoverPage: boolean
}

const lineVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.15, duration: 0.3 },
  }),
}

export function PriceSummary({ pageCount, hasCoverPage }: PriceSummaryProps) {
  const price = calculatePrice(pageCount, hasCoverPage)

  const pageLabel = hasCoverPage ? `${pageCount} + cover` : `${pageCount} pages`

  return (
    <div className="font-typewriter text-sm text-charcoal">
      {/* Receipt header */}
      <motion.div
        className="mb-2 border-b border-dashed border-charcoal/20 pb-2 text-center text-xs tracking-widest text-charcoal/50 uppercase"
        initial="hidden"
        animate="visible"
        custom={0}
        variants={lineVariants}
      >
        Price Breakdown
      </motion.div>

      {/* Line items */}
      <div className="space-y-1">
        <motion.div
          className="flex justify-between"
          initial="hidden"
          animate="visible"
          custom={1}
          variants={lineVariants}
        >
          <span>Base fee</span>
          <span>{formatPrice(price.baseFee)}</span>
        </motion.div>

        <motion.div
          className="flex justify-between"
          initial="hidden"
          animate="visible"
          custom={2}
          variants={lineVariants}
        >
          <span>{pageLabel}</span>
          <span>{formatPrice(price.pageFee)}</span>
        </motion.div>
      </div>

      {/* Total */}
      <motion.div
        className="mt-2 flex justify-between border-t border-dashed border-charcoal/20 pt-2 font-bold"
        initial="hidden"
        animate="visible"
        custom={3}
        variants={lineVariants}
      >
        <span>Total</span>
        <span>{formatPrice(price.total)}</span>
      </motion.div>
    </div>
  )
}
