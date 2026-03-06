import { describe, it, expect } from 'vitest'
import { validateFaxNumber, formatFaxNumber, COUNTRY_CODES } from '../fax-number'

describe('fax number validation', () => {
  it('has US as first country code', () => {
    expect(COUNTRY_CODES[0]).toEqual({ code: '+1', country: 'US', label: 'United States (+1)' })
  })

  it('accepts valid US 10-digit number', () => {
    expect(validateFaxNumber('2025551234', '+1')).toEqual({ valid: true })
  })

  it('accepts number with dashes and spaces', () => {
    expect(validateFaxNumber('202-555-1234', '+1')).toEqual({ valid: true })
  })

  it('accepts number with parentheses', () => {
    expect(validateFaxNumber('(202) 555-1234', '+1')).toEqual({ valid: true })
  })

  it('rejects too-short number', () => {
    expect(validateFaxNumber('12345', '+1')).toEqual({
      valid: false,
      error: 'Please enter a valid 10-digit fax number.',
    })
  })

  it('rejects empty number', () => {
    expect(validateFaxNumber('', '+1')).toEqual({
      valid: false,
      error: 'Please enter a fax number.',
    })
  })

  it('formats number for API (digits only with country code)', () => {
    expect(formatFaxNumber('(202) 555-1234', '+1')).toBe('+12025551234')
    expect(formatFaxNumber('202-555-1234', '+1')).toBe('+12025551234')
  })
})
