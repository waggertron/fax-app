'use client'

import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { ACCEPTED_FORMATS, validateFile, getFormatLabel } from '@/lib/file-validation'

interface UploadedFile {
  fileId: string
  fileName: string
  fileSize: number
  mimeType: string
  pageCount: number
}

interface UploadZoneProps {
  onFileAccepted: (file: File) => void
  uploadedFile?: UploadedFile | null
  isUploading?: boolean
  error?: string | null
}

const FORMAT_BADGES = ['PDF', 'DOCX', 'XLSX', 'PPTX', 'PNG', 'JPG', 'TIFF']

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function UploadZone({ onFileAccepted, uploadedFile, isUploading, error }: UploadZoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0]
        const validation = validateFile(file)
        if (validation.valid) {
          onFileAccepted(file)
        }
      }
    },
    [onFileAccepted]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_FORMATS,
    maxFiles: 1,
    multiple: false,
  })

  return (
    <div className="space-y-4">
      <AnimatePresence mode="wait">
        {uploadedFile ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 20, rotateX: -10 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="paper-texture rounded-lg border border-charcoal/10 bg-white/70 p-6"
          >
            <div className="relative z-10 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded bg-teal/10 font-typewriter text-sm font-bold text-teal">
                {getFormatLabel(uploadedFile.mimeType)}
              </div>
              <div className="flex-1">
                <p className="font-medium text-charcoal">{uploadedFile.fileName}</p>
                <p className="text-sm text-charcoal/60">
                  {formatFileSize(uploadedFile.fileSize)} &middot; {uploadedFile.pageCount} page{uploadedFile.pageCount !== 1 ? 's' : ''}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onFileAccepted(null as unknown as File)
                }}
                className="text-sm text-burnt hover:text-burnt-dark"
              >
                Change
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              {...getRootProps()}
              className={`cursor-pointer rounded-lg border-2 border-dashed p-12 text-center transition-all duration-300 ${
                isDragActive
                  ? 'border-burnt bg-burnt/5'
                  : 'border-charcoal/20 hover:border-teal/50 hover:bg-teal/5'
              }`}
            >
              <input {...getInputProps()} />
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                className="mb-4 text-4xl"
              >
                {'\uD83D\uDCE0'}
              </motion.div>
              <p className="font-typewriter text-lg text-charcoal/70">
                {isDragActive ? 'Drop it here...' : 'Drop your document here'}
              </p>
              <p className="mt-1 text-sm text-charcoal/40">or click to browse</p>
              {isUploading && (
                <p className="mt-4 text-sm text-teal">Uploading...</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.p
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-sm text-red-600"
        >
          {error}
        </motion.p>
      )}

      {!uploadedFile && (
        <div className="flex flex-wrap justify-center gap-2">
          {FORMAT_BADGES.map((format) => (
            <span
              key={format}
              className="rounded bg-charcoal/5 px-2 py-0.5 font-typewriter text-xs text-charcoal/50"
            >
              {format}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
