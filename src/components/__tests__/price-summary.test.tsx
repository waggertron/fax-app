import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PriceSummary } from '../price-summary'

describe('PriceSummary', () => {
  it('renders price breakdown', () => {
    render(<PriceSummary pageCount={3} hasCoverPage={false} />)
    expect(screen.getByText('$1.99')).toBeInTheDocument()
    expect(screen.getByText('3 pages')).toBeInTheDocument()
    expect(screen.getByText('$0.60')).toBeInTheDocument()
    expect(screen.getByText('$2.59')).toBeInTheDocument()
  })

  it('includes cover page in count', () => {
    render(<PriceSummary pageCount={3} hasCoverPage={true} />)
    expect(screen.getByText('3 + cover')).toBeInTheDocument()
    expect(screen.getByText('$0.80')).toBeInTheDocument()
    expect(screen.getByText('$2.79')).toBeInTheDocument()
  })
})
