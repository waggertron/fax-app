'use client'

import { useState, useCallback, useRef } from 'react'
import { calculatePrice, type PriceBreakdown } from '@/lib/pricing'
import { formatFaxNumber } from '@/lib/fax-number'

type Step = 'upload' | 'configure' | 'review' | 'sending' | 'complete'
type FaxStatus = 'sending' | 'delivered' | 'failed'

interface UploadedFile {
  fileId: string
  fileName: string
  fileSize: number
  mimeType: string
  pageCount: number
}

interface CoverPageData {
  to: string
  from: string
  subject: string
  message: string
}

interface FaxFlowState {
  step: Step
  uploadedFile: UploadedFile | null
  faxNumber: string
  countryCode: string
  email: string
  hasCoverPage: boolean
  coverPage: CoverPageData
  clientSecret: string | null
  priceBreakdown: PriceBreakdown | null
  faxStatus: FaxStatus
  faxId: string | null
  error: string | null
  isLoading: boolean
}

const initialCoverPage: CoverPageData = {
  to: '',
  from: '',
  subject: '',
  message: '',
}

const initialState: FaxFlowState = {
  step: 'upload',
  uploadedFile: null,
  faxNumber: '',
  countryCode: '+1',
  email: '',
  hasCoverPage: false,
  coverPage: initialCoverPage,
  clientSecret: null,
  priceBreakdown: null,
  faxStatus: 'sending',
  faxId: null,
  error: null,
  isLoading: false,
}

export function useFaxFlow() {
  const [state, setState] = useState<FaxFlowState>(initialState)
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const update = useCallback((partial: Partial<FaxFlowState>) => {
    setState((prev) => ({ ...prev, ...partial }))
  }, [])

  const uploadFile = useCallback(async (file: File) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Upload failed')
      }

      const data = await res.json()

      setState((prev) => ({
        ...prev,
        uploadedFile: {
          fileId: data.fileId,
          fileName: data.fileName,
          fileSize: data.fileSize,
          mimeType: data.mimeType,
          pageCount: data.pageCount,
        },
        step: 'configure',
        isLoading: false,
        error: null,
      }))
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: err instanceof Error ? err.message : 'Upload failed',
      }))
    }
  }, [])

  const proceedToReview = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      const currentState = await new Promise<FaxFlowState>((resolve) => {
        setState((prev) => {
          resolve(prev)
          return prev
        })
      })

      if (!currentState.uploadedFile) {
        throw new Error('No file uploaded')
      }

      const fullFaxNumber = formatFaxNumber(
        currentState.faxNumber,
        currentState.countryCode
      )

      const res = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageCount: currentState.uploadedFile.pageCount,
          hasCoverPage: currentState.hasCoverPage,
          email: currentState.email,
          fileId: currentState.uploadedFile.fileId,
          faxNumber: fullFaxNumber,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to create payment')
      }

      const data = await res.json()

      setState((prev) => ({
        ...prev,
        clientSecret: data.clientSecret,
        priceBreakdown: data.breakdown,
        step: 'review',
        isLoading: false,
        error: null,
      }))
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: err instanceof Error ? err.message : 'Failed to proceed',
      }))
    }
  }, [])

  const pollFaxStatus = useCallback((faxId: string) => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current)
    }

    pollingRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/fax-status/${faxId}`)
        if (!res.ok) return

        const data = await res.json()

        if (data.status === 'success' || data.status === 'delivered') {
          setState((prev) => ({
            ...prev,
            faxStatus: 'delivered',
            step: 'complete',
          }))
          if (pollingRef.current) clearInterval(pollingRef.current)
        } else if (data.status === 'failure' || data.status === 'failed') {
          setState((prev) => ({
            ...prev,
            faxStatus: 'failed',
            step: 'complete',
            error: 'Fax delivery failed',
          }))
          if (pollingRef.current) clearInterval(pollingRef.current)
        }
      } catch {
        // Silently retry on network errors
      }
    }, 3000)
  }, [])

  const sendFax = useCallback(
    async (paymentIntentId: string) => {
      setState((prev) => ({
        ...prev,
        step: 'sending',
        faxStatus: 'sending',
        error: null,
      }))

      try {
        const currentState = await new Promise<FaxFlowState>((resolve) => {
          setState((prev) => {
            resolve(prev)
            return prev
          })
        })

        const body: Record<string, unknown> = {
          paymentIntentId,
        }

        if (currentState.hasCoverPage) {
          body.coverPage = currentState.coverPage
        }

        const res = await fetch('/api/send-fax', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })

        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error || 'Failed to send fax')
        }

        const data = await res.json()

        setState((prev) => ({
          ...prev,
          faxId: data.faxId,
        }))

        if (data.faxId) {
          pollFaxStatus(data.faxId)
        } else {
          // If no faxId returned, treat as delivered (queued successfully)
          setState((prev) => ({
            ...prev,
            faxStatus: 'delivered',
            step: 'complete',
          }))
        }
      } catch (err) {
        setState((prev) => ({
          ...prev,
          faxStatus: 'failed',
          step: 'complete',
          error: err instanceof Error ? err.message : 'Failed to send fax',
        }))
      }
    },
    [pollFaxStatus]
  )

  const reset = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current)
      pollingRef.current = null
    }
    setState(initialState)
  }, [])

  return {
    ...state,
    uploadFile,
    proceedToReview,
    sendFax,
    reset,
    update,
  }
}
