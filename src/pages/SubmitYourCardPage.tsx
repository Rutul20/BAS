import { useRef } from 'react'
import { Navbar, Footer, SubmissionForm, BackToTop, GlassBackdrop } from '../components'
import { useBackdropColor } from '../hooks/useHomeMotion'

export default function SubmitYourCardPage(): JSX.Element {
  const rootRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  useBackdropColor(rootRef, backdropRef)

  return (
    <div ref={rootRef} className="min-h-screen t-head flex flex-col font-sans">
      <GlassBackdrop ref={backdropRef} />
      <Navbar />

      <main className="flex-grow relative z-10 pt-24 sm:pt-32 pb-20">
        {/* Header - Bold Modernist Style */}
        <section data-bg="#14213D" data-tone="dark" className="pt-16 sm:pt-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl sm:text-5xl font-black t-head tracking-[-0.035em] leading-tight">
              Submit Your Card for Grading
            </h1>
            <p className="mt-3 text-base sm:text-lg t-body leading-relaxed">
              Upload clear photographs of your card front and reverse, and provide collectible details for our laboratory intake review.
            </p>
          </div>
        </section>

        {/* Clean Form Container */}
        <section data-bg="#000000" data-tone="dark" className="py-12">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="g-card p-6 sm:p-10">
              <SubmissionForm />
            </div>
          </div>
        </section>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
      <BackToTop />
    </div>
  )
}
