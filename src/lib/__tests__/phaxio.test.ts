import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Mock global fetch
const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

// Mock fs
vi.mock('fs', () => ({
  default: {
    readFileSync: vi.fn(() => Buffer.from('fake-pdf-content')),
  },
}))

describe('phaxio', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    process.env.PHAXIO_API_KEY = 'test-api-key'
    process.env.PHAXIO_API_SECRET = 'test-api-secret'
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  describe('sendFax', () => {
    it('returns failure when PHAXIO_API_KEY is not set', async () => {
      delete process.env.PHAXIO_API_KEY
      const { sendFax } = await import('../phaxio')
      const result = await sendFax({ to: '+15551234567', filePath: '/tmp/test.pdf' })
      expect(result.success).toBe(false)
      expect(result.message).toContain('credentials')
    })

    it('returns failure when PHAXIO_API_SECRET is not set', async () => {
      delete process.env.PHAXIO_API_SECRET
      const { sendFax } = await import('../phaxio')
      const result = await sendFax({ to: '+15551234567', filePath: '/tmp/test.pdf' })
      expect(result.success).toBe(false)
      expect(result.message).toContain('credentials')
    })

    it('sends a fax with correct parameters and returns success', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true, message: 'Fax queued', data: { id: 12345 } }),
      })

      const { sendFax } = await import('../phaxio')
      const result = await sendFax({ to: '+15551234567', filePath: '/tmp/test.pdf' })

      expect(mockFetch).toHaveBeenCalledTimes(1)
      const [url, options] = mockFetch.mock.calls[0]
      expect(url).toBe('https://api.phaxio.com/v2.1/faxes')
      expect(options.method).toBe('POST')
      expect(options.headers.Authorization).toContain('Basic ')
      expect(result.success).toBe(true)
      expect(result.data?.id).toBeDefined()
    })

    it('includes cover page parameters when coverPageText is provided', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true, data: { id: 12345 } }),
      })

      const { sendFax } = await import('../phaxio')
      await sendFax({
        to: '+15551234567',
        filePath: '/tmp/test.pdf',
        coverPageText: 'Test cover page',
      })

      const [, options] = mockFetch.mock.calls[0]
      const body = options.body as FormData
      expect(body.get('cover_page')).toBe('standard')
      expect(body.get('cover_page_text')).toBe('Test cover page')
    })

    it('does not include cover page parameters when coverPageText is absent', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true, data: { id: 12345 } }),
      })

      const { sendFax } = await import('../phaxio')
      await sendFax({ to: '+15551234567', filePath: '/tmp/test.pdf' })

      const [, options] = mockFetch.mock.calls[0]
      const body = options.body as FormData
      expect(body.get('cover_page')).toBeNull()
      expect(body.get('cover_page_text')).toBeNull()
    })

    it('uses basic auth with base64-encoded credentials', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true, data: { id: 1 } }),
      })

      const { sendFax } = await import('../phaxio')
      await sendFax({ to: '+15551234567', filePath: '/tmp/test.pdf' })

      const [, options] = mockFetch.mock.calls[0]
      const expectedAuth = `Basic ${Buffer.from('test-api-key:test-api-secret').toString('base64')}`
      expect(options.headers.Authorization).toBe(expectedAuth)
    })

    it('returns failure when API response is not ok', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 422,
        statusText: 'Unprocessable Entity',
        json: () => Promise.resolve({}),
      })

      const { sendFax } = await import('../phaxio')
      const result = await sendFax({ to: '+15551234567', filePath: '/tmp/test.pdf' })

      expect(result.success).toBe(false)
      expect(result.message).toContain('Phaxio API error')
    })

    it('returns failure when fetch throws', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'))

      const { sendFax } = await import('../phaxio')
      const result = await sendFax({ to: '+15551234567', filePath: '/tmp/test.pdf' })

      expect(result.success).toBe(false)
      expect(result.message).toBe('Network error')
    })
  })

  describe('getFaxStatus', () => {
    it('fetches fax status with correct URL and auth', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: { id: '12345', status: 'success' } }),
      })

      const { getFaxStatus } = await import('../phaxio')
      const result = await getFaxStatus('12345')

      expect(mockFetch).toHaveBeenCalledTimes(1)
      const [url, options] = mockFetch.mock.calls[0]
      expect(url).toBe('https://api.phaxio.com/v2.1/faxes/12345')
      expect(options.headers.Authorization).toContain('Basic ')
      expect(result.success).toBe(true)
      expect(result.data?.status).toBe('success')
    })

    it('returns failure when API response is not ok', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      })

      const { getFaxStatus } = await import('../phaxio')
      const result = await getFaxStatus('99999')

      expect(result.success).toBe(false)
      expect(result.message).toContain('Phaxio API error')
    })
  })
})
