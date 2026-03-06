const PHAXIO_BASE_URL = 'https://api.phaxio.com/v2.1'

export interface PhaxioResult {
  success: boolean
  message?: string
  data?: {
    id: number | string
    status?: string
    [key: string]: unknown
  }
}

interface SendFaxOptions {
  to: string
  filePath: string
  coverPageText?: string
}

function getAuthHeader(): string {
  return 'Basic ' + Buffer.from(
    `${process.env.PHAXIO_API_KEY}:${process.env.PHAXIO_API_SECRET}`
  ).toString('base64')
}

export async function sendFax(options: SendFaxOptions): Promise<PhaxioResult> {
  if (!process.env.PHAXIO_API_KEY || !process.env.PHAXIO_API_SECRET) {
    return {
      success: false,
      message: 'Phaxio API credentials are not set',
    }
  }

  try {
    const fs = await import('fs')
    const fileBuffer = fs.default.readFileSync(options.filePath)
    const blob = new Blob([fileBuffer])

    const formData = new FormData()
    formData.append('to', options.to)
    formData.append('file', blob, 'document')

    if (options.coverPageText) {
      formData.append('cover_page', 'standard')
      formData.append('cover_page_text', options.coverPageText)
    }

    const response = await fetch(`${PHAXIO_BASE_URL}/faxes`, {
      method: 'POST',
      headers: {
        Authorization: getAuthHeader(),
      },
      body: formData,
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

export async function getFaxStatus(faxId: string): Promise<PhaxioResult> {
  if (!process.env.PHAXIO_API_KEY || !process.env.PHAXIO_API_SECRET) {
    return {
      success: false,
      message: 'Phaxio API credentials are not set',
    }
  }

  try {
    const response = await fetch(`${PHAXIO_BASE_URL}/faxes/${faxId}`, {
      method: 'GET',
      headers: {
        Authorization: getAuthHeader(),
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
