import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { calculatePrice } from '@/lib/pricing'
import { paymentLimiter } from '@/lib/rate-limit'

export async function POST(request: NextRequest) {
  // Rate limiting
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const rateCheck = paymentLimiter.check(ip)
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: 'Too many payment attempts. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.ceil((rateCheck.retryAfterMs || 0) / 1000)),
        },
      }
    )
  }

  const body = await request.json()
  const { pageCount, hasCoverPage, email, fileId, faxNumber } = body

  if (!pageCount || !email || !fileId || !faxNumber) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const price = calculatePrice(pageCount, hasCoverPage)

  const paymentIntent = await stripe.paymentIntents.create({
    amount: price.total,
    currency: 'usd',
    receipt_email: email,
    metadata: {
      fileId,
      faxNumber,
      pageCount: String(pageCount),
      hasCoverPage: String(hasCoverPage),
    },
  })

  return NextResponse.json({
    clientSecret: paymentIntent.client_secret,
    amount: price.total,
    breakdown: price,
  })
}
