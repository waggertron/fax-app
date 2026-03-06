export const BASE_FEE = 199 // $1.99 in cents
export const PER_PAGE_FEE = 20 // $0.20 in cents

export interface PriceBreakdown {
  baseFee: number
  pageFee: number
  pageCount: number
  totalPages: number
  total: number
}

export function calculatePrice(pageCount: number, hasCoverPage: boolean): PriceBreakdown {
  const totalPages = hasCoverPage ? pageCount + 1 : pageCount
  const pageFee = totalPages * PER_PAGE_FEE
  return {
    baseFee: BASE_FEE,
    pageFee,
    pageCount,
    totalPages,
    total: BASE_FEE + pageFee,
  }
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`
}
