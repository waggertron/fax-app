import { describe, it, expect, afterEach } from 'vitest'
import { storeFile, getFile, deleteFile } from '../file-storage'

describe('file storage', () => {
  const testFiles: string[] = []

  afterEach(() => {
    testFiles.forEach(id => {
      try { deleteFile(id) } catch {}
    })
    testFiles.length = 0
  })

  it('stores a file and returns an ID', async () => {
    const buffer = Buffer.from('test content')
    const id = await storeFile(buffer, 'test.pdf', 'application/pdf')
    testFiles.push(id)
    expect(id).toBeTruthy()
    expect(typeof id).toBe('string')
  })

  it('retrieves a stored file', async () => {
    const buffer = Buffer.from('test content')
    const id = await storeFile(buffer, 'test.pdf', 'application/pdf')
    testFiles.push(id)
    const file = getFile(id)
    expect(file).not.toBeNull()
    expect(file!.originalName).toBe('test.pdf')
    expect(file!.mimeType).toBe('application/pdf')
  })

  it('deletes a stored file', async () => {
    const buffer = Buffer.from('test content')
    const id = await storeFile(buffer, 'test.pdf', 'application/pdf')
    deleteFile(id)
    const file = getFile(id)
    expect(file).toBeNull()
  })

  it('returns null for non-existent file', () => {
    expect(getFile('nonexistent')).toBeNull()
  })
})
