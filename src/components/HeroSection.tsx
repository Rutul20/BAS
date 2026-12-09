import { Link } from 'react-router-dom'
import GradedCardSlab from './GradedCardSlab'
import { featuredGradedCards, type GradedCardItem } from '../data/gradedCardsData'

interface HeroSectionProps {
  selectedCardId: string
  onSelectCard: (id: string) => void
  // True once the WebGL slab is drawn on top of the HTML slab, which then only holds the layout.
  slabHidden?: boolean
  onSlabHover?: (hovering: boolean) => void
}

export default function HeroSection({
  selectedCardId,
  onSelectCard,
  slabHidden = false,
  onSlabHover
}: HeroSectionProps): JSX.Element {

  const currentCard: GradedCardItem =
    featuredGradedCards.find((c: GradedCardItem) => c.id === selectedCardId) ||
    featuredGradedCards[0]

  return (
    <section data-section="hero" data-bg="#14213D" data-tone="dark" className="pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Bold grotesque headline, editorial copy, and modernist stats */}
          <div data-hero-copy className="lg:col-span-7 text-left">
            {/* Bold headline with solid Magenta / Hot Crimson (#000000) accent */}
            <h1 className="text-5xl sm:text-6xl lg:text-[72px] font-black t-head tracking-[-0.035em] leading-[1.04] mb-6">
              Preserve Your <br />
              Collectibles with <br />
              Top <span className="text-[#FCA311]">Card Grading</span>
            </h1>

            {/* Editorial body copy */}
            <p className="text-base sm:text-lg t-body max-w-lg leading-relaxed mb-8">
              Dual-certified laboratory condition analysis, transparent quad-factor optical inspection, and tamper-evident sonic acrylic encasement designed for serious collectors.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 mb-10">
              <Link
                to="/submit"
                className="g-btn g-btn-primary"
              >
                Submit Your Card
              </Link>
              <Link
                to="/grading-scale"
                className="g-btn g-btn-ghost"
              >
                Explore 10-Point Scale
              </Link>
            </div>

            {/* 3 Modernist Stats */}
            <div className="g-card inline-flex flex-wrap items-baseline gap-8 sm:gap-12 px-6 py-5">
              <div>
                <div className="text-3xl sm:text-4xl font-black text-[#14213D] font-mono tracking-tight">
                  10.0
                </div>
                <div className="text-xs sm:text-sm font-bold t-body mt-1">
                  Gem Mint Standard
                </div>
              </div>

              <div>
                <div className="text-3xl sm:text-4xl font-black text-[#FCA311] font-mono tracking-tight">
                  4-Factor
                </div>
                <div className="text-xs sm:text-sm font-bold t-body mt-1">
                  Quad Analysis
                </div>
              </div>

              <div>
                <div className="text-3xl sm:text-4xl font-black text-[#FCA311] font-mono tracking-tight">
                  100%
                </div>
                <div className="text-xs sm:text-sm font-bold t-body mt-1">
                  Archival Sonic Slabs
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Direct Official Graded Card Slab Showcase */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="w-full flex flex-col items-center">
              {/* Official BAS Graded Slab */}
              <div
                data-slab-anchor="hero"
                className={`w-full ${slabHidden ? 'opacity-0' : ''}`}
                onPointerEnter={(): void => onSlabHover?.(true)}
                onPointerLeave={(): void => onSlabHover?.(false)}
              >
                <GradedCardSlab card={currentCard} />
              </div>

              {/* Unified 4-Card Segmented Switcher - Single Row, Zero Wrapping */}
              <div className="w-full max-w-sm sm:max-w-md mt-4">
                <div className="g-card !rounded-full grid grid-cols-4 gap-1 p-1.5">
                  {featuredGradedCards.map((c: GradedCardItem) => {
                    const isSelected: boolean = c.id === selectedCardId
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={(): void => onSelectCard(c.id)}
                        className={`py-2 px-1 rounded-full text-center transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#14213D] text-white shadow-[0_10px_20px_-10px_rgba(0,0,0,0.7)]'
                            : 't-body hover:bg-[#003566]/10'
                        }`}
                      >
                        <span className="block text-xs font-black uppercase tracking-tight truncate">
                          {c.shortName}
                        </span>
                        <span
                          className={`block text-[10px] font-mono font-bold mt-0.5 truncate ${
                            isSelected ? 'text-[#FCA311]' : 't-body'
                          }`}
                        >
                          Grade {c.grade}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
