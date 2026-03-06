'use client'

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

const labelClass = 'block text-sm font-medium text-charcoal/70 mb-1'

const coverPageFields = [
  { key: 'to' as const, label: 'To', placeholder: 'Recipient name' },
  { key: 'from' as const, label: 'From', placeholder: 'Your name' },
  { key: 'subject' as const, label: 'Subject', placeholder: 'Fax subject' },
] as const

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
    <div className="space-y-4">
      {/* Fax Number */}
      <div>
        <label className={labelClass}>Fax Number</label>
        <div className="flex gap-2">
          <select
            value={countryCode}
            onChange={(e) => onCountryCodeChange(e.target.value)}
            className="rounded border border-charcoal/15 bg-white/80 px-2 py-2 text-sm text-charcoal focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal"
          >
            {COUNTRY_CODES.map((cc) => (
              <option key={`${cc.country}-${cc.code}`} value={cc.code}>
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

      {/* Email */}
      <div>
        <label className={labelClass}>Confirmation Email</label>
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
          className="flex items-center gap-2 text-sm font-medium text-charcoal/70 transition-colors hover:text-teal"
        >
          <motion.span
            animate={{ rotate: hasCoverPage ? 90 : 0 }}
            transition={{ duration: 0.2 }}
            className="inline-block"
          >
            &#9654;
          </motion.span>
          Add Cover Page
        </button>
      </div>

      {/* Cover Page Fields with 3D fold animation */}
      <AnimatePresence>
        {hasCoverPage && (
          <motion.div
            initial={{ rotateX: -90, opacity: 0, height: 0 }}
            animate={{ rotateX: 0, opacity: 1, height: 'auto' }}
            exit={{ rotateX: -90, opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            style={{ transformOrigin: 'top center', perspective: 800 }}
            className="overflow-hidden"
          >
            <div className="space-y-3 rounded-lg border border-charcoal/10 bg-white/50 p-4">
              {coverPageFields.map((field, i) => (
                <motion.div
                  key={field.key}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.08, duration: 0.3 }}
                >
                  <label className={labelClass}>{field.label}</label>
                  <input
                    type="text"
                    value={coverPage[field.key]}
                    onChange={(e) =>
                      onCoverPageChange({ ...coverPage, [field.key]: e.target.value })
                    }
                    placeholder={field.placeholder}
                    className={inputClass}
                  />
                </motion.div>
              ))}

              {/* Message textarea with staggered appearance */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + coverPageFields.length * 0.08, duration: 0.3 }}
              >
                <label className={labelClass}>Message</label>
                <textarea
                  value={coverPage.message}
                  onChange={(e) =>
                    onCoverPageChange({ ...coverPage, message: e.target.value })
                  }
                  placeholder="Optional message for the cover page..."
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
