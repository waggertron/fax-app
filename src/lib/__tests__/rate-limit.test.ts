import { describe, it, expect, beforeEach } from 'vitest'
import { RateLimiter } from '../rate-limit'

describe('RateLimiter', () => {
  let limiter: RateLimiter

  beforeEach(() => {
    limiter = new RateLimiter({ maxRequests: 3, windowMs: 1000 })
  })

  it('allows requests under the limit', () => {
    expect(limiter.check('ip-1')).toEqual({ allowed: true, remaining: 2 })
    expect(limiter.check('ip-1')).toEqual({ allowed: true, remaining: 1 })
    expect(limiter.check('ip-1')).toEqual({ allowed: true, remaining: 0 })
  })

  it('blocks requests over the limit', () => {
    limiter.check('ip-1')
    limiter.check('ip-1')
    limiter.check('ip-1')
    const result = limiter.check('ip-1')
    expect(result.allowed).toBe(false)
    expect(result.retryAfterMs).toBeGreaterThan(0)
  })

  it('tracks different IPs separately', () => {
    limiter.check('ip-1')
    limiter.check('ip-1')
    limiter.check('ip-1')
    expect(limiter.check('ip-1').allowed).toBe(false)
    expect(limiter.check('ip-2').allowed).toBe(true)
  })

  it('resets after window expires', async () => {
    const fastLimiter = new RateLimiter({ maxRequests: 1, windowMs: 50 })
    fastLimiter.check('ip-1')
    expect(fastLimiter.check('ip-1').allowed).toBe(false)
    await new Promise((r) => setTimeout(r, 60))
    expect(fastLimiter.check('ip-1').allowed).toBe(true)
  })
})
