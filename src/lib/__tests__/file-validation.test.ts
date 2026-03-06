import { describe, it, expect } from 'vitest'
import {
  ACCEPTED_FORMATS,
  MAX_FILE_SIZE,
  validateFile,
  getFormatLabel,
} from '../file-validation'

describe('file validation', () => {
  it('defines accepted MIME types', () => {
    expect(ACCEPTED_FORMATS).toHaveProperty('application/pdf')
    expect(ACCEPTED_FORMATS).toHaveProperty('application/vnd.openxmlformats-officedocument.wordprocessingml.document')
    expect(ACCEPTED_FORMATS).toHaveProperty('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    expect(ACCEPTED_FORMATS).toHaveProperty('application/vnd.openxmlformats-officedocument.presentationml.presentation')
    expect(ACCEPTED_FORMATS).toHaveProperty('image/png')
    expect(ACCEPTED_FORMATS).toHaveProperty('image/jpeg')
    expect(ACCEPTED_FORMATS).toHaveProperty('image/tiff')
  })

  it('max file size is 20MB', () => {
    expect(MAX_FILE_SIZE).toBe(20 * 1024 * 1024)
  })

  it('accepts valid PDF file', () => {
    const file = new File(['test'], 'doc.pdf', { type: 'application/pdf' })
    Object.defineProperty(file, 'size', { value: 1024 })
    expect(validateFile(file)).toEqual({ valid: true })
  })

  it('rejects unsupported file type', () => {
    const file = new File(['test'], 'doc.txt', { type: 'text/plain' })
    Object.defineProperty(file, 'size', { value: 1024 })
    expect(validateFile(file)).toEqual({
      valid: false,
      error: 'Unsupported file format. Please upload PDF, DOCX, XLSX, PPTX, PNG, JPG, or TIFF.',
    })
  })

  it('rejects file over 20MB', () => {
    const file = new File(['test'], 'big.pdf', { type: 'application/pdf' })
    Object.defineProperty(file, 'size', { value: 21 * 1024 * 1024 })
    expect(validateFile(file)).toEqual({
      valid: false,
      error: 'File is too large. Maximum size is 20MB.',
    })
  })

  it('returns format labels', () => {
    expect(getFormatLabel('application/pdf')).toBe('PDF')
    expect(getFormatLabel('image/jpeg')).toBe('JPG')
    expect(getFormatLabel('text/plain')).toBe('Unknown')
  })
})
