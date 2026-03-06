# FaxApp Design Document

## Overview

A single-page fax sending app with a retro-modern design aesthetic. No accounts, no friction. Upload a document, configure the fax, pay, and send.

## User Flow

1. **Upload** - Drop a document onto the page (PDF, DOCX, XLSX, PPTX, PNG, JPG, TIFF). Drag-and-drop zone with paper-feed animation. File validated client-side for type and size (max 20MB). Page count extracted and displayed.

2. **Configure** - Enter recipient fax number (country code picker, default US +1). Optionally toggle on a cover page with To name, From name, Subject, and Message fields. Enter email address for payment receipt.

3. **Review & Pay** - Summary card shows document name, page count, cover page status, recipient number, and price breakdown. Stripe Payment Element below for card / Apple Pay / Google Pay.

4. **Send & Confirm** - On successful payment, fax dispatched via Phaxio. Retro "sending" animation plays. Confirmation screen shows fax ID, delivery status (live polling), and estimated delivery time.

## Pricing

- $1.99 base fee + $0.20 per page
- Cover page counts as +1 page

## Supported Formats

PDF, DOCX, XLSX, PPTX, PNG, JPG, TIFF

## Architecture

### Frontend (Next.js)

- Next.js 14+ (App Router) - Single page with API routes
- Tailwind CSS - Utility-first styling
- Framer Motion - Animations and transitions
- @stripe/react-stripe-js - Embedded payment form
- react-dropzone - File upload handling

### Backend (Next.js API Routes)

- `POST /api/upload` - Receive file, validate, extract page count, store temporarily. Returns file ID + page count.
- `POST /api/payment` - Create Stripe PaymentIntent with calculated amount and customer email.
- `POST /api/send-fax` - After payment confirmation, send fax via Phaxio API.
- `GET /api/fax-status/[id]` - Poll fax delivery status from Phaxio.

### External Services

- **Stripe** - Payment processing + automatic payment receipt emails
- **Phaxio** - Fax delivery
- **Vercel** - Hosting

### File Handling

- Uploaded files stored temporarily in /tmp or Vercel Blob during the transaction
- Files deleted after fax is confirmed sent or after 1 hour, whichever comes first
- No database needed - everything is transactional and stateless

## Design System

### Retro-Modern Aesthetic

Blends vintage fax/paper aesthetics with modern UI.

### Color Palette

- Background: Warm off-white/cream (#F5F0E8) - aged paper feel
- Primary accent: Deep teal (#1A5C5E) - sophisticated, pairs with warm tones
- Secondary accent: Burnt orange (#C4652E) - retro warmth, used for CTAs
- Text: Charcoal (#2A2A2A) on light, cream on dark elements
- Cards: Semi-transparent white with subtle paper texture overlay

### Typography

- Headings: Typewriter/slab-serif font (Courier Prime or Rokkitt) - retro nod
- Body: Clean sans-serif (Inter) - modern readability
- The contrast between heading and body fonts is the core retro-modern tension

### Signature UI Elements

- Paper texture - Subtle noise/grain overlay on cards and backgrounds
- Torn paper edges - CSS/SVG torn-edge dividers between sections
- Stamp-style badges - Status indicators styled like ink stamps (READY, SENDING, DELIVERED)
- Fax machine send animation - Paper feeds into a stylized fax machine illustration
- Micro-interactions - Typewriter-style text reveal, subtle page curl on upload preview

### Layout

- Centered single-column, max-width ~640px - feels like a document/letter
- Generous vertical spacing, step-by-step vertical progression
- Each step revealed with smooth Framer Motion transitions

## Key Interactions & Animations

### Upload Zone

- Idle: Dashed border with breathing animation, fax machine icon, "Drop your document here"
- Drag hover: Border solidifies, background warms, icon animates (paper sliding in)
- Success: File preview card slides up with paper-unfurl animation (filename, format icon, page count, file size)
- Format badges (PDF, DOCX, etc.) displayed below drop zone

### Cover Page Toggle

- Flips open like a folded piece of paper (3D CSS transform)
- Form fields appear with staggered typewriter-style fade-in

### Price Calculator

- Price breakdown animates in like an old receipt printer, line by line
- Total "stamps" into place with rubber-stamp bounce effect

### Fax Sending Animation (Hero Moment)

- Stylized flat-illustration fax machine appears center screen
- Document feeds into it page by page
- Progress bar styled like a thermal paper strip
- Optional sound effect (off by default) - classic fax dial tone
- Completion: Big ink-stamp "DELIVERED" slams onto screen with bounce

### Error States

- Invalid file type: Card shakes with red "REJECTED" stamp
- Payment failure: Styled as "RETURN TO SENDER" stamp
- Fax failure: "UNDELIVERABLE" stamp with retry option

## Receipts

- **Payment receipt:** Stripe sends automatic email receipt to the user's provided email
- **Delivery confirmation:** On-screen only - live status updates (sending -> delivered) with fax ID

## Key Decisions

- No auth / no accounts - fully anonymous, zero friction
- No database - stateless, transactional
- Phaxio for fax delivery - clean API, developer-friendly
- Stripe embedded Payment Element - no redirects, supports Apple Pay / Google Pay
- Vercel for hosting - natural fit for Next.js
