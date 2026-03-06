interface RateLimitConfig {
  maxRequests: number
  windowMs: number
}

interface RateLimitEntry {
  count: number
  resetAt: number
}

interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfterMs?: number
}

export class RateLimiter {
  private store = new Map<string, RateLimitEntry>()
  private config: RateLimitConfig

  constructor(config: RateLimitConfig) {
    this.config = config
  }

  check(key: string): RateLimitResult {
    const now = Date.now()
    const entry = this.store.get(key)

    if (entry && now >= entry.resetAt) {
      this.store.delete(key)
    }

    const current = this.store.get(key)

    if (!current) {
      this.store.set(key, { count: 1, resetAt: now + this.config.windowMs })
      return { allowed: true, remaining: this.config.maxRequests - 1 }
    }

    if (current.count >= this.config.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterMs: current.resetAt - now,
      }
    }

    current.count++
    return { allowed: true, remaining: this.config.maxRequests - current.count }
  }
}

export const uploadLimiter = new RateLimiter({
  maxRequests: 10,
  windowMs: 60 * 60 * 1000,
})

export const paymentLimiter = new RateLimiter({
  maxRequests: 20,
  windowMs: 60 * 60 * 1000,
})
