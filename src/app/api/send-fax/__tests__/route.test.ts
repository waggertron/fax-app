import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

// Mock stripe
vi.mock('@/lib/stripe', () => ({
  stripe: {
    paymentIntents: {
      retrieve: vi.fn(),
    },
  },
}))

// Mock phaxio
vi.mock('@/lib/phaxio', () => ({
  sendFax: vi.fn(),
}))

// Mock file-storage
vi.mock('@/lib/file-storage', () => ({
  getFilePath: vi.fn(),
  deleteFile: vi.fn(),
}))

import { POST } from '../route'
import { stripe } from '@/lib/stripe'
import { sendFax } from '@/lib/phaxio'
import { getFilePath, deleteFile } from '@/lib/file-storage'

function makeRequest(body: Record<string, unknown>): NextRequest {
  return new NextRequest('http://localhost/api/send-fax', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

const validBody = {
  paymentIntentId: 'pi_test_123',
  coverPage: {
    to: 'John Doe',
    from: 'Jane Smith',
    subject: 'Test Fax',
    message: 'Hello, this is a test fax.',
  },
}

const validPaymentIntent = {
  status: 'succeeded',
  amount: 279, // base 199 + 4 pages * 20 = 279
  metadata: {
    fileId: 'file-123',
    faxNumber: '+15551234567',
    pageCount: '3',
    hasCoverPage: 'true',
  },
}

describe('POST /api/send-fax', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(stripe.paymentIntents.retrieve).mockResolvedValue(
      validPaymentIntent as ReturnType<typeof stripe.paymentIntents.retrieve> extends Promise<infer T> ? T : never
    )
    vi.mocked(getFilePath).mockReturnValue('/tmp/faxapp-uploads/file-123.pdf')
    vi.mocked(sendFax).mockResolvedValue({
      success: true,
      message: 'Fax queued',
      data: { id: 99999 },
    })
  })

  it('returns 400 when paymentIntentId is missing', async () => {
    const res = await POST(makeRequest({}))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Missing payment intent ID')
  })

  it('returns 400 when payment has not succeeded', async () => {
    vi.mocked(stripe.paymentIntents.retrieve).mockResolvedValue({
      ...validPaymentIntent,
      status: 'requires_payment_method',
    } as ReturnType<typeof stripe.paymentIntents.retrieve> extends Promise<infer T> ? T : never)

    const res = await POST(makeRequest(validBody))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Payment not confirmed')
  })

  it('returns 400 when payment amount does not match expected price (tampering detection)', async () => {
    vi.mocked(stripe.paymentIntents.retrieve).mockResolvedValue({
      ...validPaymentIntent,
      amount: 100, // Tampered amount - should be 279
    } as ReturnType<typeof stripe.paymentIntents.retrieve> extends Promise<infer T> ? T : never)

    const res = await POST(makeRequest(validBody))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toContain('Payment amount mismatch')
  })

  it('returns 404 when file is not found', async () => {
    vi.mocked(getFilePath).mockReturnValue(null)

    const res = await POST(makeRequest(validBody))
    expect(res.status).toBe(404)
    const json = await res.json()
    expect(json.error).toBe('File not found or expired')
  })

  it('sends fax with correct parameters including cover page', async () => {
    const res = await POST(makeRequest(validBody))
    expect(res.status).toBe(200)

    expect(sendFax).toHaveBeenCalledWith({
      to: '+15551234567',
      filePath: '/tmp/faxapp-uploads/file-123.pdf',
      coverPageText: 'To: John Doe\nFrom: Jane Smith\nSubject: Test Fax\n\nHello, this is a test fax.',
    })
  })

  it('sends fax without cover page text when no coverPage provided', async () => {
    const res = await POST(makeRequest({ paymentIntentId: 'pi_test_123' }))
    expect(res.status).toBe(200)

    expect(sendFax).toHaveBeenCalledWith({
      to: '+15551234567',
      filePath: '/tmp/faxapp-uploads/file-123.pdf',
      coverPageText: undefined,
    })
  })

  it('returns faxId and queued status on success', async () => {
    const res = await POST(makeRequest(validBody))
    const json = await res.json()

    expect(json.faxId).toBe(99999)
    expect(json.status).toBe('queued')
  })

  it('returns 500 when Phaxio returns failure', async () => {
    vi.mocked(sendFax).mockResolvedValue({
      success: false,
      message: 'Invalid fax number',
    })

    const res = await POST(makeRequest(validBody))
    expect(res.status).toBe(500)
    const json = await res.json()
    expect(json.error).toBe('Invalid fax number')
  })

  it('schedules file cleanup after successful send', async () => {
    vi.useFakeTimers()

    await POST(makeRequest(validBody))

    expect(deleteFile).not.toHaveBeenCalled()
    vi.advanceTimersByTime(5000)
    expect(deleteFile).toHaveBeenCalledWith('file-123')

    vi.useRealTimers()
  })

  it('sanitizes cover page text fields', async () => {
    const bodyWithHtml = {
      paymentIntentId: 'pi_test_123',
      coverPage: {
        to: '<script>alert("xss")</script>John',
        from: '<b>Jane</b>',
        subject: 'Normal Subject',
        message: '<div>Hello</div>',
      },
    }

    const res = await POST(makeRequest(bodyWithHtml))
    expect(res.status).toBe(200)

    const callArgs = vi.mocked(sendFax).mock.calls[0][0]
    expect(callArgs.coverPageText).not.toContain('<script>')
    expect(callArgs.coverPageText).not.toContain('<b>')
    expect(callArgs.coverPageText).not.toContain('<div>')
  })

  it('verifies price correctly for requests without cover page', async () => {
    vi.mocked(stripe.paymentIntents.retrieve).mockResolvedValue({
      ...validPaymentIntent,
      amount: 259, // base 199 + 3 pages * 20 = 259 (no cover page)
      metadata: {
        ...validPaymentIntent.metadata,
        hasCoverPage: 'false',
      },
    } as ReturnType<typeof stripe.paymentIntents.retrieve> extends Promise<infer T> ? T : never)

    const res = await POST(makeRequest(validBody))
    expect(res.status).toBe(200)
  })

  it('retrieves the payment intent by ID', async () => {
    await POST(makeRequest(validBody))
    expect(stripe.paymentIntents.retrieve).toHaveBeenCalledWith('pi_test_123')
  })
})
