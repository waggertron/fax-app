export interface CountryCode {
  code: string
  country: string
  label: string
}

export const COUNTRY_CODES: CountryCode[] = [
  { code: '+1', country: 'US', label: 'United States (+1)' },
  { code: '+1', country: 'CA', label: 'Canada (+1)' },
  { code: '+44', country: 'GB', label: 'United Kingdom (+44)' },
  { code: '+61', country: 'AU', label: 'Australia (+61)' },
  { code: '+49', country: 'DE', label: 'Germany (+49)' },
]

export interface FaxNumberValidation {
  valid: boolean
  error?: string
}

function extractDigits(number: string): string {
  return number.replace(/\D/g, '')
}

export function validateFaxNumber(number: string, countryCode: string): FaxNumberValidation {
  if (!number.trim()) {
    return { valid: false, error: 'Please enter a fax number.' }
  }

  const digits = extractDigits(number)

  if (countryCode === '+1' && digits.length !== 10) {
    return { valid: false, error: 'Please enter a valid 10-digit fax number.' }
  }

  if (digits.length < 7) {
    return { valid: false, error: 'Please enter a valid fax number.' }
  }

  return { valid: true }
}

export function formatFaxNumber(number: string, countryCode: string): string {
  return `${countryCode}${extractDigits(number)}`
}
