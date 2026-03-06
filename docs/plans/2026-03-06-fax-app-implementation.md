# FaxApp Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a single-page fax sending app with retro-modern design — upload a document, pay, send a fax.

**Architecture:** Next.js 14 App Router with API routes for backend logic. Stripe for payments, Phaxio for fax delivery. Single page with step-by-step vertical flow. No database, no auth — fully stateless.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Framer Motion, Stripe Payment Element, Phaxio API, react-dropzone, Vitest + React Testing Library + Playwright

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `next.config.ts`, `postcss.config.mjs`
- Create: `.env.local.example`
- Create: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`

**Step 1: Initialize Next.js project**

```bash
cd /Users/weylinwagnon/coding/fam/fax-app
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

Accept defaults. This scaffolds the project with App Router, TypeScript, Tailwind, ESLint.

**Step 2: Install dependencies**

```bash
npm install framer-motion react-dropzone @stripe/stripe-js @stripe/react-stripe-js stripe uuid
npm install -D @types/uuid vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event playwright @playwright/test
```

**Step 3: Create vitest config**

Create `vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

Create `src/test/setup.ts`:
```typescript
import '@testing-library/jest-dom/vitest'
```

**Step 4: Create environment variable template**

Create `.env.local.example`:
```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
PHAXIO_API_KEY=xxx
PHAXIO_API_SECRET=xxx
```

Add `.env.local` to `.gitignore` (should already be there from create-next-app).

**Step 5: Add test scripts to package.json**

Add to `scripts`:
```json
"test": "vitest",
"test:run": "vitest run",
"test:e2e": "playwright test"
```

**Step 6: Verify setup**

```bash
npm run dev
# Should start on localhost:3000 with default Next.js page
npm run test:run
# Should pass with no tests (exit 0)
```

**Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js project with dependencies"
```

---

## Task 2: Design System Foundation

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Modify: `tailwind.config.ts`
- Create: `src/lib/fonts.ts`
- Create: `public/textures/paper-noise.png` (will use CSS fallback)

**Step 1: Configure Tailwind theme**

Modify `tailwind.config.ts`:
```typescript
import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#F5F0E8',
        'cream-dark': '#E8E0D0',
        teal: {
          DEFAULT: '#1A5C5E',
          light: '#247678',
          dark: '#134445',
        },
        burnt: {
          DEFAULT: '#C4652E',
          light: '#D4793F',
          dark: '#A3521F',
        },
        charcoal: '#2A2A2A',
      },
      fontFamily: {
        typewriter: ['Courier Prime', 'Courier New', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        document: '640px',
      },
    },
  },
  plugins: [],
} satisfies Config;
```

**Step 2: Set up Google Fonts**

Create `src/lib/fonts.ts`:
```typescript
import { Inter, Courier_Prime } from 'next/font/google'

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const courierPrime = Courier_Prime({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-typewriter',
})
```

**Step 3: Set up global styles**

Replace `src/app/globals.css`:
```css
@import "tailwindcss";

@theme {
  --color-cream: #F5F0E8;
  --color-cream-dark: #E8E0D0;
  --color-teal: #1A5C5E;
  --color-teal-light: #247678;
  --color-teal-dark: #134445;
  --color-burnt: #C4652E;
  --color-burnt-light: #D4793F;
  --color-burnt-dark: #A3521F;
  --color-charcoal: #2A2A2A;
  --font-typewriter: 'Courier Prime', 'Courier New', monospace;
  --font-sans: 'Inter', system-ui, sans-serif;
}

body {
  background-color: var(--color-cream);
  color: var(--color-charcoal);
  font-family: var(--font-sans);
}

/* Paper texture overlay */
.paper-texture {
  position: relative;
}

.paper-texture::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E");
  pointer-events: none;
  z-index: 1;
}

/* Torn paper edge */
.torn-edge-bottom {
  position: relative;
}

.torn-edge-bottom::after {
  content: '';
  position: absolute;
  bottom: -12px;
  left: 0;
  right: 0;
  height: 12px;
  background: linear-gradient(135deg, var(--color-cream) 25%, transparent 25%) -14px 0,
              linear-gradient(225deg, var(--color-cream) 25%, transparent 25%) -14px 0,
              linear-gradient(315deg, var(--color-cream) 25%, transparent 25%),
              linear-gradient(45deg, var(--color-cream) 25%, transparent 25%);
  background-size: 28px 12px;
}

/* Stamp effect */
.stamp {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border: 3px solid currentColor;
  border-radius: 4px;
  font-family: var(--font-typewriter);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  transform: rotate(-3deg);
  opacity: 0.85;
}
```

**Step 4: Set up root layout**

Replace `src/app/layout.tsx`:
```typescript
import type { Metadata } from "next";
import { inter, courierPrime } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "FaxApp - Send a Fax Online",
  description: "Upload a document, pay, and send a fax. No signup required.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${courierPrime.variable}`}>
      <body className="min-h-screen bg-cream antialiased">
        <main className="mx-auto max-w-document px-4 py-12">
          {children}
        </main>
      </body>
    </html>
  );
}
```

**Step 5: Create placeholder page**

Replace `src/app/page.tsx`:
```typescript
export default function Home() {
  return (
    <div className="space-y-8">
      <header className="text-center">
        <h1 className="font-typewriter text-4xl font-bold text-teal">
          FaxApp
        </h1>
        <p className="mt-2 text-charcoal/60">
          Upload. Pay. Fax. No signup required.
        </p>
      </header>
    </div>
  );
}
```

**Step 6: Verify design system**

```bash
npm run dev
# Visit localhost:3000 - should see cream background, typewriter heading, Inter body text
```

**Step 7: Commit**

```bash
git add -A
git commit -m "feat: add retro-modern design system foundation"
```

---

## Task 3: Pricing Utility with TDD

**Files:**
- Create: `src/lib/pricing.ts`
- Create: `src/lib/__tests__/pricing.test.ts`

**Step 1: Write failing tests**

Create `src/lib/__tests__/pricing.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { calculatePrice, formatPrice, BASE_FEE, PER_PAGE_FEE } from '../pricing'

describe('pricing', () => {
  it('exports correct constants', () => {
    expect(BASE_FEE).toBe(199) // cents
    expect(PER_PAGE_FEE).toBe(20) // cents
  })

  it('calculates price for 1 page without cover page', () => {
    const result = calculatePrice(1, false)
    expect(result).toEqual({
      baseFee: 199,
      pageFee: 20,
      pageCount: 1,
      totalPages: 1,
      total: 219,
    })
  })

  it('calculates price for 5 pages without cover page', () => {
    const result = calculatePrice(5, false)
    expect(result).toEqual({
      baseFee: 199,
      pageFee: 100,
      pageCount: 5,
      totalPages: 5,
      total: 299,
    })
  })

  it('adds 1 page for cover page', () => {
    const result = calculatePrice(3, true)
    expect(result).toEqual({
      baseFee: 199,
      pageFee: 80,
      pageCount: 3,
      totalPages: 4,
      total: 279,
    })
  })

  it('formats cents to dollar string', () => {
    expect(formatPrice(199)).toBe('$1.99')
    expect(formatPrice(299)).toBe('$2.99')
    expect(formatPrice(1000)).toBe('$10.00')
    expect(formatPrice(0)).toBe('$0.00')
  })
})
```

**Step 2: Run tests to verify they fail**

```bash
npm run test:run -- src/lib/__tests__/pricing.test.ts
```

Expected: FAIL — module not found.

**Step 3: Write minimal implementation**

Create `src/lib/pricing.ts`:
```typescript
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
```

**Step 4: Run tests to verify they pass**

```bash
npm run test:run -- src/lib/__tests__/pricing.test.ts
```

Expected: All 5 tests PASS.

**Step 5: Commit**

```bash
git add src/lib/pricing.ts src/lib/__tests__/pricing.test.ts
git commit -m "feat: add pricing calculation utility with tests"
```

---

## Task 4: File Validation Utility with TDD

**Files:**
- Create: `src/lib/file-validation.ts`
- Create: `src/lib/__tests__/file-validation.test.ts`

**Step 1: Write failing tests**

Create `src/lib/__tests__/file-validation.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import {
  ACCEPTED_FORMATS,
  MAX_FILE_SIZE,
  validateFile,
  getFormatLabel,
} from '../file-validation'

describe('file validation', () => {
  it('defines accepted MIME types', () => {
    expect(ACCEPTED_FORMATS).toHaveProperty('application/pdf')
    expect(ACCEPTED_FORMATS).toHaveProperty('application/vnd.openxmlformats-officedocument.wordprocessingml.document')
    expect(ACCEPTED_FORMATS).toHaveProperty('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    expect(ACCEPTED_FORMATS).toHaveProperty('application/vnd.openxmlformats-officedocument.presentationml.presentation')
    expect(ACCEPTED_FORMATS).toHaveProperty('image/png')
    expect(ACCEPTED_FORMATS).toHaveProperty('image/jpeg')
    expect(ACCEPTED_FORMATS).toHaveProperty('image/tiff')
  })

  it('max file size is 20MB', () => {
    expect(MAX_FILE_SIZE).toBe(20 * 1024 * 1024)
  })

  it('accepts valid PDF file', () => {
    const file = new File(['test'], 'doc.pdf', { type: 'application/pdf' })
    Object.defineProperty(file, 'size', { value: 1024 })
    expect(validateFile(file)).toEqual({ valid: true })
  })

  it('rejects unsupported file type', () => {
    const file = new File(['test'], 'doc.txt', { type: 'text/plain' })
    Object.defineProperty(file, 'size', { value: 1024 })
    expect(validateFile(file)).toEqual({
      valid: false,
      error: 'Unsupported file format. Please upload PDF, DOCX, XLSX, PPTX, PNG, JPG, or TIFF.',
    })
  })

  it('rejects file over 20MB', () => {
    const file = new File(['test'], 'big.pdf', { type: 'application/pdf' })
    Object.defineProperty(file, 'size', { value: 21 * 1024 * 1024 })
    expect(validateFile(file)).toEqual({
      valid: false,
      error: 'File is too large. Maximum size is 20MB.',
    })
  })

  it('returns format labels', () => {
    expect(getFormatLabel('application/pdf')).toBe('PDF')
    expect(getFormatLabel('image/jpeg')).toBe('JPG')
    expect(getFormatLabel('text/plain')).toBe('Unknown')
  })
})
```

**Step 2: Run tests to verify they fail**

```bash
npm run test:run -- src/lib/__tests__/file-validation.test.ts
```

Expected: FAIL.

**Step 3: Write minimal implementation**

Create `src/lib/file-validation.ts`:
```typescript
export const ACCEPTED_FORMATS: Record<string, string[]> = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/tiff': ['.tif', '.tiff'],
}

export const MAX_FILE_SIZE = 20 * 1024 * 1024 // 20MB

const FORMAT_LABELS: Record<string, string> = {
  'application/pdf': 'PDF',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'XLSX',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PPTX',
  'image/png': 'PNG',
  'image/jpeg': 'JPG',
  'image/tiff': 'TIFF',
}

export interface ValidationResult {
  valid: boolean
  error?: string
}

export function validateFile(file: File): ValidationResult {
  if (!ACCEPTED_FORMATS[file.type]) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload PDF, DOCX, XLSX, PPTX, PNG, JPG, or TIFF.',
    }
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: 'File is too large. Maximum size is 20MB.',
    }
  }

  return { valid: true }
}

export function getFormatLabel(mimeType: string): string {
  return FORMAT_LABELS[mimeType] || 'Unknown'
}
```

**Step 4: Run tests to verify they pass**

```bash
npm run test:run -- src/lib/__tests__/file-validation.test.ts
```

Expected: All 6 tests PASS.

**Step 5: Commit**

```bash
git add src/lib/file-validation.ts src/lib/__tests__/file-validation.test.ts
git commit -m "feat: add file validation utility with tests"
```

---

## Task 5: Fax Number Validation Utility with TDD

**Files:**
- Create: `src/lib/fax-number.ts`
- Create: `src/lib/__tests__/fax-number.test.ts`

**Step 1: Write failing tests**

Create `src/lib/__tests__/fax-number.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { validateFaxNumber, formatFaxNumber, COUNTRY_CODES } from '../fax-number'

describe('fax number validation', () => {
  it('has US as first country code', () => {
    expect(COUNTRY_CODES[0]).toEqual({ code: '+1', country: 'US', label: 'United States (+1)' })
  })

  it('accepts valid US 10-digit number', () => {
    expect(validateFaxNumber('2025551234', '+1')).toEqual({ valid: true })
  })

  it('accepts number with dashes and spaces', () => {
    expect(validateFaxNumber('202-555-1234', '+1')).toEqual({ valid: true })
  })

  it('accepts number with parentheses', () => {
    expect(validateFaxNumber('(202) 555-1234', '+1')).toEqual({ valid: true })
  })

  it('rejects too-short number', () => {
    expect(validateFaxNumber('12345', '+1')).toEqual({
      valid: false,
      error: 'Please enter a valid 10-digit fax number.',
    })
  })

  it('rejects empty number', () => {
    expect(validateFaxNumber('', '+1')).toEqual({
      valid: false,
      error: 'Please enter a fax number.',
    })
  })

  it('formats number for API (digits only with country code)', () => {
    expect(formatFaxNumber('(202) 555-1234', '+1')).toBe('+12025551234')
    expect(formatFaxNumber('202-555-1234', '+1')).toBe('+12025551234')
  })
})
```

**Step 2: Run tests to verify they fail**

```bash
npm run test:run -- src/lib/__tests__/fax-number.test.ts
```

Expected: FAIL.

**Step 3: Write minimal implementation**

Create `src/lib/fax-number.ts`:
```typescript
export interface CountryCode {
  code: string
  country: string
  label: string
}

export const COUNTRY_CODES: CountryCode[] = [
  { code: '+1', country: 'US', label: 'United States (+1)' },
  { code: '+1', country: 'CA', label: 'Canada (+1)' },
  { code: '+44', country: 'GB', label: 'United Kingdom (+44)' },
  { code: '+61', country: 'AU', label: 'Australia (+61)' },
  { code: '+49', country: 'DE', label: 'Germany (+49)' },
]

export interface FaxNumberValidation {
  valid: boolean
  error?: string
}

function extractDigits(number: string): string {
  return number.replace(/\D/g, '')
}

export function validateFaxNumber(number: string, countryCode: string): FaxNumberValidation {
  if (!number.trim()) {
    return { valid: false, error: 'Please enter a fax number.' }
  }

  const digits = extractDigits(number)

  if (countryCode === '+1' && digits.length !== 10) {
    return { valid: false, error: 'Please enter a valid 10-digit fax number.' }
  }

  if (digits.length < 7) {
    return { valid: false, error: 'Please enter a valid fax number.' }
  }

  return { valid: true }
}

export function formatFaxNumber(number: string, countryCode: string): string {
  return `${countryCode}${extractDigits(number)}`
}
```

**Step 4: Run tests to verify they pass**

```bash
npm run test:run -- src/lib/__tests__/fax-number.test.ts
```

Expected: All 7 tests PASS.

**Step 5: Commit**

```bash
git add src/lib/fax-number.ts src/lib/__tests__/fax-number.test.ts
git commit -m "feat: add fax number validation utility with tests"
```

---

## Task 6: Upload API Route with TDD

**Files:**
- Create: `src/app/api/upload/route.ts`
- Create: `src/lib/file-storage.ts`
- Create: `src/lib/__tests__/file-storage.test.ts`

**Step 1: Write failing test for file storage**

Create `src/lib/__tests__/file-storage.test.ts`:
```typescript
import { describe, it, expect, afterEach } from 'vitest'
import { storeFile, getFile, deleteFile } from '../file-storage'
import fs from 'fs'
import path from 'path'

describe('file storage', () => {
  const testFiles: string[] = []

  afterEach(() => {
    testFiles.forEach(id => {
      try { deleteFile(id) } catch {}
    })
    testFiles.length = 0
  })

  it('stores a file and returns an ID', async () => {
    const buffer = Buffer.from('test content')
    const id = await storeFile(buffer, 'test.pdf', 'application/pdf')
    testFiles.push(id)
    expect(id).toBeTruthy()
    expect(typeof id).toBe('string')
  })

  it('retrieves a stored file', async () => {
    const buffer = Buffer.from('test content')
    const id = await storeFile(buffer, 'test.pdf', 'application/pdf')
    testFiles.push(id)
    const file = getFile(id)
    expect(file).not.toBeNull()
    expect(file!.originalName).toBe('test.pdf')
    expect(file!.mimeType).toBe('application/pdf')
  })

  it('deletes a stored file', async () => {
    const buffer = Buffer.from('test content')
    const id = await storeFile(buffer, 'test.pdf', 'application/pdf')
    deleteFile(id)
    const file = getFile(id)
    expect(file).toBeNull()
  })

  it('returns null for non-existent file', () => {
    expect(getFile('nonexistent')).toBeNull()
  })
})
```

**Step 2: Run test to verify it fails**

```bash
npm run test:run -- src/lib/__tests__/file-storage.test.ts
```

Expected: FAIL.

**Step 3: Implement file storage**

Create `src/lib/file-storage.ts`:
```typescript
import { v4 as uuidv4 } from 'uuid'
import fs from 'fs'
import path from 'path'
import os from 'os'

const UPLOAD_DIR = path.join(os.tmpdir(), 'faxapp-uploads')

interface StoredFile {
  filePath: string
  originalName: string
  mimeType: string
  size: number
}

function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true })
  }
}

export async function storeFile(buffer: Buffer, originalName: string, mimeType: string): Promise<string> {
  ensureUploadDir()
  const id = uuidv4()
  const ext = path.extname(originalName)
  const filePath = path.join(UPLOAD_DIR, `${id}${ext}`)
  const metaPath = path.join(UPLOAD_DIR, `${id}.json`)

  fs.writeFileSync(filePath, buffer)
  fs.writeFileSync(metaPath, JSON.stringify({
    filePath,
    originalName,
    mimeType,
    size: buffer.length,
  }))

  return id
}

export function getFile(id: string): StoredFile | null {
  const metaPath = path.join(UPLOAD_DIR, `${id}.json`)
  if (!fs.existsSync(metaPath)) return null

  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8'))
  if (!fs.existsSync(meta.filePath)) return null

  return meta
}

export function getFilePath(id: string): string | null {
  const file = getFile(id)
  return file?.filePath ?? null
}

export function deleteFile(id: string): void {
  const metaPath = path.join(UPLOAD_DIR, `${id}.json`)
  if (!fs.existsSync(metaPath)) return

  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8'))
  if (fs.existsSync(meta.filePath)) fs.unlinkSync(meta.filePath)
  fs.unlinkSync(metaPath)
}
```

**Step 4: Run tests to verify they pass**

```bash
npm run test:run -- src/lib/__tests__/file-storage.test.ts
```

Expected: All 4 tests PASS.

**Step 5: Implement upload API route**

Create `src/app/api/upload/route.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { storeFile } from '@/lib/file-storage'
import { ACCEPTED_FORMATS, MAX_FILE_SIZE } from '@/lib/file-validation'

export async function POST(request: NextRequest) {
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
  const id = await storeFile(buffer, file.name, file.type)

  // Page count estimation: for images it's 1, for documents we approximate
  let pageCount = 1
  if (file.type === 'application/pdf') {
    // Simple heuristic: count /Page occurrences in PDF buffer
    const text = buffer.toString('latin1')
    const matches = text.match(/\/Type\s*\/Page[^s]/g)
    pageCount = matches ? matches.length : 1
  }
  // For DOCX/XLSX/PPTX, default to 1 page - Phaxio handles conversion

  return NextResponse.json({
    fileId: id,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
    pageCount,
  })
}
```

**Step 6: Commit**

```bash
git add src/lib/file-storage.ts src/lib/__tests__/file-storage.test.ts src/app/api/upload/route.ts
git commit -m "feat: add file upload API route with temp storage"
```

---

## Task 7: Magic Byte File Validation with TDD

**Files:**
- Create: `src/lib/magic-bytes.ts`
- Create: `src/lib/__tests__/magic-bytes.test.ts`
- Modify: `src/app/api/upload/route.ts`

**Step 1: Write failing tests**

Create `src/lib/__tests__/magic-bytes.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { detectFileType } from '../magic-bytes'

describe('magic byte detection', () => {
  it('detects PDF by magic bytes', () => {
    const buffer = Buffer.from('%PDF-1.4 rest of content', 'ascii')
    expect(detectFileType(buffer)).toBe('application/pdf')
  })

  it('detects PNG by magic bytes', () => {
    const buffer = Buffer.alloc(16)
    buffer[0] = 0x89
    buffer[1] = 0x50 // P
    buffer[2] = 0x4e // N
    buffer[3] = 0x47 // G
    buffer[4] = 0x0d
    buffer[5] = 0x0a
    buffer[6] = 0x1a
    buffer[7] = 0x0a
    expect(detectFileType(buffer)).toBe('image/png')
  })

  it('detects JPEG by magic bytes', () => {
    const buffer = Buffer.alloc(4)
    buffer[0] = 0xff
    buffer[1] = 0xd8
    buffer[2] = 0xff
    expect(detectFileType(buffer)).toBe('image/jpeg')
  })

  it('detects TIFF (little-endian) by magic bytes', () => {
    const buffer = Buffer.alloc(4)
    buffer[0] = 0x49 // I
    buffer[1] = 0x49 // I
    buffer[2] = 0x2a
    buffer[3] = 0x00
    expect(detectFileType(buffer)).toBe('image/tiff')
  })

  it('detects TIFF (big-endian) by magic bytes', () => {
    const buffer = Buffer.alloc(4)
    buffer[0] = 0x4d // M
    buffer[1] = 0x4d // M
    buffer[2] = 0x00
    buffer[3] = 0x2a
    expect(detectFileType(buffer)).toBe('image/tiff')
  })

  it('detects ZIP-based formats (DOCX, XLSX, PPTX) by magic bytes', () => {
    const buffer = Buffer.alloc(4)
    buffer[0] = 0x50 // P
    buffer[1] = 0x4b // K
    buffer[2] = 0x03
    buffer[3] = 0x04
    expect(detectFileType(buffer)).toBe('application/zip')
  })

  it('returns null for unknown format', () => {
    const buffer = Buffer.from('random data here', 'ascii')
    expect(detectFileType(buffer)).toBeNull()
  })

  it('returns null for empty buffer', () => {
    const buffer = Buffer.alloc(0)
    expect(detectFileType(buffer)).toBeNull()
  })
})
```

**Step 2: Run tests to verify they fail**

```bash
npm run test:run -- src/lib/__tests__/magic-bytes.test.ts
```

Expected: FAIL — module not found.

**Step 3: Write minimal implementation**

Create `src/lib/magic-bytes.ts`:
```typescript
interface MagicSignature {
  bytes: number[]
  offset: number
  mimeType: string
}

const SIGNATURES: MagicSignature[] = [
  // PDF: %PDF
  { bytes: [0x25, 0x50, 0x44, 0x46], offset: 0, mimeType: 'application/pdf' },
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  { bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], offset: 0, mimeType: 'image/png' },
  // JPEG: FF D8 FF
  { bytes: [0xff, 0xd8, 0xff], offset: 0, mimeType: 'image/jpeg' },
  // TIFF little-endian: 49 49 2A 00
  { bytes: [0x49, 0x49, 0x2a, 0x00], offset: 0, mimeType: 'image/tiff' },
  // TIFF big-endian: 4D 4D 00 2A
  { bytes: [0x4d, 0x4d, 0x00, 0x2a], offset: 0, mimeType: 'image/tiff' },
  // ZIP (DOCX, XLSX, PPTX are ZIP-based): 50 4B 03 04
  { bytes: [0x50, 0x4b, 0x03, 0x04], offset: 0, mimeType: 'application/zip' },
]

export function detectFileType(buffer: Buffer): string | null {
  if (buffer.length < 4) return null

  for (const sig of SIGNATURES) {
    if (buffer.length < sig.offset + sig.bytes.length) continue

    const match = sig.bytes.every(
      (byte, i) => buffer[sig.offset + i] === byte
    )

    if (match) return sig.mimeType
  }

  return null
}

const ZIP_BASED_MIMES = new Set([
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
])

export function validateMagicBytes(buffer: Buffer, claimedMimeType: string): boolean {
  const detectedType = detectFileType(buffer)
  if (!detectedType) return false

  // ZIP-based Office formats: magic bytes show as application/zip
  if (ZIP_BASED_MIMES.has(claimedMimeType)) {
    return detectedType === 'application/zip'
  }

  return detectedType === claimedMimeType
}
```

**Step 4: Run tests to verify they pass**

```bash
npm run test:run -- src/lib/__tests__/magic-bytes.test.ts
```

Expected: All 8 tests PASS.

**Step 5: Integrate into upload API route**

Modify `src/app/api/upload/route.ts` — add after the MIME type check:
```typescript
import { validateMagicBytes } from '@/lib/magic-bytes'

// After: if (!ACCEPTED_FORMATS[file.type]) { ... }
// Add:
const buffer = Buffer.from(await file.arrayBuffer())

if (!validateMagicBytes(buffer, file.type)) {
  return NextResponse.json(
    { error: 'File content does not match its declared type' },
    { status: 400 }
  )
}
```

**Step 6: Commit**

```bash
git add src/lib/magic-bytes.ts src/lib/__tests__/magic-bytes.test.ts src/app/api/upload/route.ts
git commit -m "feat: add magic byte file validation for upload security"
```

---

## Task 8: Filename Sanitization with TDD

**Files:**
- Create: `src/lib/sanitize.ts`
- Create: `src/lib/__tests__/sanitize.test.ts`

**Step 1: Write failing tests**

Create `src/lib/__tests__/sanitize.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { sanitizeFilename, sanitizeText } from '../sanitize'

describe('sanitizeFilename', () => {
  it('passes through normal filenames', () => {
    expect(sanitizeFilename('document.pdf')).toBe('document.pdf')
  })

  it('strips path traversal', () => {
    expect(sanitizeFilename('../../../etc/passwd')).toBe('passwd')
    expect(sanitizeFilename('..\\..\\windows\\system32')).toBe('system32')
  })

  it('strips null bytes', () => {
    expect(sanitizeFilename('file\x00.pdf')).toBe('file.pdf')
  })

  it('replaces special characters with underscores', () => {
    expect(sanitizeFilename('my <file> "name".pdf')).toBe('my _file_ _name_.pdf')
  })

  it('truncates to max length', () => {
    const longName = 'a'.repeat(300) + '.pdf'
    const result = sanitizeFilename(longName)
    expect(result.length).toBeLessThanOrEqual(255)
    expect(result.endsWith('.pdf')).toBe(true)
  })

  it('handles empty string', () => {
    expect(sanitizeFilename('')).toBe('unnamed')
  })

  it('strips leading/trailing dots and spaces', () => {
    expect(sanitizeFilename('  .hidden.pdf  ')).toBe('hidden.pdf')
  })
})

describe('sanitizeText', () => {
  it('passes through normal text', () => {
    expect(sanitizeText('Hello World')).toBe('Hello World')
  })

  it('strips HTML tags', () => {
    expect(sanitizeText('<script>alert("xss")</script>Hello')).toBe('Hello')
  })

  it('strips null bytes', () => {
    expect(sanitizeText('hello\x00world')).toBe('helloworld')
  })

  it('trims whitespace', () => {
    expect(sanitizeText('  hello  ')).toBe('hello')
  })

  it('truncates to max length', () => {
    const result = sanitizeText('a'.repeat(2000), 500)
    expect(result.length).toBe(500)
  })
})
```

**Step 2: Run tests to verify they fail**

```bash
npm run test:run -- src/lib/__tests__/sanitize.test.ts
```

Expected: FAIL.

**Step 3: Write minimal implementation**

Create `src/lib/sanitize.ts`:
```typescript
const UNSAFE_FILENAME_CHARS = /[<>:"/\\|?*\x00-\x1f]/g
const MAX_FILENAME_LENGTH = 255

export function sanitizeFilename(filename: string): string {
  if (!filename || !filename.trim()) return 'unnamed'

  // Strip null bytes
  let clean = filename.replace(/\x00/g, '')

  // Strip path traversal (take only the last segment)
  clean = clean.replace(/\\/g, '/').split('/').pop() || 'unnamed'

  // Strip leading dots and spaces
  clean = clean.replace(/^[\s.]+/, '')

  // Replace unsafe characters
  clean = clean.replace(UNSAFE_FILENAME_CHARS, '_')

  // Trim trailing spaces
  clean = clean.trimEnd()

  if (!clean) return 'unnamed'

  // Truncate while preserving extension
  if (clean.length > MAX_FILENAME_LENGTH) {
    const extMatch = clean.match(/\.[^.]+$/)
    const ext = extMatch ? extMatch[0] : ''
    const maxBase = MAX_FILENAME_LENGTH - ext.length
    clean = clean.slice(0, maxBase) + ext
  }

  return clean
}

export function sanitizeText(text: string, maxLength: number = 1000): string {
  let clean = text

  // Strip null bytes
  clean = clean.replace(/\x00/g, '')

  // Strip HTML tags
  clean = clean.replace(/<[^>]*>/g, '')

  // Trim
  clean = clean.trim()

  // Truncate
  if (clean.length > maxLength) {
    clean = clean.slice(0, maxLength)
  }

  return clean
}
```

**Step 4: Run tests to verify they pass**

```bash
npm run test:run -- src/lib/__tests__/sanitize.test.ts
```

Expected: All tests PASS.

**Step 5: Integrate into upload and send-fax routes**

In `src/app/api/upload/route.ts`, sanitize the filename before storing:
```typescript
import { sanitizeFilename } from '@/lib/sanitize'

// Before storeFile call:
const safeName = sanitizeFilename(file.name)
const id = await storeFile(buffer, safeName, file.type)
```

In `src/app/api/send-fax/route.ts`, sanitize cover page text:
```typescript
import { sanitizeText } from '@/lib/sanitize'

// When building coverPageText:
if (coverPage.to) parts.push(`To: ${sanitizeText(coverPage.to, 200)}`)
if (coverPage.from) parts.push(`From: ${sanitizeText(coverPage.from, 200)}`)
if (coverPage.subject) parts.push(`Subject: ${sanitizeText(coverPage.subject, 200)}`)
if (coverPage.message) parts.push(`\n${sanitizeText(coverPage.message, 1000)}`)
```

**Step 6: Commit**

```bash
git add src/lib/sanitize.ts src/lib/__tests__/sanitize.test.ts src/app/api/upload/route.ts src/app/api/send-fax/route.ts
git commit -m "feat: add filename and text sanitization for security"
```

---

## Task 9: Rate Limiting with TDD

**Files:**
- Create: `src/lib/rate-limit.ts`
- Create: `src/lib/__tests__/rate-limit.test.ts`
- Modify: `src/app/api/upload/route.ts`

**Step 1: Write failing tests**

Create `src/lib/__tests__/rate-limit.test.ts`:
```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { RateLimiter } from '../rate-limit'

describe('RateLimiter', () => {
  let limiter: RateLimiter

  beforeEach(() => {
    limiter = new RateLimiter({ maxRequests: 3, windowMs: 1000 })
  })

  it('allows requests under the limit', () => {
    expect(limiter.check('ip-1')).toEqual({ allowed: true, remaining: 2 })
    expect(limiter.check('ip-1')).toEqual({ allowed: true, remaining: 1 })
    expect(limiter.check('ip-1')).toEqual({ allowed: true, remaining: 0 })
  })

  it('blocks requests over the limit', () => {
    limiter.check('ip-1')
    limiter.check('ip-1')
    limiter.check('ip-1')
    const result = limiter.check('ip-1')
    expect(result.allowed).toBe(false)
    expect(result.retryAfterMs).toBeGreaterThan(0)
  })

  it('tracks different IPs separately', () => {
    limiter.check('ip-1')
    limiter.check('ip-1')
    limiter.check('ip-1')
    expect(limiter.check('ip-1').allowed).toBe(false)
    expect(limiter.check('ip-2').allowed).toBe(true)
  })

  it('resets after window expires', async () => {
    const fastLimiter = new RateLimiter({ maxRequests: 1, windowMs: 50 })
    fastLimiter.check('ip-1')
    expect(fastLimiter.check('ip-1').allowed).toBe(false)
    await new Promise((r) => setTimeout(r, 60))
    expect(fastLimiter.check('ip-1').allowed).toBe(true)
  })
})
```

**Step 2: Run tests to verify they fail**

```bash
npm run test:run -- src/lib/__tests__/rate-limit.test.ts
```

Expected: FAIL.

**Step 3: Write minimal implementation**

Create `src/lib/rate-limit.ts`:
```typescript
interface RateLimitConfig {
  maxRequests: number
  windowMs: number
}

interface RateLimitEntry {
  count: number
  resetAt: number
}

interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfterMs?: number
}

export class RateLimiter {
  private store = new Map<string, RateLimitEntry>()
  private config: RateLimitConfig

  constructor(config: RateLimitConfig) {
    this.config = config
  }

  check(key: string): RateLimitResult {
    const now = Date.now()
    const entry = this.store.get(key)

    // Clean expired entry
    if (entry && now >= entry.resetAt) {
      this.store.delete(key)
    }

    const current = this.store.get(key)

    if (!current) {
      this.store.set(key, { count: 1, resetAt: now + this.config.windowMs })
      return { allowed: true, remaining: this.config.maxRequests - 1 }
    }

    if (current.count >= this.config.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterMs: current.resetAt - now,
      }
    }

    current.count++
    return { allowed: true, remaining: this.config.maxRequests - current.count }
  }
}

// Singleton instances for API routes
export const uploadLimiter = new RateLimiter({
  maxRequests: 10,
  windowMs: 60 * 60 * 1000, // 10 uploads per hour per IP
})

export const paymentLimiter = new RateLimiter({
  maxRequests: 20,
  windowMs: 60 * 60 * 1000, // 20 payment attempts per hour per IP
})
```

**Step 4: Run tests to verify they pass**

```bash
npm run test:run -- src/lib/__tests__/rate-limit.test.ts
```

Expected: All 4 tests PASS.

**Step 5: Integrate into API routes**

Add to `src/app/api/upload/route.ts` at the top of the POST handler:
```typescript
import { uploadLimiter } from '@/lib/rate-limit'

// At the start of POST handler:
const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
const rateCheck = uploadLimiter.check(ip)
if (!rateCheck.allowed) {
  return NextResponse.json(
    { error: 'Too many uploads. Please try again later.' },
    { status: 429, headers: { 'Retry-After': String(Math.ceil((rateCheck.retryAfterMs || 0) / 1000)) } }
  )
}
```

Add to `src/app/api/payment/route.ts` at the top of the POST handler:
```typescript
import { paymentLimiter } from '@/lib/rate-limit'

const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
const rateCheck = paymentLimiter.check(ip)
if (!rateCheck.allowed) {
  return NextResponse.json(
    { error: 'Too many payment attempts. Please try again later.' },
    { status: 429, headers: { 'Retry-After': String(Math.ceil((rateCheck.retryAfterMs || 0) / 1000)) } }
  )
}
```

**Step 6: Commit**

```bash
git add src/lib/rate-limit.ts src/lib/__tests__/rate-limit.test.ts src/app/api/upload/route.ts src/app/api/payment/route.ts
git commit -m "feat: add rate limiting for upload and payment endpoints"
```

---

## Task 10: Server-Side Price Verification

**Files:**
- Modify: `src/app/api/send-fax/route.ts`

**Step 1: Add price verification in send-fax route**

In `src/app/api/send-fax/route.ts`, after retrieving the PaymentIntent, verify the amount matches what we'd calculate server-side:

```typescript
import { calculatePrice } from '@/lib/pricing'

// After: const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
// Add:
const { fileId, faxNumber, pageCount, hasCoverPage } = paymentIntent.metadata
const expectedPrice = calculatePrice(Number(pageCount), hasCoverPage === 'true')

if (paymentIntent.amount !== expectedPrice.total) {
  return NextResponse.json(
    { error: 'Payment amount mismatch. Possible tampering detected.' },
    { status: 400 }
  )
}
```

**Step 2: Commit**

```bash
git add src/app/api/send-fax/route.ts
git commit -m "feat: add server-side price verification before fax dispatch"
```

---

## Task 11: Payment API Route

**Files:**
- Create: `src/app/api/payment/route.ts`
- Create: `src/lib/stripe.ts`

**Step 1: Create Stripe server helper**

Create `src/lib/stripe.ts`:
```typescript
import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2025-01-27.acacia',
})
```

**Step 2: Create payment API route**

Create `src/app/api/payment/route.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { calculatePrice } from '@/lib/pricing'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { pageCount, hasCoverPage, email, fileId, faxNumber } = body

  if (!pageCount || !email || !fileId || !faxNumber) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const price = calculatePrice(pageCount, hasCoverPage)

  const paymentIntent = await stripe.paymentIntents.create({
    amount: price.total,
    currency: 'usd',
    receipt_email: email,
    metadata: {
      fileId,
      faxNumber,
      pageCount: String(pageCount),
      hasCoverPage: String(hasCoverPage),
    },
  })

  return NextResponse.json({
    clientSecret: paymentIntent.client_secret,
    amount: price.total,
    breakdown: price,
  })
}
```

**Step 3: Commit**

```bash
git add src/lib/stripe.ts src/app/api/payment/route.ts
git commit -m "feat: add Stripe payment intent API route"
```

---

## Task 12: Send Fax API Route

**Files:**
- Create: `src/app/api/send-fax/route.ts`
- Create: `src/lib/phaxio.ts`

**Step 1: Create Phaxio helper**

Create `src/lib/phaxio.ts`:
```typescript
if (!process.env.PHAXIO_API_KEY || !process.env.PHAXIO_API_SECRET) {
  throw new Error('Phaxio API credentials are not set')
}

const PHAXIO_BASE_URL = 'https://api.phaxio.com/v2.1'

interface SendFaxOptions {
  to: string
  filePath: string
  coverPageText?: string
}

interface PhaxioResponse {
  success: boolean
  message: string
  data?: {
    id: number
  }
}

export async function sendFax(options: SendFaxOptions): Promise<PhaxioResponse> {
  const formData = new FormData()
  formData.append('to', options.to)

  // Read file and append as blob
  const fs = await import('fs')
  const fileBuffer = fs.readFileSync(options.filePath)
  const blob = new Blob([fileBuffer])
  formData.append('file', blob, 'document')

  if (options.coverPageText) {
    formData.append('cover_page', 'standard')
    formData.append('cover_page_text', options.coverPageText)
  }

  const response = await fetch(`${PHAXIO_BASE_URL}/faxes`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${Buffer.from(`${process.env.PHAXIO_API_KEY}:${process.env.PHAXIO_API_SECRET}`).toString('base64')}`,
    },
    body: formData,
  })

  return response.json()
}

export async function getFaxStatus(faxId: string): Promise<PhaxioResponse & { data?: { status: string } }> {
  const response = await fetch(`${PHAXIO_BASE_URL}/faxes/${faxId}`, {
    headers: {
      'Authorization': `Basic ${Buffer.from(`${process.env.PHAXIO_API_KEY}:${process.env.PHAXIO_API_SECRET}`).toString('base64')}`,
    },
  })

  return response.json()
}
```

**Step 2: Create send-fax API route**

Create `src/app/api/send-fax/route.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { sendFax } from '@/lib/phaxio'
import { getFilePath, deleteFile } from '@/lib/file-storage'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { paymentIntentId, coverPage } = body

  if (!paymentIntentId) {
    return NextResponse.json({ error: 'Missing payment intent ID' }, { status: 400 })
  }

  // Verify payment was successful
  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

  if (paymentIntent.status !== 'succeeded') {
    return NextResponse.json({ error: 'Payment not confirmed' }, { status: 400 })
  }

  const { fileId, faxNumber } = paymentIntent.metadata

  const filePath = getFilePath(fileId)
  if (!filePath) {
    return NextResponse.json({ error: 'File not found or expired' }, { status: 404 })
  }

  // Build cover page text if provided
  let coverPageText: string | undefined
  if (coverPage) {
    const parts = []
    if (coverPage.to) parts.push(`To: ${coverPage.to}`)
    if (coverPage.from) parts.push(`From: ${coverPage.from}`)
    if (coverPage.subject) parts.push(`Subject: ${coverPage.subject}`)
    if (coverPage.message) parts.push(`\n${coverPage.message}`)
    coverPageText = parts.join('\n')
  }

  const result = await sendFax({
    to: faxNumber,
    filePath,
    coverPageText,
  })

  if (!result.success) {
    return NextResponse.json({ error: result.message }, { status: 500 })
  }

  // Schedule file cleanup (delete after response)
  setTimeout(() => deleteFile(fileId), 5000)

  return NextResponse.json({
    faxId: result.data?.id,
    status: 'queued',
  })
}
```

**Step 3: Commit**

```bash
git add src/lib/phaxio.ts src/app/api/send-fax/route.ts
git commit -m "feat: add send-fax API route with Phaxio integration"
```

---

## Task 13: Fax Status API Route

**Files:**
- Create: `src/app/api/fax-status/[id]/route.ts`

**Step 1: Create status polling route**

Create `src/app/api/fax-status/[id]/route.ts`:
```typescript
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
```

**Step 2: Commit**

```bash
git add src/app/api/fax-status/
git commit -m "feat: add fax status polling API route"
```

---

## Task 14: Shared UI Components

**Files:**
- Create: `src/components/stamp-badge.tsx`
- Create: `src/components/torn-divider.tsx`
- Create: `src/components/paper-card.tsx`

**Step 1: Create StampBadge component**

Create `src/components/stamp-badge.tsx`:
```typescript
'use client'

import { motion } from 'framer-motion'

interface StampBadgeProps {
  text: string
  variant?: 'teal' | 'burnt' | 'red' | 'green'
  animate?: boolean
}

const variantStyles = {
  teal: 'text-teal border-teal',
  burnt: 'text-burnt border-burnt',
  red: 'text-red-600 border-red-600',
  green: 'text-green-700 border-green-700',
}

export function StampBadge({ text, variant = 'teal', animate = false }: StampBadgeProps) {
  const Wrapper = animate ? motion.span : 'span'
  const animateProps = animate
    ? {
        initial: { scale: 2, opacity: 0, rotate: -12 },
        animate: { scale: 1, opacity: 0.85, rotate: -3 },
        transition: { type: 'spring', stiffness: 300, damping: 15 },
      }
    : {}

  return (
    <Wrapper
      className={`stamp ${variantStyles[variant]}`}
      {...animateProps}
    >
      {text}
    </Wrapper>
  )
}
```

**Step 2: Create TornDivider component**

Create `src/components/torn-divider.tsx`:
```typescript
export function TornDivider() {
  return (
    <div className="torn-edge-bottom relative my-8 h-0" aria-hidden="true" />
  )
}
```

**Step 3: Create PaperCard component**

Create `src/components/paper-card.tsx`:
```typescript
'use client'

import { motion, type HTMLMotionProps } from 'framer-motion'
import { type ReactNode } from 'react'

interface PaperCardProps extends HTMLMotionProps<'div'> {
  children: ReactNode
  className?: string
}

export function PaperCard({ children, className = '', ...props }: PaperCardProps) {
  return (
    <motion.div
      className={`paper-texture rounded-lg border border-charcoal/10 bg-white/70 p-6 shadow-sm backdrop-blur-sm ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      {...props}
    >
      <div className="relative z-10">{children}</div>
    </motion.div>
  )
}
```

**Step 4: Commit**

```bash
git add src/components/
git commit -m "feat: add shared retro-modern UI components"
```

---

## Task 15: Upload Drop Zone Component

**Files:**
- Create: `src/components/upload-zone.tsx`
- Create: `src/components/__tests__/upload-zone.test.tsx`

**Step 1: Write failing test**

Create `src/components/__tests__/upload-zone.test.tsx`:
```typescript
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
```

**Step 2: Run test to verify it fails**

```bash
npm run test:run -- src/components/__tests__/upload-zone.test.tsx
```

**Step 3: Implement UploadZone**

Create `src/components/upload-zone.tsx`:
```typescript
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
                  onFileAccepted(null as unknown as File) // Signal to clear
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
                📠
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
```

**Step 4: Run tests to verify they pass**

```bash
npm run test:run -- src/components/__tests__/upload-zone.test.tsx
```

Expected: All 3 tests PASS.

**Step 5: Commit**

```bash
git add src/components/upload-zone.tsx src/components/__tests__/upload-zone.test.tsx
git commit -m "feat: add upload drop zone component with file preview"
```

---

## Task 16: Fax Configuration Form Component

**Files:**
- Create: `src/components/fax-config-form.tsx`

**Step 1: Implement configuration form**

Create `src/components/fax-config-form.tsx`:
```typescript
'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { COUNTRY_CODES } from '@/lib/fax-number'

interface CoverPageData {
  to: string
  from: string
  subject: string
  message: string
}

interface FaxConfigFormProps {
  faxNumber: string
  onFaxNumberChange: (value: string) => void
  countryCode: string
  onCountryCodeChange: (value: string) => void
  email: string
  onEmailChange: (value: string) => void
  hasCoverPage: boolean
  onCoverPageToggle: (value: boolean) => void
  coverPage: CoverPageData
  onCoverPageChange: (data: CoverPageData) => void
}

const inputClass =
  'w-full rounded border border-charcoal/15 bg-white/80 px-3 py-2 text-charcoal placeholder:text-charcoal/30 focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal'

export function FaxConfigForm({
  faxNumber,
  onFaxNumberChange,
  countryCode,
  onCountryCodeChange,
  email,
  onEmailChange,
  hasCoverPage,
  onCoverPageToggle,
  coverPage,
  onCoverPageChange,
}: FaxConfigFormProps) {
  return (
    <div className="space-y-5">
      {/* Fax Number */}
      <div>
        <label className="mb-1.5 block font-typewriter text-sm font-bold text-charcoal/70">
          Fax Number
        </label>
        <div className="flex gap-2">
          <select
            value={countryCode}
            onChange={(e) => onCountryCodeChange(e.target.value)}
            className="rounded border border-charcoal/15 bg-white/80 px-2 py-2 text-sm text-charcoal focus:border-teal focus:outline-none"
          >
            {COUNTRY_CODES.map((cc) => (
              <option key={`${cc.code}-${cc.country}`} value={cc.code}>
                {cc.label}
              </option>
            ))}
          </select>
          <input
            type="tel"
            value={faxNumber}
            onChange={(e) => onFaxNumberChange(e.target.value)}
            placeholder="(555) 123-4567"
            className={inputClass}
          />
        </div>
      </div>

      {/* Email for receipt */}
      <div>
        <label className="mb-1.5 block font-typewriter text-sm font-bold text-charcoal/70">
          Email (for payment receipt)
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="you@example.com"
          className={inputClass}
        />
      </div>

      {/* Cover Page Toggle */}
      <div>
        <button
          type="button"
          onClick={() => onCoverPageToggle(!hasCoverPage)}
          className="flex items-center gap-2 font-typewriter text-sm font-bold text-teal hover:text-teal-light"
        >
          <motion.span
            animate={{ rotate: hasCoverPage ? 90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            ▶
          </motion.span>
          Add Cover Page
        </button>

        <AnimatePresence>
          {hasCoverPage && (
            <motion.div
              initial={{ opacity: 0, height: 0, rotateX: -15 }}
              animate={{ opacity: 1, height: 'auto', rotateX: 0 }}
              exit={{ opacity: 0, height: 0, rotateX: -15 }}
              transition={{ duration: 0.3 }}
              className="mt-3 origin-top space-y-3 overflow-hidden"
            >
              {(['to', 'from', 'subject'] as const).map((field, i) => (
                <motion.div
                  key={field}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <label className="mb-1 block text-sm capitalize text-charcoal/60">
                    {field}
                  </label>
                  <input
                    type="text"
                    value={coverPage[field]}
                    onChange={(e) =>
                      onCoverPageChange({ ...coverPage, [field]: e.target.value })
                    }
                    placeholder={field === 'to' ? 'Recipient name' : field === 'from' ? 'Your name' : 'Subject line'}
                    className={inputClass}
                  />
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.24 }}
              >
                <label className="mb-1 block text-sm text-charcoal/60">Message</label>
                <textarea
                  value={coverPage.message}
                  onChange={(e) =>
                    onCoverPageChange({ ...coverPage, message: e.target.value })
                  }
                  placeholder="Optional message..."
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
```

**Step 2: Commit**

```bash
git add src/components/fax-config-form.tsx
git commit -m "feat: add fax configuration form with cover page toggle"
```

---

## Task 17: Price Summary Component

**Files:**
- Create: `src/components/price-summary.tsx`
- Create: `src/components/__tests__/price-summary.test.tsx`

**Step 1: Write failing test**

Create `src/components/__tests__/price-summary.test.tsx`:
```typescript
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
```

**Step 2: Run test to verify it fails**

```bash
npm run test:run -- src/components/__tests__/price-summary.test.tsx
```

**Step 3: Implement PriceSummary**

Create `src/components/price-summary.tsx`:
```typescript
'use client'

import { motion } from 'framer-motion'
import { calculatePrice, formatPrice } from '@/lib/pricing'

interface PriceSummaryProps {
  pageCount: number
  hasCoverPage: boolean
}

export function PriceSummary({ pageCount, hasCoverPage }: PriceSummaryProps) {
  const price = calculatePrice(pageCount, hasCoverPage)

  const lines = [
    { label: 'Base fee', value: formatPrice(price.baseFee) },
    {
      label: hasCoverPage ? `${pageCount} + cover` : `${pageCount} pages`,
      value: formatPrice(price.pageFee),
      sublabel: `${price.totalPages} x ${formatPrice(20)}`,
    },
  ]

  return (
    <div className="space-y-2 font-typewriter text-sm">
      {lines.map((line, i) => (
        <motion.div
          key={line.label}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.15 }}
          className="flex justify-between"
        >
          <span className="text-charcoal/60">{line.label}</span>
          <span className="text-charcoal">{line.value}</span>
        </motion.div>
      ))}

      <motion.div
        initial={{ opacity: 0, scale: 1.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.35, type: 'spring', stiffness: 300, damping: 15 }}
        className="flex justify-between border-t border-dashed border-charcoal/20 pt-2"
      >
        <span className="font-bold text-charcoal">Total</span>
        <span className="font-bold text-burnt">{formatPrice(price.total)}</span>
      </motion.div>
    </div>
  )
}
```

**Step 4: Run tests to verify they pass**

```bash
npm run test:run -- src/components/__tests__/price-summary.test.tsx
```

Expected: Both tests PASS.

**Step 5: Commit**

```bash
git add src/components/price-summary.tsx src/components/__tests__/price-summary.test.tsx
git commit -m "feat: add receipt-style price summary component"
```

---

## Task 18: Stripe Payment Component

**Files:**
- Create: `src/components/payment-form.tsx`
- Create: `src/lib/stripe-client.ts`

**Step 1: Create Stripe client-side helper**

Create `src/lib/stripe-client.ts`:
```typescript
import { loadStripe } from '@stripe/stripe-js'

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY

if (!publishableKey) {
  console.warn('Stripe publishable key not set')
}

export const stripePromise = publishableKey ? loadStripe(publishableKey) : null
```

**Step 2: Create payment form component**

Create `src/components/payment-form.tsx`:
```typescript
'use client'

import { useState } from 'react'
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js'
import { motion } from 'framer-motion'
import { stripePromise } from '@/lib/stripe-client'

interface PaymentFormInnerProps {
  onSuccess: (paymentIntentId: string) => void
  onError: (error: string) => void
  total: number
}

function PaymentFormInner({ onSuccess, onError, total }: PaymentFormInnerProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [isProcessing, setIsProcessing] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements) return

    setIsProcessing(true)

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    })

    if (error) {
      onError(error.message || 'Payment failed')
      setIsProcessing(false)
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      onSuccess(paymentIntent.id)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement
        options={{
          layout: 'tabs',
        }}
      />
      <motion.button
        type="submit"
        disabled={!stripe || isProcessing}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="w-full rounded-lg bg-burnt py-3 font-typewriter font-bold text-white transition-colors hover:bg-burnt-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isProcessing ? 'Processing...' : `Send Fax — $${(total / 100).toFixed(2)}`}
      </motion.button>
    </form>
  )
}

interface PaymentFormProps {
  clientSecret: string
  total: number
  onSuccess: (paymentIntentId: string) => void
  onError: (error: string) => void
}

export function PaymentForm({ clientSecret, total, onSuccess, onError }: PaymentFormProps) {
  if (!stripePromise) {
    return <p className="text-red-600">Stripe not configured</p>
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: {
          theme: 'flat',
          variables: {
            colorPrimary: '#1A5C5E',
            colorBackground: '#FFFDF9',
            colorText: '#2A2A2A',
            fontFamily: 'Inter, system-ui, sans-serif',
            borderRadius: '8px',
          },
        },
      }}
    >
      <PaymentFormInner onSuccess={onSuccess} onError={onError} total={total} />
    </Elements>
  )
}
```

**Step 3: Commit**

```bash
git add src/lib/stripe-client.ts src/components/payment-form.tsx
git commit -m "feat: add Stripe payment form component"
```

---

## Task 19: Sending Animation Component

**Files:**
- Create: `src/components/sending-animation.tsx`

**Step 1: Implement the hero sending animation**

Create `src/components/sending-animation.tsx`:
```typescript
'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { StampBadge } from './stamp-badge'

type FaxStatus = 'sending' | 'delivered' | 'failed'

interface SendingAnimationProps {
  status: FaxStatus
  faxId?: string | number
}

export function SendingAnimation({ status, faxId }: SendingAnimationProps) {
  return (
    <div className="flex flex-col items-center py-8">
      <AnimatePresence mode="wait">
        {status === 'sending' && (
          <motion.div
            key="sending"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center"
          >
            {/* Fax machine illustration */}
            <div className="relative mb-6">
              <motion.div className="text-6xl">📠</motion.div>

              {/* Paper feeding animation */}
              <motion.div
                className="absolute -top-8 left-1/2 h-10 w-8 -translate-x-1/2 rounded-sm bg-white shadow-md"
                animate={{
                  y: [0, 40],
                  opacity: [1, 0],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 1.5,
                  ease: 'easeIn',
                }}
              />
            </div>

            {/* Progress bar styled as thermal paper */}
            <div className="mb-4 h-2 w-48 overflow-hidden rounded-full bg-charcoal/10">
              <motion.div
                className="h-full bg-teal"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 15, ease: 'linear' }}
              />
            </div>

            <p className="font-typewriter text-sm text-charcoal/60">
              Sending your fax...
            </p>
          </motion.div>
        )}

        {status === 'delivered' && (
          <motion.div
            key="delivered"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.2 }}
              className="mb-6"
            >
              <StampBadge text="Delivered" variant="green" />
            </motion.div>

            <p className="font-typewriter text-charcoal/70">
              Your fax has been sent successfully.
            </p>
            {faxId && (
              <p className="mt-2 text-sm text-charcoal/40">
                Fax ID: {faxId}
              </p>
            )}
            <p className="mt-1 text-sm text-charcoal/40">
              A payment receipt has been sent to your email.
            </p>
          </motion.div>
        )}

        {status === 'failed' && (
          <motion.div
            key="failed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: 10 }}
              animate={{ scale: 1, rotate: -3 }}
              transition={{ type: 'spring', stiffness: 200, damping: 12 }}
              className="mb-6"
            >
              <StampBadge text="Undeliverable" variant="red" />
            </motion.div>

            <p className="font-typewriter text-charcoal/70">
              We couldn&apos;t deliver your fax.
            </p>
            <p className="mt-2 text-sm text-charcoal/40">
              Your payment has been refunded. Please check the fax number and try again.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
```

**Step 2: Commit**

```bash
git add src/components/sending-animation.tsx
git commit -m "feat: add retro fax sending animation component"
```

---

## Task 20: Main Page — Wire Everything Together

**Files:**
- Modify: `src/app/page.tsx`
- Create: `src/hooks/use-fax-flow.ts`

**Step 1: Create the orchestration hook**

Create `src/hooks/use-fax-flow.ts`:
```typescript
'use client'

import { useState, useCallback } from 'react'
import { type PriceBreakdown } from '@/lib/pricing'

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

export function useFaxFlow() {
  const [state, setState] = useState<FaxFlowState>({
    step: 'upload',
    uploadedFile: null,
    faxNumber: '',
    countryCode: '+1',
    email: '',
    hasCoverPage: false,
    coverPage: { to: '', from: '', subject: '', message: '' },
    clientSecret: null,
    priceBreakdown: null,
    faxStatus: 'sending',
    faxId: null,
    error: null,
    isLoading: false,
  })

  const update = (partial: Partial<FaxFlowState>) =>
    setState((prev) => ({ ...prev, ...partial }))

  const uploadFile = useCallback(async (file: File) => {
    update({ isLoading: true, error: null })
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error)

      update({
        uploadedFile: data,
        step: 'configure',
        isLoading: false,
      })
    } catch (err) {
      update({ error: (err as Error).message, isLoading: false })
    }
  }, [])

  const proceedToReview = useCallback(async () => {
    if (!state.uploadedFile) return
    update({ isLoading: true, error: null })

    try {
      const res = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageCount: state.uploadedFile.pageCount,
          hasCoverPage: state.hasCoverPage,
          email: state.email,
          fileId: state.uploadedFile.fileId,
          faxNumber: `${state.countryCode}${state.faxNumber.replace(/\D/g, '')}`,
        }),
      })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error)

      update({
        clientSecret: data.clientSecret,
        priceBreakdown: data.breakdown,
        step: 'review',
        isLoading: false,
      })
    } catch (err) {
      update({ error: (err as Error).message, isLoading: false })
    }
  }, [state.uploadedFile, state.hasCoverPage, state.email, state.faxNumber, state.countryCode])

  const sendFax = useCallback(async (paymentIntentId: string) => {
    update({ step: 'sending', faxStatus: 'sending', error: null })

    try {
      const res = await fetch('/api/send-fax', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentIntentId,
          coverPage: state.hasCoverPage ? state.coverPage : null,
        }),
      })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error)

      update({ faxId: String(data.faxId) })

      // Poll for status
      const pollStatus = async () => {
        const statusRes = await fetch(`/api/fax-status/${data.faxId}`)
        const statusData = await statusRes.json()

        if (statusData.status === 'success') {
          update({ faxStatus: 'delivered', step: 'complete' })
        } else if (statusData.status === 'failure') {
          update({ faxStatus: 'failed', step: 'complete' })
        } else {
          setTimeout(pollStatus, 3000)
        }
      }

      setTimeout(pollStatus, 3000)
    } catch (err) {
      update({ faxStatus: 'failed', step: 'complete', error: (err as Error).message })
    }
  }, [state.hasCoverPage, state.coverPage])

  const reset = useCallback(() => {
    setState({
      step: 'upload',
      uploadedFile: null,
      faxNumber: '',
      countryCode: '+1',
      email: '',
      hasCoverPage: false,
      coverPage: { to: '', from: '', subject: '', message: '' },
      clientSecret: null,
      priceBreakdown: null,
      faxStatus: 'sending',
      faxId: null,
      error: null,
      isLoading: false,
    })
  }, [])

  return {
    ...state,
    update,
    uploadFile,
    proceedToReview,
    sendFax,
    reset,
  }
}
```

**Step 2: Build the main page**

Replace `src/app/page.tsx`:
```typescript
'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useFaxFlow } from '@/hooks/use-fax-flow'
import { UploadZone } from '@/components/upload-zone'
import { FaxConfigForm } from '@/components/fax-config-form'
import { PriceSummary } from '@/components/price-summary'
import { PaymentForm } from '@/components/payment-form'
import { SendingAnimation } from '@/components/sending-animation'
import { PaperCard } from '@/components/paper-card'
import { TornDivider } from '@/components/torn-divider'
import { validateFaxNumber } from '@/lib/fax-number'

const sectionVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
}

export default function Home() {
  const flow = useFaxFlow()

  const canProceedToReview =
    flow.faxNumber.trim() &&
    flow.email.trim() &&
    validateFaxNumber(flow.faxNumber, flow.countryCode).valid

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="text-center">
        <h1 className="font-typewriter text-4xl font-bold text-teal">FaxApp</h1>
        <p className="mt-2 text-charcoal/60">
          Upload. Pay. Fax. No signup required.
        </p>
      </header>

      <AnimatePresence mode="wait">
        {/* Step 1: Upload */}
        {flow.step === 'upload' && (
          <motion.div key="upload" variants={sectionVariants} initial="hidden" animate="visible" exit="exit">
            <PaperCard>
              <h2 className="mb-4 font-typewriter text-lg font-bold text-teal">
                1. Upload Your Document
              </h2>
              <UploadZone
                onFileAccepted={flow.uploadFile}
                uploadedFile={flow.uploadedFile}
                isUploading={flow.isLoading}
                error={flow.error}
              />
            </PaperCard>
          </motion.div>
        )}

        {/* Step 2: Configure */}
        {flow.step === 'configure' && (
          <motion.div key="configure" variants={sectionVariants} initial="hidden" animate="visible" exit="exit" className="space-y-6">
            {/* File preview (collapsed) */}
            <PaperCard>
              <UploadZone
                onFileAccepted={(file) => {
                  if (!file) flow.update({ uploadedFile: null, step: 'upload' })
                  else flow.uploadFile(file)
                }}
                uploadedFile={flow.uploadedFile}
              />
            </PaperCard>

            <TornDivider />

            <PaperCard>
              <h2 className="mb-4 font-typewriter text-lg font-bold text-teal">
                2. Fax Details
              </h2>
              <FaxConfigForm
                faxNumber={flow.faxNumber}
                onFaxNumberChange={(v) => flow.update({ faxNumber: v })}
                countryCode={flow.countryCode}
                onCountryCodeChange={(v) => flow.update({ countryCode: v })}
                email={flow.email}
                onEmailChange={(v) => flow.update({ email: v })}
                hasCoverPage={flow.hasCoverPage}
                onCoverPageToggle={(v) => flow.update({ hasCoverPage: v })}
                coverPage={flow.coverPage}
                onCoverPageChange={(v) => flow.update({ coverPage: v })}
              />

              <motion.button
                onClick={flow.proceedToReview}
                disabled={!canProceedToReview || flow.isLoading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="mt-6 w-full rounded-lg bg-teal py-3 font-typewriter font-bold text-white transition-colors hover:bg-teal-light disabled:cursor-not-allowed disabled:opacity-50"
              >
                {flow.isLoading ? 'Loading...' : 'Continue to Payment'}
              </motion.button>

              {flow.error && (
                <p className="mt-2 text-center text-sm text-red-600">{flow.error}</p>
              )}
            </PaperCard>
          </motion.div>
        )}

        {/* Step 3: Review & Pay */}
        {flow.step === 'review' && flow.uploadedFile && flow.clientSecret && (
          <motion.div key="review" variants={sectionVariants} initial="hidden" animate="visible" exit="exit" className="space-y-6">
            <PaperCard>
              <h2 className="mb-4 font-typewriter text-lg font-bold text-teal">
                3. Review & Pay
              </h2>

              <div className="mb-4 space-y-1 text-sm text-charcoal/70">
                <p><span className="font-typewriter font-bold">File:</span> {flow.uploadedFile.fileName}</p>
                <p><span className="font-typewriter font-bold">To:</span> {flow.countryCode} {flow.faxNumber}</p>
                <p><span className="font-typewriter font-bold">Receipt:</span> {flow.email}</p>
                {flow.hasCoverPage && (
                  <p><span className="font-typewriter font-bold">Cover page:</span> Yes</p>
                )}
              </div>

              <TornDivider />

              <div className="mt-10">
                <PriceSummary
                  pageCount={flow.uploadedFile.pageCount}
                  hasCoverPage={flow.hasCoverPage}
                />
              </div>
            </PaperCard>

            <PaperCard>
              <PaymentForm
                clientSecret={flow.clientSecret}
                total={flow.priceBreakdown?.total ?? 0}
                onSuccess={flow.sendFax}
                onError={(err) => flow.update({ error: err })}
              />
              {flow.error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-3 text-center"
                >
                  <span className="stamp border-red-600 text-red-600">Return to Sender</span>
                  <p className="mt-2 text-sm text-red-600">{flow.error}</p>
                </motion.div>
              )}
            </PaperCard>

            <button
              onClick={() => flow.update({ step: 'configure', clientSecret: null })}
              className="block w-full text-center text-sm text-charcoal/40 hover:text-charcoal/60"
            >
              &larr; Back to details
            </button>
          </motion.div>
        )}

        {/* Step 4: Sending / Complete */}
        {(flow.step === 'sending' || flow.step === 'complete') && (
          <motion.div key="sending" variants={sectionVariants} initial="hidden" animate="visible" exit="exit">
            <PaperCard>
              <SendingAnimation status={flow.faxStatus} faxId={flow.faxId ?? undefined} />

              {flow.step === 'complete' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-6 text-center"
                >
                  <button
                    onClick={flow.reset}
                    className="font-typewriter text-sm text-teal hover:text-teal-light"
                  >
                    Send another fax
                  </button>
                </motion.div>
              )}
            </PaperCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
```

**Step 3: Verify the app runs**

```bash
npm run dev
# Visit localhost:3000 - should see the full upload flow (payment won't work without keys)
```

**Step 4: Commit**

```bash
git add src/hooks/use-fax-flow.ts src/app/page.tsx
git commit -m "feat: wire up complete fax sending flow on main page"
```

---

## Task 21: Run All Tests & Final Verification

**Step 1: Run all unit tests**

```bash
npm run test:run
```

Expected: All tests pass (pricing, file-validation, fax-number, file-storage, upload-zone, price-summary).

**Step 2: Run the dev server and visually verify**

```bash
npm run dev
```

Check:
- Cream background with paper texture
- Typewriter headings, Inter body text
- Upload drop zone with format badges
- Drag and drop interaction
- Step transitions animate smoothly

**Step 3: Run build to verify no TypeScript errors**

```bash
npm run build
```

Expected: Build succeeds with no errors.

**Step 4: Commit any fixes**

If any tests or build fail, fix and commit.

```bash
git add -A
git commit -m "fix: resolve build and test issues"
```

---

## Summary

| Task | Description | Estimated Steps |
|------|-------------|----------------|
| 1 | Project scaffolding | 7 |
| 2 | Design system foundation | 7 |
| 3 | Pricing utility (TDD) | 5 |
| 4 | File validation utility (TDD) | 5 |
| 5 | Fax number validation (TDD) | 5 |
| 6 | Upload API route + file storage (TDD) | 6 |
| 7 | Magic byte file validation (TDD) | 6 |
| 8 | Filename & text sanitization (TDD) | 6 |
| 9 | Rate limiting (TDD) | 6 |
| 10 | Server-side price verification | 2 |
| 11 | Payment API route | 3 |
| 12 | Send fax API route | 3 |
| 13 | Fax status API route | 2 |
| 14 | Shared UI components | 4 |
| 15 | Upload zone component (TDD) | 5 |
| 16 | Fax config form component | 2 |
| 17 | Price summary component (TDD) | 5 |
| 18 | Stripe payment component | 3 |
| 19 | Sending animation component | 2 |
| 20 | Main page wiring | 4 |
| 21 | Final verification | 4 |
| **Total** | | **92 steps** |
