import { v4 as uuidv4 } from 'uuid'
import fs from 'fs'
import path from 'path'
import os from 'os'

const UPLOAD_DIR = path.join(os.tmpdir(), 'faxapp-uploads')

interface StoredFile {
  filePath: string
  originalName: string
  mimeType: string
  size: number
}

function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true })
  }
}

export async function storeFile(buffer: Buffer, originalName: string, mimeType: string): Promise<string> {
  ensureUploadDir()
  const id = uuidv4()
  const ext = path.extname(originalName)
  const filePath = path.join(UPLOAD_DIR, `${id}${ext}`)
  const metaPath = path.join(UPLOAD_DIR, `${id}.json`)

  fs.writeFileSync(filePath, buffer)
  fs.writeFileSync(metaPath, JSON.stringify({
    filePath,
    originalName,
    mimeType,
    size: buffer.length,
  }))

  return id
}

export function getFile(id: string): StoredFile | null {
  const metaPath = path.join(UPLOAD_DIR, `${id}.json`)
  if (!fs.existsSync(metaPath)) return null

  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8'))
  if (!fs.existsSync(meta.filePath)) return null

  return meta
}

export function getFilePath(id: string): string | null {
  const file = getFile(id)
  return file?.filePath ?? null
}

export function deleteFile(id: string): void {
  const metaPath = path.join(UPLOAD_DIR, `${id}.json`)
  if (!fs.existsSync(metaPath)) return

  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8'))
  if (fs.existsSync(meta.filePath)) fs.unlinkSync(meta.filePath)
  fs.unlinkSync(metaPath)
}
