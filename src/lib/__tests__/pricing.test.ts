import { describe, it, expect } from 'vitest'
import { calculatePrice, formatPrice, BASE_FEE, PER_PAGE_FEE } from '../pricing'

describe('pricing', () => {
  it('exports correct constants', () => {
    expect(BASE_FEE).toBe(199) // cents
    expect(PER_PAGE_FEE).toBe(20) // cents
  })

  it('calculates price for 1 page without cover page', () => {
    const result = calculatePrice(1, false)
    expect(result).toEqual({
      baseFee: 199,
      pageFee: 20,
      pageCount: 1,
      totalPages: 1,
      total: 219,
    })
  })

  it('calculates price for 5 pages without cover page', () => {
    const result = calculatePrice(5, false)
    expect(result).toEqual({
      baseFee: 199,
      pageFee: 100,
      pageCount: 5,
      totalPages: 5,
      total: 299,
    })
  })

  it('adds 1 page for cover page', () => {
    const result = calculatePrice(3, true)
    expect(result).toEqual({
      baseFee: 199,
      pageFee: 80,
      pageCount: 3,
      totalPages: 4,
      total: 279,
    })
  })

  it('formats cents to dollar string', () => {
    expect(formatPrice(199)).toBe('$1.99')
    expect(formatPrice(299)).toBe('$2.99')
    expect(formatPrice(1000)).toBe('$10.00')
    expect(formatPrice(0)).toBe('$0.00')
  })
})
