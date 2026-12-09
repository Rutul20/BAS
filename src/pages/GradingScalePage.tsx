import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Shield, Target, Sparkles, Award, Info, ArrowRight } from 'lucide-react'
import { Navbar, Footer, BackToTop, GlassBackdrop } from '../components'
import { gradingScale, type Grade } from '../data/gradingScaleData'
import { useBackdropColor } from '../hooks/useHomeMotion'

interface FactorSummary {
  name: string
  tolerance: string
  desc: string
  icon: typeof Target
  headerBg: string
  headerText: string
  badgeBg: string
}

interface TierLegendItem {
  tierName: string
  grades: string
  badgeBg: string
}

export default function GradingScalePage(): JSX.Element {
  // 4 factors mapped explicitly to the palette with vibrant banners
  const factorSummaries: FactorSummary[] = [
    {
      name: 'Centering',
      tolerance: '55/45 or better for 10',
      desc: 'Precision digital measurement of artwork borders front and reverse.',
      icon: Target,
      headerBg: 'bg-[#14213D]',
      headerText: 'text-white',
      badgeBg: 'bg-[#14213D] text-white'
    },
    {
      name: 'Corners',
      tolerance: 'Four razor-sharp points',
      desc: '10x-40x stereomicroscopic check for whitening, fraying, or blunting.',
      icon: Sparkles,
      headerBg: 'bg-[#FCA311]',
      headerText: 't-head',
      badgeBg: 'bg-[#FCA311] t-head'
    },
    {
      name: 'Edges',
      tolerance: 'No chipping or silvering',
      desc: 'Perimeter examination for rough cuts, dents, or edge wear.',
      icon: Shield,
      headerBg: 'bg-[#003566]',
      headerText: 'text-white',
      badgeBg: 'bg-[#003566] text-white'
    },
    {
      name: 'Surface',
      tolerance: 'Flawless original gloss',
      desc: '395nm UV blacklight detection for scratches, print defects, or creases.',
      icon: Award,
      headerBg: 'bg-[#000000]',
      headerText: 'text-white',
      badgeBg: 'bg-[#000000] text-white'
    }
  ]

  // The key grade tiers mapped explicitly to the 4 palette colors
  const tierLegends: TierLegendItem[] = [
    {
      tierName: 'Pristine & Gem Tier',
      grades: '10 - 9.5',
      badgeBg: 'bg-[#FCA311] t-head font-black'
    },
    {
      tierName: 'Mint Tier',
      grades: '9 - 8.5',
      badgeBg: 'bg-[#14213D] text-white font-black'
    },
    {
      tierName: 'Near Mint Tier',
      grades: '8 - 7',
      badgeBg: 'bg-[#003566] text-white font-black'
    },
    {
      tierName: 'Played & Vintage',
      grades: '6.5 - 1',
      badgeBg: 'bg-[#000000] text-white font-black'
    }
  ]

  const rootRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  useBackdropColor(rootRef, backdropRef)

  return (
    <div ref={rootRef} className="min-h-screen t-head flex flex-col font-sans">
      <GlassBackdrop ref={backdropRef} />
      <Navbar />

      <main className="flex-grow relative z-10 pt-24 sm:pt-32">
        {/* Header - Bold Modernist Style */}
        <section data-bg="#14213D" data-tone="dark" className="pt-16 sm:pt-20 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black t-head tracking-[-0.035em] leading-tight">
              10-Point Card Grading Scale
            </h1>
            <p className="mt-4 text-base sm:text-lg t-body max-w-3xl leading-relaxed">
              Standardized condition benchmarks for collectible trading cards. Each grade corresponds to specific laboratory tolerances across centering, corners, edges, and surface.
            </p>
          </div>
        </section>

        {/* The 4 Criteria Summary */}
        <section data-bg="#000000" data-tone="dark" className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl sm:text-4xl font-black t-head tracking-tight mb-8">
              The Four Evaluation Criteria
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {factorSummaries.map((f: FactorSummary) => {
                const IconComponent = f.icon
                return (
                  <div key={f.name} className="g-card p-6 space-y-3 transition-transform hover:-translate-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-black uppercase tracking-tight t-head">{f.name}</h3>
                      <div className={`p-2.5 rounded-full ${f.headerBg} ${f.headerText} shadow-[0_10px_20px_-10px_rgba(0,0,0,0.6)]`}>
                        <IconComponent className="w-5 h-5 stroke-[2.5]" />
                      </div>
                    </div>
                    <span className={`inline-block px-3 py-1 rounded-full text-[11px] font-mono font-black uppercase tracking-wide ${f.badgeBg}`}>
                      {f.tolerance}
                    </span>
                    <p className="text-xs sm:text-sm t-body leading-relaxed pt-1">{f.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Complete 10-Point Scale Comparison Table */}
        <section data-bg="#003566" data-tone="dark" className="py-10 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl sm:text-4xl font-black t-head tracking-tight">
                  Grading Hierarchy Reference
                </h2>
                <p className="text-sm t-body mt-1">
                  All 19 official grades from Gem Mint 10 down to Poor 1
                </p>
              </div>

              <Link
                to="/submit"
                className="g-btn g-btn-primary self-start sm:self-auto"
              >
                <span>Submit Cards</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 5-Color Tier Badges Legend Bar */}
            <div className="g-card mb-8 p-6">
              <span className="text-xs font-black uppercase tracking-wider t-head block mb-4">
                Condition Tier Color Classification:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                {tierLegends.map((tier: TierLegendItem) => (
                  <div key={tier.tierName} className="flex items-center gap-2.5">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-black min-w-[48px] text-center ${tier.badgeBg}`}>
                      {tier.grades}
                    </span>
                    <span className="font-bold t-head">{tier.tierName}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* High-contrast architectural table */}
            <div className="g-card overflow-x-auto overflow-y-hidden">
              <table className="w-full min-w-[720px] text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#14213D] text-white font-black text-xs uppercase tracking-wider">
                    <th className="py-4 px-4 w-28">Grade</th>
                    <th className="py-4 px-4 w-48">Name</th>
                    <th className="py-4 px-4 w-40 font-mono">Centering (F/B)</th>
                    <th className="py-4 px-4">Condition Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {gradingScale.map((grade: Grade) => (
                    <tr
                      key={grade.displayNumber}
                      className="hover:bg-[#003566]/10 transition-colors"
                    >
                      {/* Grade Badge */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-black text-center min-w-[50px] ${grade.badgeColor}`}>
                          {grade.displayNumber}
                        </span>
                      </td>

                      {/* Grade Name */}
                      <td className="py-3.5 px-4 font-black t-head text-sm">
                        {grade.name}
                      </td>

                      {/* Centering Limit */}
                      <td className="py-3.5 px-4 font-mono font-bold t-head">
                        {grade.centering}
                      </td>

                      {/* Condition Description */}
                      <td className="py-3.5 px-4 t-body leading-relaxed font-normal">
                        {grade.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Quiet Disclaimer Box */}
            <div className="g-card !rounded-2xl mt-8 p-5 flex items-start gap-3 text-xs t-body">
              <Info className="w-5 h-5 text-[#14213D] shrink-0 mt-0.5" />
              <p>
                <strong>Professional Evaluation Disclaimer:</strong> Card grading is a professional condition assessment based on scientific examination at the time of submission. Descriptions are reference guidelines and do not guarantee prospective grades. BAS Grading Authority is an independent grading authority and is not affiliated with CGC or third-party card manufacturers.
              </p>
            </div>
          </div>
        </section>

        {/* Clean Bottom Submission Banner */}
        <section data-bg="#14213D" data-tone="dark" className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <h2 className="text-3xl sm:text-4xl font-black t-head tracking-tight">
              Ready to Submit Your Cards?
            </h2>
            <p className="text-sm sm:text-base t-body max-w-lg mx-auto">
              Upload photos of your front and reverse card surfaces for an intake consultation.
            </p>
            <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/submit"
                className="g-btn g-btn-primary w-full sm:w-auto"
              >
                <span>Submit Your Card</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/"
                className="g-btn g-btn-ghost w-full sm:w-auto"
              >
                <span>Back to Home</span>
              </Link>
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
