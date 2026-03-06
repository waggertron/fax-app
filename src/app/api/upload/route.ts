import { NextRequest, NextResponse } from 'next/server'
import { storeFile } from '@/lib/file-storage'
import { ACCEPTED_FORMATS, MAX_FILE_SIZE } from '@/lib/file-validation'

export async function POST(request: NextRequest) {
  const formData = await request.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  if (!ACCEPTED_FORMATS[file.type]) {
    return NextResponse.json({ error: 'Unsupported file format' }, { status: 400 })
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: 'File too large' }, { status: 400 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const id = await storeFile(buffer, file.name, file.type)

  // Page count estimation: for images it's 1, for documents we approximate
  let pageCount = 1
  if (file.type === 'application/pdf') {
    // Simple heuristic: count /Page occurrences in PDF buffer
    const text = buffer.toString('latin1')
    const matches = text.match(/\/Type\s*\/Page[^s]/g)
    pageCount = matches ? matches.length : 1
  }

  return NextResponse.json({
    fileId: id,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
    pageCount,
  })
}
