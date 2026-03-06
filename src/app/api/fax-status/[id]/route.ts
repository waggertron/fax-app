import { NextRequest, NextResponse } from 'next/server'
import { getFaxStatus } from '@/lib/phaxio'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  if (!id) {
    return NextResponse.json({ error: 'Missing fax ID' }, { status: 400 })
  }

  const result = await getFaxStatus(id)

  if (!result.success) {
    return NextResponse.json({ error: result.message }, { status: 500 })
  }

  return NextResponse.json({
    faxId: id,
    status: result.data?.status || 'unknown',
  })
}
