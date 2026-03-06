'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useFaxFlow } from '@/hooks/use-fax-flow'
import { validateFaxNumber, formatFaxNumber } from '@/lib/fax-number'
import { calculatePrice } from '@/lib/pricing'
import { UploadZone } from '@/components/upload-zone'
import { FaxConfigForm } from '@/components/fax-config-form'
import { PriceSummary } from '@/components/price-summary'
import { PaymentForm } from '@/components/payment-form'
import { SendingAnimation } from '@/components/sending-animation'
import { PaperCard } from '@/components/paper-card'
import { TornDivider } from '@/components/torn-divider'

const sectionVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
}

export default function Home() {
  const {
    step,
    uploadedFile,
    faxNumber,
    countryCode,
    email,
    hasCoverPage,
    coverPage,
    clientSecret,
    priceBreakdown,
    faxStatus,
    faxId,
    error,
    isLoading,
    uploadFile,
    proceedToReview,
    sendFax,
    reset,
    update,
  } = useFaxFlow()

  const faxNumberValid = validateFaxNumber(faxNumber, countryCode).valid
  const canContinue = faxNumberValid && email.trim().length > 0

  return (
    <div className="mx-auto max-w-xl space-y-8 px-4 py-12">
      <header className="text-center">
        <h1 className="font-typewriter text-4xl font-bold text-teal">
          FaxApp
        </h1>
        <p className="mt-2 text-charcoal/60">
          Upload. Pay. Fax. No signup required.
        </p>
      </header>

      <AnimatePresence mode="wait">
        {/* Step: Upload */}
        {step === 'upload' && (
          <motion.div
            key="upload"
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <PaperCard>
              <UploadZone
                onFileAccepted={uploadFile}
                isUploading={isLoading}
                error={error}
              />
            </PaperCard>
          </motion.div>
        )}

        {/* Step: Configure */}
        {step === 'configure' && (
          <motion.div
            key="configure"
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="space-y-0"
          >
            <PaperCard>
              <UploadZone
                onFileAccepted={(file) => {
                  if (!file) {
                    update({ uploadedFile: null, step: 'upload' })
                  } else {
                    uploadFile(file)
                  }
                }}
                uploadedFile={uploadedFile}
              />
            </PaperCard>

            <TornDivider />

            <PaperCard>
              <FaxConfigForm
                faxNumber={faxNumber}
                onFaxNumberChange={(value) => update({ faxNumber: value })}
                countryCode={countryCode}
                onCountryCodeChange={(value) => update({ countryCode: value })}
                email={email}
                onEmailChange={(value) => update({ email: value })}
                hasCoverPage={hasCoverPage}
                onCoverPageToggle={(value) => update({ hasCoverPage: value })}
                coverPage={coverPage}
                onCoverPageChange={(data) => update({ coverPage: data })}
              />

              <motion.button
                onClick={proceedToReview}
                disabled={!canContinue || isLoading}
                className="mt-6 w-full rounded-lg bg-teal px-6 py-3 font-typewriter text-lg font-bold uppercase tracking-wider text-white shadow-md transition-colors hover:bg-teal-light disabled:cursor-not-allowed disabled:opacity-50"
                whileHover={canContinue && !isLoading ? { scale: 1.02 } : undefined}
                whileTap={canContinue && !isLoading ? { scale: 0.98 } : undefined}
              >
                {isLoading ? 'Preparing...' : 'Continue to Payment'}
              </motion.button>

              {error && (
                <p className="mt-3 text-center text-sm text-red-600">{error}</p>
              )}
            </PaperCard>
          </motion.div>
        )}

        {/* Step: Review & Pay */}
        {step === 'review' && (
          <motion.div
            key="review"
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="space-y-6"
          >
            <PaperCard>
              <h2 className="mb-4 font-typewriter text-lg font-bold text-charcoal">
                Review Your Fax
              </h2>

              <div className="space-y-3 text-sm text-charcoal/80">
                <div className="flex justify-between">
                  <span className="text-charcoal/50">File</span>
                  <span className="font-medium">{uploadedFile?.fileName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal/50">Pages</span>
                  <span className="font-medium">{uploadedFile?.pageCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal/50">Fax Number</span>
                  <span className="font-typewriter font-medium">
                    {formatFaxNumber(faxNumber, countryCode)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal/50">Email</span>
                  <span className="font-medium">{email}</span>
                </div>
                {hasCoverPage && (
                  <div className="flex justify-between">
                    <span className="text-charcoal/50">Cover Page</span>
                    <span className="font-medium">Included</span>
                  </div>
                )}
              </div>

              <div className="mt-4 border-t border-charcoal/10 pt-4">
                <PriceSummary
                  pageCount={uploadedFile?.pageCount ?? 0}
                  hasCoverPage={hasCoverPage}
                />
              </div>
            </PaperCard>

            <PaperCard>
              {clientSecret && priceBreakdown && (
                <PaymentForm
                  clientSecret={clientSecret}
                  amount={priceBreakdown.total}
                  onSuccess={sendFax}
                  onError={(err) => update({ error: err })}
                />
              )}

              {error && (
                <p className="mt-3 text-center text-sm text-red-600">{error}</p>
              )}
            </PaperCard>

            <div className="text-center">
              <button
                onClick={() => update({ step: 'configure', clientSecret: null, error: null })}
                className="text-sm text-charcoal/50 underline transition-colors hover:text-teal"
              >
                Back to details
              </button>
            </div>
          </motion.div>
        )}

        {/* Step: Sending / Complete */}
        {(step === 'sending' || step === 'complete') && (
          <motion.div
            key="sending"
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <PaperCard>
              <SendingAnimation
                status={faxStatus}
                faxId={faxId ?? undefined}
                errorMessage={error ?? undefined}
              />

              {step === 'complete' && (
                <motion.div
                  className="mt-6 text-center"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 }}
                >
                  <button
                    onClick={reset}
                    className="rounded-lg border-2 border-teal px-6 py-2 font-typewriter text-sm font-bold uppercase tracking-wider text-teal transition-colors hover:bg-teal hover:text-white"
                  >
                    Send Another Fax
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
