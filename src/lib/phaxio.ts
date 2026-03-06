const PHAXIO_API_KEY = process.env.PHAXIO_API_KEY || ''
const PHAXIO_API_SECRET = process.env.PHAXIO_API_SECRET || ''
const PHAXIO_BASE_URL = 'https://api.phaxio.com/v2.1'

export interface PhaxioResult {
  success: boolean
  message?: string
  data?: {
    id: string
    status: string
    [key: string]: unknown
  }
}

export async function getFaxStatus(faxId: string): Promise<PhaxioResult> {
  try {
    const response = await fetch(`${PHAXIO_BASE_URL}/faxes/${faxId}`, {
      method: 'GET',
      headers: {
        Authorization:
          'Basic ' +
          Buffer.from(`${PHAXIO_API_KEY}:${PHAXIO_API_SECRET}`).toString('base64'),
      },
    })

    if (!response.ok) {
      return {
        success: false,
        message: `Phaxio API error: ${response.status} ${response.statusText}`,
      }
    }

    const json = await response.json()
    return {
      success: true,
      data: json.data,
    }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}
