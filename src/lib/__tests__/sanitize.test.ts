import { describe, it, expect } from 'vitest'
import { sanitizeFilename, sanitizeText } from '../sanitize'

describe('sanitizeFilename', () => {
  it('passes through normal filenames', () => {
    expect(sanitizeFilename('document.pdf')).toBe('document.pdf')
  })

  it('strips path traversal', () => {
    expect(sanitizeFilename('../../../etc/passwd')).toBe('passwd')
    expect(sanitizeFilename('..\\..\\windows\\system32')).toBe('system32')
  })

  it('strips null bytes', () => {
    expect(sanitizeFilename('file\x00.pdf')).toBe('file.pdf')
  })

  it('replaces special characters with underscores', () => {
    expect(sanitizeFilename('my <file> "name".pdf')).toBe('my _file_ _name_.pdf')
  })

  it('truncates to max length', () => {
    const longName = 'a'.repeat(300) + '.pdf'
    const result = sanitizeFilename(longName)
    expect(result.length).toBeLessThanOrEqual(255)
    expect(result.endsWith('.pdf')).toBe(true)
  })

  it('handles empty string', () => {
    expect(sanitizeFilename('')).toBe('unnamed')
  })

  it('strips leading dots and spaces', () => {
    expect(sanitizeFilename('  .hidden.pdf  ')).toBe('hidden.pdf')
  })
})

describe('sanitizeText', () => {
  it('passes through normal text', () => {
    expect(sanitizeText('Hello World')).toBe('Hello World')
  })

  it('strips HTML tags', () => {
    expect(sanitizeText('<script>alert("xss")</script>Hello')).toBe('Hello')
  })

  it('strips null bytes', () => {
    expect(sanitizeText('hello\x00world')).toBe('helloworld')
  })

  it('trims whitespace', () => {
    expect(sanitizeText('  hello  ')).toBe('hello')
  })

  it('truncates to max length', () => {
    const result = sanitizeText('a'.repeat(2000), 500)
    expect(result.length).toBe(500)
  })
})
