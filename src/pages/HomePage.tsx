import { Component, Suspense, lazy, useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Target,
  Sparkles,
  Shield,
  Award,
  ArrowRight,
  Upload,
  Package,
  Microscope,
  CheckCircle2
} from 'lucide-react'
import {
  Navbar,
  Footer,
  HeroSection,
  GradedCardSlab,
  BackToTop,
  GlassSlab,
  GlassBackdrop
} from '../components'
import { featuredGradedCards, type GradedCardItem } from '../data/gradedCardsData'
import { useBackdropColor, useHomeMotion } from '../hooks/useHomeMotion'
import type { SlabKey } from '../three/SlabScene'

// three.js, React Three Fiber and the scene are fetched after first paint.
const SlabScene = lazy(() => import('../three/SlabScene'))

// Section backdrop colours, in page order: navy, black and deep blue. The fixed backdrop blends between them on scroll.
const BG = {
  hero: '#14213D',
  featured: '#000000',
  process: '#003566',
  factors: '#14213D',
  categories: '#000000',
  cta: '#14213D'
} as const

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function hasWebGL(): boolean {
  try {
    const probe: HTMLCanvasElement = document.createElement('canvas')
    return Boolean(probe.getContext('webgl2') || probe.getContext('webgl'))
  } catch {
    return false
  }
}

// If the WebGL scene throws (lost context, unsupported GPU) the page falls back to the HTML slabs.
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }
  componentDidCatch(): void {
    this.props.onError()
  }
  render(): ReactNode {
    return this.state.failed ? null : this.props.children
  }
}

interface ProcessStepItem {
  num: string
  title: string
  desc: string
  icon: typeof Upload
  bgClass: string
  textClass: string
}

interface FactorItem {
  title: string
  subtitle: string
  tolerance: string
  desc: string
  icon: typeof Target
  headerBg: string
  headerText: string
  badgeBg: string
}

interface CategoryPill {
  name: string
  dotColor: string
}

export default function HomePage(): JSX.Element {
  const rootRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const [reducedMotion] = useState<boolean>(prefersReducedMotion)
  const [webgl, setWebgl] = useState<boolean>(hasWebGL)
  const [sceneReady, setSceneReady] = useState<boolean>(false)
  const [selectedCardId, setSelectedCardId] = useState<string>('charizard')
  const [hoverKey, setHoverKey] = useState<SlabKey | null>(null)

  const use3d: boolean = webgl && !reducedMotion
  // Once the WebGL slabs are drawn, the HTML slabs stay in the layout (and for screen readers) but are not painted.
  const slabsHidden: boolean = use3d && sceneReady
  const handleSceneReady = useCallback((): void => setSceneReady(true), [])
  const handleSceneError = useCallback((): void => {
    setWebgl(false)
    setSceneReady(false)
  }, [])

  useBackdropColor(rootRef, backdropRef)
  useHomeMotion(rootRef, !reducedMotion)

  // The card chosen in the hero becomes the centre of the featured trio; two others flank it
  // and the last one closes the page.
  const { heroCard, leftCard, rightCard, ctaCard } = useMemo(() => {
    const hero: GradedCardItem =
      featuredGradedCards.find((c: GradedCardItem) => c.id === selectedCardId) || featuredGradedCards[0]
    const others: GradedCardItem[] = featuredGradedCards.filter((c: GradedCardItem) => c.id !== hero.id)
    return { heroCard: hero, leftCard: others[0], rightCard: others[1], ctaCard: others[2] }
  }, [selectedCardId])
  const showcase: { key: SlabKey; card: GradedCardItem }[] = [
    { key: 'feat-left', card: leftCard },
    { key: 'feat-center', card: heroCard },
    { key: 'feat-right', card: rightCard }
  ]
  // 4 steps styled with solid vibrant colors and high-impact numbers
  const steps: ProcessStepItem[] = [
    {
      num: '01',
      title: 'Submit Card Details',
      desc: 'Fill out card specifications and upload clear front & reverse photographs via our online intake portal.',
      icon: Upload,
      bgClass: 'bg-[#14213D]',
      textClass: 'text-[#FCA311]'
    },
    {
      num: '02',
      title: 'Ship Securely',
      desc: 'Place cards into penny sleeves and semi-rigid holders, then dispatch via insured courier to our laboratory.',
      icon: Package,
      bgClass: 'bg-[#14213D]',
      textClass: 'text-[#FCA311]'
    },
    {
      num: '03',
      title: 'Laboratory Evaluation',
      desc: 'Dual certified evaluators examine centering, corners, edges, and surface under calibrated magnification.',
      icon: Microscope,
      bgClass: 'bg-[#14213D]',
      textClass: 'text-[#FCA311]'
    },
    {
      num: '04',
      title: 'Sonic Encasement & Return',
      desc: 'Your collectible is sonically sealed in an archival UV-resistant acrylic holder and returned insured.',
      icon: CheckCircle2,
      bgClass: 'bg-[#14213D]',
      textClass: 'text-[#FCA311]'
    }
  ]

  // The 4 grading factors mapped explicitly to the palette with vibrant banners
  const factors: FactorItem[] = [
    {
      title: 'Centering',
      subtitle: 'Artwork & Border Symmetry',
      tolerance: '55/45 or better for 10',
      desc: 'Measured using sub-pixel optical micrometers. Dual-axis 55/45 front & 60/40 reverse calibration.',
      icon: Target,
      headerBg: 'bg-[#14213D]',
      headerText: 'text-white',
      badgeBg: 'bg-[#14213D] text-white'
    },
    {
      title: 'Corners',
      subtitle: 'Sharpness & Geometry',
      tolerance: '4 Razor-Sharp Points',
      desc: 'Inspected under 10x-40x stereomicroscopy for clean laser-cut points, fraying, and microscopic wear.',
      icon: Sparkles,
      headerBg: 'bg-[#FCA311]',
      headerText: 't-head',
      badgeBg: 'bg-[#FCA311] t-head'
    },
    {
      title: 'Edges',
      subtitle: 'Perimeter Smoothness',
      tolerance: 'Zero Whitening or Chipping',
      desc: 'Inspected for chipping, whitening, micro-creases, and rough cuts across all four perimeters.',
      icon: Shield,
      headerBg: 'bg-[#003566]',
      headerText: 'text-white',
      badgeBg: 'bg-[#003566] text-white'
    },
    {
      title: 'Surface',
      subtitle: 'Gloss & Print Integrity',
      tolerance: '395nm UV Blacklight Clean',
      desc: 'Scrutinized under 395nm UV blacklight to identify scratches, print defects, roller lines, or stains.',
      icon: Award,
      headerBg: 'bg-[#000000]',
      headerText: 'text-white',
      badgeBg: 'bg-[#000000] text-white'
    }
  ]

  // Categories with 4-color dot indicators
  const categories: CategoryPill[] = [
    { name: 'Pokémon Cards (Vintage & Modern)', dotColor: 'bg-[#FCA311]' },
    { name: 'Sports Cards (Baseball, Basketball, Football)', dotColor: 'bg-[#14213D]' },
    { name: 'Magic: The Gathering', dotColor: 'bg-[#003566]' },
    { name: 'Yu-Gi-Oh! TCG', dotColor: 'bg-[#000000]' },
    { name: 'One Piece Card Game', dotColor: 'bg-[#14213D]' },
    { name: 'Disney Lorcana', dotColor: 'bg-[#FCA311]' },
    { name: 'Marvel & Pop Culture Collectibles', dotColor: 'bg-[#000000]' },
    { name: 'Japanese & Foreign Language Sets', dotColor: 'bg-[#003566]' }
  ]

  return (
    <div ref={rootRef} className="min-h-screen t-head flex flex-col font-sans">
      {/* Fixed backdrop: its colour is blended between sections by useBackdropColor */}
      <GlassBackdrop ref={backdropRef} />

      {/* WebGL slabs, drawn over the page and click-through */}
      {use3d && (
        <div aria-hidden="true" className="fixed inset-0 z-20 pointer-events-none">
          <SceneBoundary onError={handleSceneError}>
            <Suspense fallback={null}>
              <SlabScene
                heroCard={heroCard}
                leftCard={leftCard}
                rightCard={rightCard}
                ctaCard={ctaCard}
                hoverKey={hoverKey}
                onReady={handleSceneReady}
              />
            </Suspense>
          </SceneBoundary>
        </div>
      )}

      <Navbar tone="glass" />

      <main className="flex-grow relative z-10 overflow-x-clip">
        {/* Hero: floating glass slab beside the headline */}
        <HeroSection
          selectedCardId={selectedCardId}
          onSelectCard={setSelectedCardId}
          slabHidden={slabsHidden}
          onSlabHover={(hovering: boolean): void => setHoverKey(hovering ? 'hero' : null)}
        />

        {/* 1. Featured Graded Collectibles Gallery - Direct Card Showcase (like CGC) */}
        <section data-bg={BG.featured} data-tone="dark" className="py-24 sm:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div data-reveal className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
              <div>
                <h2 className="text-4xl sm:text-5xl font-black t-head tracking-[-0.03em] leading-tight">
                  Featured Graded Collectibles
                </h2>
                <p className="text-base font-medium t-body mt-3 max-w-xl">
                  Inspect certified trading cards preserved in the official BAS Sonic Slab with optical clarity, tamper-proof seals, and certified sub-grades.
                </p>
              </div>

              <Link
                to="/submit"
                className="g-btn g-btn-primary self-start md:self-auto"
              >
                <span>Submit Your Cards</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 3 Graded Slabs Showcase */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
              {showcase.map(({ key, card }: { key: SlabKey; card: GradedCardItem }) => (
                <div key={key} className="flex flex-col items-center">
                  <div
                    data-slab-anchor={key}
                    className={`w-full ${slabsHidden ? 'opacity-0' : ''}`}
                    onPointerEnter={(): void => setHoverKey(key)}
                    onPointerLeave={(): void => setHoverKey(null)}
                  >
                    <GradedCardSlab card={card} />
                  </div>
                  {/* Glass caption plate */}
                  <div className="g-card !rounded-2xl text-center mt-6 px-5 py-3">
                    <span className="text-sm font-black uppercase tracking-tight t-head block">
                      {card.cardTitle}
                    </span>
                    <span className="text-xs font-mono font-bold t-body block mt-1">
                      {card.rarity} • Grade {card.grade} {card.gradeName}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. How It Works - Clean 4-Step Row with Bold Modernist Cards */}
        <section id="how-it-works" data-bg={BG.process} data-tone="dark" className="py-24 sm:py-32 scroll-mt-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div data-reveal className="max-w-3xl mb-16">
              <h2 className="text-4xl sm:text-5xl font-black t-head tracking-[-0.03em] leading-tight">
                How Card Grading Works
              </h2>
              <p className="text-base font-medium t-body mt-3">
                A transparent four-stage journey from photo submission to your returned certified slab.
              </p>
            </div>

            {/* Colorful 4-Step Cards: Solid vibrant colors across all 4 steps */}
            <div data-deck className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((step: ProcessStepItem, index: number) => {
                const IconComponent = step.icon
                return (
                  <div key={step.num} data-deck-card className="relative flex">
                  <GlassSlab restY={(index - 1.5) * 4} floatDelay={index * 1.3}>
                  <div className="p-6 w-full">
                    <div className="flex items-center justify-between">
                      <span className={`text-5xl font-black font-mono tracking-tight ${step.textClass}`}>
                        {step.num}
                      </span>
                      <div className={`p-2.5 rounded-full ${step.bgClass} text-white shadow-[0_10px_20px_-10px_rgba(0,0,0,0.6)]`}>
                        <IconComponent className="w-5 h-5 stroke-[2.5]" />
                      </div>
                    </div>
                    <h3 className="text-xl font-black tracking-tight mt-5 t-head">{step.title}</h3>
                    <p className="text-xs sm:text-sm font-medium leading-relaxed mt-2 t-body">{step.desc}</p>
                  </div>
                  </GlassSlab>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* 3. The Four Grading Factors - Featuring all 4 Colors */}
        <section data-bg={BG.factors} data-tone="dark" className="py-24 sm:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div data-reveal className="max-w-3xl mb-16">
              <h2 className="text-4xl sm:text-5xl font-black t-head tracking-[-0.03em] leading-tight">
                The Four Grading Criteria
              </h2>
              <p className="text-base font-medium t-body mt-3">
                Every collectible card is independently assessed across four fundamental condition factors.
              </p>
            </div>

            {/* Colorful 4-Criteria Cards: Solid colored header banners, tolerance badges, and colored solid shadows */}
            <div data-factors className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {factors.map((factor: FactorItem, index: number) => {
                const FactorIcon = factor.icon
                return (
                  <div key={factor.title} data-factor-card className="flex">
                  <GlassSlab restY={(index - 1.5) * 4} floatDelay={index * 1.3 + 0.6}>
                  <div className="p-6 w-full space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-black uppercase tracking-tight t-head">{factor.title}</h3>
                      <div className={`p-2.5 rounded-full ${factor.headerBg} ${factor.headerText} shadow-[0_10px_20px_-10px_rgba(0,0,0,0.6)]`}>
                        <FactorIcon className="w-5 h-5 stroke-[2.5]" />
                      </div>
                    </div>
                    <span className={`inline-block px-3 py-1 rounded-full text-[11px] font-mono font-black uppercase tracking-wide ${factor.badgeBg}`}>
                      {factor.tolerance}
                    </span>
                    <p className="text-xs font-black uppercase tracking-wider t-body pt-1">{factor.subtitle}</p>
                    <p className="text-xs sm:text-sm t-body leading-relaxed">{factor.desc}</p>
                  </div>
                  </GlassSlab>
                  </div>
                )
              })}
            </div>

            <div data-reveal className="g-card mt-14 px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm font-bold t-head">
                Want to see the complete 10-point benchmark descriptions and centering tolerances?
              </p>
              <Link
                to="/grading-scale"
                className="g-btn g-btn-primary !py-3 shrink-0"
              >
                <span>View Full 10-Point Scale</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* 4. Accepted Collectibles - Bold Architectural Tags */}
        <section data-bg={BG.categories} data-tone="dark" className="py-24 sm:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div data-reveal className="max-w-3xl mb-10">
              <h2 className="text-4xl sm:text-5xl font-black t-head tracking-[-0.03em] leading-tight">
                Cards We Grade
              </h2>
              <p className="text-base font-medium t-body mt-3">
                We accept standard-size and thick relic cards up to 180pt across all major trading card categories.
              </p>
            </div>

            {/* Clean architectural tags with solid colored indicator dots */}
            <div data-tags className="flex flex-wrap gap-3">
              {categories.map((cat: CategoryPill) => (
                <span
                  key={cat.name}
                  data-tag
                  className="g-chip"
                >
                  <span className={`w-3 h-3 rounded-full ${cat.dotColor}`} />
                  <span>{cat.name}</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Direct Call to Action with Bauhaus Buttons */}
        <section data-bg={BG.cta} data-tone="dark" className="py-24 sm:py-32 relative">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            {/* Resting place for the closing slab (3D mode only) */}
            {use3d && (
              <div
                data-slab-anchor="cta"
                className="mx-auto w-[210px] h-[336px] sm:w-[250px] sm:h-[400px] mb-10"
                onPointerEnter={(): void => setHoverKey('cta')}
                onPointerLeave={(): void => setHoverKey(null)}
              />
            )}
            <h2 data-reveal className="text-4xl sm:text-5xl lg:text-6xl font-black t-head tracking-[-0.035em] leading-tight">
              Ready to Grade Your Cards?
            </h2>
            <p className="text-base sm:text-lg font-medium t-body max-w-xl mx-auto leading-relaxed">
              Upload clear photos for a direct intake evaluation. No registration or upfront account fees required.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                to="/submit"
                className="g-btn g-btn-primary w-full sm:w-auto"
              >
                <span>Submit Your Card Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/grading-scale"
                className="g-btn g-btn-ghost w-full sm:w-auto"
              >
                <span>View 10-Point Scale</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <div className="relative z-10">
        <Footer tone="glass" />
      </div>
      <BackToTop tone="glass" />
    </div>
  )
}
