import { NextRequest, NextResponse } from 'next/server'
import { storeFile } from '@/lib/file-storage'
import { ACCEPTED_FORMATS, MAX_FILE_SIZE } from '@/lib/file-validation'
import { validateMagicBytes } from '@/lib/magic-bytes'
import { uploadLimiter } from '@/lib/rate-limit'
import { sanitizeFilename } from '@/lib/sanitize'

export async function POST(request: NextRequest) {
  try {
    // Rate limiting (C1)
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    const rateCheck = uploadLimiter.check(ip)
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many uploads. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(Math.ceil((rateCheck.retryAfterMs || 0) / 1000)) } }
      )
    }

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

    // Magic byte validation (C1)
    if (!validateMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        { error: 'File content does not match its declared type' },
        { status: 400 }
      )
    }

    // Filename sanitization (C2)
    const safeName = sanitizeFilename(file.name)
    const id = await storeFile(buffer, safeName, file.type)

    // Page count estimation
    let pageCount = 1
    if (file.type === 'application/pdf') {
      const text = buffer.toString('latin1')
      const matches = text.match(/\/Type\s*\/Page[^s]/g)
      pageCount = matches ? matches.length : 1
    }

    return NextResponse.json({
      fileId: id,
      fileName: safeName,
      fileSize: file.size,
      mimeType: file.type,
      pageCount,
    })
  } catch (err) {
    console.error('Upload error:', err)
    return NextResponse.json(
      { error: 'An error occurred during upload' },
      { status: 500 }
    )
  }
}
