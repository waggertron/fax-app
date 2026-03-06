import { describe, it, expect } from 'vitest'
import { detectFileType, validateMagicBytes } from '../magic-bytes'

describe('magic byte detection', () => {
  it('detects PDF by magic bytes', () => {
    const buffer = Buffer.from('%PDF-1.4 rest of content', 'ascii')
    expect(detectFileType(buffer)).toBe('application/pdf')
  })

  it('detects PNG by magic bytes', () => {
    const buffer = Buffer.alloc(16)
    buffer[0] = 0x89
    buffer[1] = 0x50
    buffer[2] = 0x4e
    buffer[3] = 0x47
    buffer[4] = 0x0d
    buffer[5] = 0x0a
    buffer[6] = 0x1a
    buffer[7] = 0x0a
    expect(detectFileType(buffer)).toBe('image/png')
  })

  it('detects JPEG by magic bytes', () => {
    const buffer = Buffer.alloc(4)
    buffer[0] = 0xff
    buffer[1] = 0xd8
    buffer[2] = 0xff
    expect(detectFileType(buffer)).toBe('image/jpeg')
  })

  it('detects TIFF (little-endian) by magic bytes', () => {
    const buffer = Buffer.alloc(4)
    buffer[0] = 0x49
    buffer[1] = 0x49
    buffer[2] = 0x2a
    buffer[3] = 0x00
    expect(detectFileType(buffer)).toBe('image/tiff')
  })

  it('detects TIFF (big-endian) by magic bytes', () => {
    const buffer = Buffer.alloc(4)
    buffer[0] = 0x4d
    buffer[1] = 0x4d
    buffer[2] = 0x00
    buffer[3] = 0x2a
    expect(detectFileType(buffer)).toBe('image/tiff')
  })

  it('detects ZIP-based formats (DOCX, XLSX, PPTX) by magic bytes', () => {
    const buffer = Buffer.alloc(4)
    buffer[0] = 0x50
    buffer[1] = 0x4b
    buffer[2] = 0x03
    buffer[3] = 0x04
    expect(detectFileType(buffer)).toBe('application/zip')
  })

  it('returns null for unknown format', () => {
    const buffer = Buffer.from('random data here', 'ascii')
    expect(detectFileType(buffer)).toBeNull()
  })

  it('returns null for empty buffer', () => {
    const buffer = Buffer.alloc(0)
    expect(detectFileType(buffer)).toBeNull()
  })
})

describe('validateMagicBytes', () => {
  it('validates PDF matches', () => {
    const buffer = Buffer.from('%PDF-1.4', 'ascii')
    expect(validateMagicBytes(buffer, 'application/pdf')).toBe(true)
  })

  it('rejects mismatched type', () => {
    const buffer = Buffer.from('%PDF-1.4', 'ascii')
    expect(validateMagicBytes(buffer, 'image/png')).toBe(false)
  })

  it('validates DOCX as ZIP-based', () => {
    const buffer = Buffer.alloc(4)
    buffer[0] = 0x50
    buffer[1] = 0x4b
    buffer[2] = 0x03
    buffer[3] = 0x04
    expect(validateMagicBytes(buffer, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')).toBe(true)
  })

  it('validates XLSX as ZIP-based', () => {
    const buffer = Buffer.alloc(4)
    buffer[0] = 0x50
    buffer[1] = 0x4b
    buffer[2] = 0x03
    buffer[3] = 0x04
    expect(validateMagicBytes(buffer, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')).toBe(true)
  })
})
