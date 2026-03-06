'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { StampBadge } from '@/components/stamp-badge'

type SendingStatus = 'sending' | 'delivered' | 'failed'

interface SendingAnimationProps {
  status: SendingStatus
  faxId?: string
  errorMessage?: string
}

function SendingState() {
  return (
    <motion.div
      key="sending"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center gap-6 py-8"
    >
      <div className="relative text-6xl">
        <span role="img" aria-label="Fax machine">
          📠
        </span>

        {/* Paper feed animation */}
        <motion.div
          className="absolute -top-4 left-1/2 h-12 w-8 -translate-x-1/2 rounded-sm bg-white shadow-sm"
          initial={{ y: -40, opacity: 0 }}
          animate={{
            y: [-40, 0, -40],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>

      <p className="font-typewriter text-lg uppercase tracking-wider text-teal">
        Transmitting...
      </p>

      {/* Thermal paper progress bar */}
      <div className="h-2 w-48 overflow-hidden rounded-full bg-cream-dark">
        <motion.div
          className="h-full rounded-full bg-teal"
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      </div>

      <p className="font-sans text-sm text-charcoal/60">
        Please hold while your fax is being sent
      </p>
    </motion.div>
  )
}

function DeliveredState({ faxId }: { faxId?: string }) {
  return (
    <motion.div
      key="delivered"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center gap-6 py-8"
    >
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 12, delay: 0.2 }}
      >
        <StampBadge text="Delivered" variant="green" animate />
      </motion.div>

      <motion.p
        className="font-typewriter text-lg text-teal"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        Your fax has been delivered successfully.
      </motion.p>

      {faxId && (
        <motion.p
          className="font-sans text-sm text-charcoal/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          Fax ID: <span className="font-typewriter">{faxId}</span>
        </motion.p>
      )}
    </motion.div>
  )
}

function FailedState({ errorMessage }: { errorMessage?: string }) {
  return (
    <motion.div
      key="failed"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center gap-6 py-8"
    >
      <motion.div
        initial={{ scale: 0, rotate: 10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 12, delay: 0.2 }}
      >
        <StampBadge text="Undeliverable" variant="red" animate />
      </motion.div>

      <motion.p
        className="font-typewriter text-lg text-red-600"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        {errorMessage ?? 'Your fax could not be delivered.'}
      </motion.p>

      <motion.p
        className="font-sans text-sm text-charcoal/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        Please check the fax number and try again.
      </motion.p>
    </motion.div>
  )
}

export function SendingAnimation({
  status,
  faxId,
  errorMessage,
}: SendingAnimationProps) {
  return (
    <AnimatePresence mode="wait">
      {status === 'sending' && <SendingState />}
      {status === 'delivered' && <DeliveredState faxId={faxId} />}
      {status === 'failed' && <FailedState errorMessage={errorMessage} />}
    </AnimatePresence>
  )
}
