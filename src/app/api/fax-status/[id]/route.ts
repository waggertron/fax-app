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

  // Validate fax ID is numeric (I1)
  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: 'Invalid fax ID' }, { status: 400 })
  }

  try {
    const result = await getFaxStatus(id)

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 500 })
    }

    return NextResponse.json({
      faxId: id,
      status: result.data?.status || 'unknown',
    })
  } catch (err) {
    console.error('Fax status error:', err)
    return NextResponse.json(
      { error: 'An error occurred checking fax status' },
      { status: 500 }
    )
  }
}
