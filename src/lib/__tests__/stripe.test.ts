import { describe, it, expect, vi, beforeEach } from 'vitest'

describe('stripe helper', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('throws if STRIPE_SECRET_KEY is not set', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', '')
    await expect(() => import('../stripe')).rejects.toThrow('STRIPE_SECRET_KEY is not set')
  })

  it('exports a stripe instance when STRIPE_SECRET_KEY is set', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_fake_key_123')
    const mod = await import('../stripe')
    expect(mod.stripe).toBeDefined()
  })
})
