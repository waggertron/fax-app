interface MagicSignature {
  bytes: number[]
  offset: number
  mimeType: string
}

const SIGNATURES: MagicSignature[] = [
  { bytes: [0x25, 0x50, 0x44, 0x46], offset: 0, mimeType: 'application/pdf' },
  { bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], offset: 0, mimeType: 'image/png' },
  { bytes: [0xff, 0xd8, 0xff], offset: 0, mimeType: 'image/jpeg' },
  { bytes: [0x49, 0x49, 0x2a, 0x00], offset: 0, mimeType: 'image/tiff' },
  { bytes: [0x4d, 0x4d, 0x00, 0x2a], offset: 0, mimeType: 'image/tiff' },
  { bytes: [0x50, 0x4b, 0x03, 0x04], offset: 0, mimeType: 'application/zip' },
]

export function detectFileType(buffer: Buffer): string | null {
  if (buffer.length < 4) return null

  for (const sig of SIGNATURES) {
    if (buffer.length < sig.offset + sig.bytes.length) continue
    const match = sig.bytes.every((byte, i) => buffer[sig.offset + i] === byte)
    if (match) return sig.mimeType
  }

  return null
}

const ZIP_BASED_MIMES = new Set([
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
])

export function validateMagicBytes(buffer: Buffer, claimedMimeType: string): boolean {
  const detectedType = detectFileType(buffer)
  if (!detectedType) return false

  if (ZIP_BASED_MIMES.has(claimedMimeType)) {
    return detectedType === 'application/zip'
  }

  return detectedType === claimedMimeType
}
