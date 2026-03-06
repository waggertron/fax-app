'use client'

import { useState } from 'react'
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js'
import { motion } from 'framer-motion'
import { stripePromise } from '@/lib/stripe-client'

interface PaymentFormProps {
  clientSecret: string
  amount: number
  onSuccess: (paymentIntentId: string) => void
  onError: (error: string) => void
}

function PaymentFormInner({
  amount,
  onSuccess,
  onError,
}: Omit<PaymentFormProps, 'clientSecret'>) {
  const stripe = useStripe()
  const elements = useElements()
  const [isProcessing, setIsProcessing] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements) return

    setIsProcessing(true)

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.href,
        },
        redirect: 'if_required',
      })

      if (error) {
        onError(error.message ?? 'Payment failed')
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        onSuccess(paymentIntent.id)
      }
    } catch {
      onError('An unexpected error occurred')
    } finally {
      setIsProcessing(false)
    }
  }

  const formattedAmount = (amount / 100).toFixed(2)

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-lg border border-charcoal/10 bg-white/70 p-4">
        <PaymentElement
          options={{
            layout: 'tabs',
          }}
        />
      </div>

      <motion.button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full rounded-lg bg-burnt px-6 py-3 font-typewriter text-lg font-bold uppercase tracking-wider text-white shadow-md transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        whileHover={!isProcessing ? { scale: 1.02 } : undefined}
        whileTap={!isProcessing ? { scale: 0.98 } : undefined}
      >
        {isProcessing ? 'Processing...' : `Send Fax — $${formattedAmount}`}
      </motion.button>
    </form>
  )
}

export function PaymentForm({
  clientSecret,
  amount,
  onSuccess,
  onError,
}: PaymentFormProps) {
  if (!stripePromise) {
    return (
      <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-center font-typewriter text-red-600">
        Payment system unavailable. Please try again later.
      </div>
    )
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: {
          theme: 'flat',
          variables: {
            colorPrimary: '#1A5C5E',
            colorBackground: '#F5F0E8',
            colorText: '#2A2A2A',
            colorDanger: '#dc2626',
            fontFamily: 'Inter, system-ui, sans-serif',
            borderRadius: '8px',
            spacingUnit: '4px',
          },
          rules: {
            '.Input': {
              border: '1px solid #2A2A2A1A',
              boxShadow: 'none',
            },
            '.Input:focus': {
              border: '1px solid #1A5C5E',
              boxShadow: '0 0 0 1px #1A5C5E',
            },
            '.Label': {
              fontWeight: '500',
            },
          },
        },
      }}
    >
      <PaymentFormInner
        amount={amount}
        onSuccess={onSuccess}
        onError={onError}
      />
    </Elements>
  )
}
