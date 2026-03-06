import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('@/lib/phaxio', () => ({
  getFaxStatus: vi.fn(),
}))

import { GET } from '../route'
import { getFaxStatus } from '@/lib/phaxio'

function makeRequest(id: string): NextRequest {
  return new NextRequest(`http://localhost/api/fax-status/${id}`, {
    method: 'GET',
  })
}

describe('GET /api/fax-status/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns fax status when successful', async () => {
    vi.mocked(getFaxStatus).mockResolvedValue({
      success: true,
      data: { id: 123, status: 'success' },
    })

    const res = await GET(makeRequest('123'), {
      params: Promise.resolve({ id: '123' }),
    })
    expect(res.status).toBe(200)

    const json = await res.json()
    expect(json.faxId).toBe('123')
    expect(json.status).toBe('success')
    expect(getFaxStatus).toHaveBeenCalledWith('123')
  })

  it('returns 500 when getFaxStatus fails', async () => {
    vi.mocked(getFaxStatus).mockResolvedValue({
      success: false,
      message: 'Phaxio API error: 500 Internal Server Error',
    })

    const res = await GET(makeRequest('456'), {
      params: Promise.resolve({ id: '456' }),
    })
    expect(res.status).toBe(500)

    const json = await res.json()
    expect(json.error).toBe('Phaxio API error: 500 Internal Server Error')
  })

  it('returns "unknown" status when data has no status field', async () => {
    vi.mocked(getFaxStatus).mockResolvedValue({
      success: true,
      data: { id: 789, status: '' },
    })

    const res = await GET(makeRequest('789'), {
      params: Promise.resolve({ id: '789' }),
    })
    const json = await res.json()
    expect(json.status).toBe('unknown')
  })

  it('returns "unknown" when data is undefined', async () => {
    vi.mocked(getFaxStatus).mockResolvedValue({
      success: true,
    })

    const res = await GET(makeRequest('000'), {
      params: Promise.resolve({ id: '000' }),
    })
    const json = await res.json()
    expect(json.status).toBe('unknown')
  })

  it('rejects non-numeric fax IDs', async () => {
    const res = await GET(makeRequest('abc-123'), {
      params: Promise.resolve({ id: 'abc-123' }),
    })
    expect(res.status).toBe(400)

    const json = await res.json()
    expect(json.error).toBe('Invalid fax ID')
    expect(getFaxStatus).not.toHaveBeenCalled()
  })
})
