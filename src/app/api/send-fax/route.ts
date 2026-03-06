import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { sendFax } from '@/lib/phaxio'
import { getFilePath, deleteFile } from '@/lib/file-storage'
import { calculatePrice } from '@/lib/pricing'
import { sanitizeText } from '@/lib/sanitize'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { paymentIntentId, coverPage } = body

  if (!paymentIntentId) {
    return NextResponse.json({ error: 'Missing payment intent ID' }, { status: 400 })
  }

  // Verify payment was successful
  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

  if (paymentIntent.status !== 'succeeded') {
    return NextResponse.json({ error: 'Payment not confirmed' }, { status: 400 })
  }

  const { fileId, faxNumber, pageCount, hasCoverPage } = paymentIntent.metadata

  // Server-side price verification (Task 10)
  const expectedPrice = calculatePrice(Number(pageCount), hasCoverPage === 'true')
  if (paymentIntent.amount !== expectedPrice.total) {
    return NextResponse.json(
      { error: 'Payment amount mismatch. Possible tampering detected.' },
      { status: 400 }
    )
  }

  const filePath = getFilePath(fileId)
  if (!filePath) {
    return NextResponse.json({ error: 'File not found or expired' }, { status: 404 })
  }

  // Build cover page text with sanitization
  let coverPageText: string | undefined
  if (coverPage) {
    const parts: string[] = []
    if (coverPage.to) parts.push(`To: ${sanitizeText(coverPage.to, 200)}`)
    if (coverPage.from) parts.push(`From: ${sanitizeText(coverPage.from, 200)}`)
    if (coverPage.subject) parts.push(`Subject: ${sanitizeText(coverPage.subject, 200)}`)
    if (coverPage.message) parts.push(`\n${sanitizeText(coverPage.message, 1000)}`)
    coverPageText = parts.join('\n')
  }

  const result = await sendFax({
    to: faxNumber,
    filePath,
    coverPageText,
  })

  if (!result.success) {
    return NextResponse.json({ error: result.message }, { status: 500 })
  }

  // Schedule file cleanup
  setTimeout(() => deleteFile(fileId), 5000)

  return NextResponse.json({
    faxId: result.data?.id,
    status: 'queued',
  })
}
