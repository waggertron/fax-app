import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

// Mock stripe before importing the route
vi.mock('@/lib/stripe', () => ({
  stripe: {
    paymentIntents: {
      create: vi.fn(),
    },
  },
}))

// Mock rate limiter
vi.mock('@/lib/rate-limit', () => ({
  paymentLimiter: {
    check: vi.fn(),
  },
}))

import { POST } from '../route'
import { stripe } from '@/lib/stripe'
import { paymentLimiter } from '@/lib/rate-limit'

function makeRequest(body: Record<string, unknown>, ip = '127.0.0.1'): NextRequest {
  return new NextRequest('http://localhost/api/payment', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': ip,
    },
    body: JSON.stringify(body),
  })
}

const validBody = {
  pageCount: 3,
  hasCoverPage: true,
  email: 'test@example.com',
  fileId: 'file-123',
  faxNumber: '+15551234567',
}

describe('POST /api/payment', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(paymentLimiter.check).mockReturnValue({ allowed: true, remaining: 19 })
    vi.mocked(stripe.paymentIntents.create).mockResolvedValue({
      client_secret: 'pi_secret_test',
    } as ReturnType<typeof stripe.paymentIntents.create> extends Promise<infer T> ? T : never)
  })

  it('returns 429 when rate limited', async () => {
    vi.mocked(paymentLimiter.check).mockReturnValue({
      allowed: false,
      remaining: 0,
      retryAfterMs: 30000,
    })

    const res = await POST(makeRequest(validBody))
    expect(res.status).toBe(429)
    const json = await res.json()
    expect(json.error).toContain('Too many payment attempts')
    expect(res.headers.get('Retry-After')).toBe('30')
  })

  it('returns 400 when pageCount is missing', async () => {
    const res = await POST(makeRequest({ ...validBody, pageCount: undefined }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Missing required fields')
  })

  it('returns 400 when email is missing', async () => {
    const res = await POST(makeRequest({ ...validBody, email: undefined }))
    expect(res.status).toBe(400)
  })

  it('returns 400 when fileId is missing', async () => {
    const res = await POST(makeRequest({ ...validBody, fileId: undefined }))
    expect(res.status).toBe(400)
  })

  it('returns 400 when faxNumber is missing', async () => {
    const res = await POST(makeRequest({ ...validBody, faxNumber: undefined }))
    expect(res.status).toBe(400)
  })

  it('creates a payment intent with correct amount and metadata', async () => {
    const res = await POST(makeRequest(validBody))
    expect(res.status).toBe(200)

    expect(stripe.paymentIntents.create).toHaveBeenCalledWith({
      amount: 279, // base $1.99 (199) + 4 pages * $0.20 (80) = 279
      currency: 'usd',
      receipt_email: 'test@example.com',
      metadata: {
        fileId: 'file-123',
        faxNumber: '+15551234567',
        pageCount: '3',
        hasCoverPage: 'true',
      },
    })
  })

  it('returns clientSecret and price breakdown', async () => {
    const res = await POST(makeRequest(validBody))
    const json = await res.json()

    expect(json.clientSecret).toBe('pi_secret_test')
    expect(json.amount).toBe(279)
    expect(json.breakdown).toEqual({
      baseFee: 199,
      pageFee: 80,
      pageCount: 3,
      totalPages: 4,
      total: 279,
    })
  })

  it('calculates correctly without cover page', async () => {
    const res = await POST(makeRequest({ ...validBody, hasCoverPage: false }))
    const json = await res.json()

    // 3 pages, no cover: base $1.99 (199) + 3 * $0.20 (60) = 259
    expect(json.amount).toBe(259)
    expect(json.breakdown.totalPages).toBe(3)
  })

  it('uses x-forwarded-for IP for rate limiting', async () => {
    await POST(makeRequest(validBody, '10.0.0.1'))
    expect(paymentLimiter.check).toHaveBeenCalledWith('10.0.0.1')
  })

  it('uses "unknown" when no IP header', async () => {
    const req = new NextRequest('http://localhost/api/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validBody),
    })
    await POST(req)
    expect(paymentLimiter.check).toHaveBeenCalledWith('unknown')
  })
})
