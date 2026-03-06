const UNSAFE_FILENAME_CHARS = /[<>:"/\\|?*\x00-\x1f]/g
const MAX_FILENAME_LENGTH = 255

export function sanitizeFilename(filename: string): string {
  if (!filename || !filename.trim()) return 'unnamed'

  let clean = filename.replace(/\x00/g, '')
  clean = clean.replace(/\\/g, '/').split('/').pop() || 'unnamed'
  clean = clean.replace(/^[\s.]+/, '')
  clean = clean.replace(UNSAFE_FILENAME_CHARS, '_')
  clean = clean.trimEnd()

  if (!clean) return 'unnamed'

  if (clean.length > MAX_FILENAME_LENGTH) {
    const extMatch = clean.match(/\.[^.]+$/)
    const ext = extMatch ? extMatch[0] : ''
    const maxBase = MAX_FILENAME_LENGTH - ext.length
    clean = clean.slice(0, maxBase) + ext
  }

  return clean
}

export function sanitizeText(text: string, maxLength: number = 1000): string {
  let clean = text
  clean = clean.replace(/\x00/g, '')
  clean = clean.replace(/<script[\s>][\s\S]*?<\/script>/gi, '')
  clean = clean.replace(/<style[\s>][\s\S]*?<\/style>/gi, '')
  clean = clean.replace(/<[^>]*>/g, '')
  clean = clean.trim()

  if (clean.length > maxLength) {
    clean = clean.slice(0, maxLength)
  }

  return clean
}
