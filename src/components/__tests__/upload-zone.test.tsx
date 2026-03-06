import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { UploadZone } from '../upload-zone'

describe('UploadZone', () => {
  it('renders drop zone with instructions', () => {
    render(<UploadZone onFileAccepted={vi.fn()} />)
    expect(screen.getByText(/drop your document here/i)).toBeInTheDocument()
  })

  it('shows supported format badges', () => {
    render(<UploadZone onFileAccepted={vi.fn()} />)
    expect(screen.getByText('PDF')).toBeInTheDocument()
    expect(screen.getByText('DOCX')).toBeInTheDocument()
    expect(screen.getByText('XLSX')).toBeInTheDocument()
    expect(screen.getByText('PPTX')).toBeInTheDocument()
    expect(screen.getByText('PNG')).toBeInTheDocument()
    expect(screen.getByText('JPG')).toBeInTheDocument()
    expect(screen.getByText('TIFF')).toBeInTheDocument()
  })

  it('shows file info after upload', () => {
    render(
      <UploadZone
        onFileAccepted={vi.fn()}
        uploadedFile={{ fileName: 'test.pdf', fileSize: 1024, pageCount: 3, fileId: '123', mimeType: 'application/pdf' }}
      />
    )
    expect(screen.getByText('test.pdf')).toBeInTheDocument()
    expect(screen.getByText(/3 pages/i)).toBeInTheDocument()
  })
})
