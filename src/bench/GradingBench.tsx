// "You be the grader": visitors inspect a demo card, commit to a grade, then see what they missed.
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent
} from 'react'
import { Check, Phone, RotateCcw, X } from 'lucide-react'
import Slab from '../components/Slab'
import { type SlabCard } from '../data/cards'
import { phoneHref } from '../data/contact'
import { gradingScale } from '../data/gradingScaleData'
import {
  ART,
  BAS_GRADE,
  CARD_H,
  CARD_W,
  FLAWS,
  demoSlab,
  guidesMatch,
  hits,
  leftShare,
  paintBenchCard,
  type Flaw,
  type Light
} from './benchCard'

type Tool = 'loupe' | 'guides'
type GuideKey = 'left' | 'right'
type View = 'slab' | 'card'

interface Point {
  x: number
  y: number
}

// Loupe diameter in CSS pixels: smaller below Tailwind's sm breakpoint, where the card is 300 px wide
const loupeSize = (): number => (window.innerWidth < 640 || window.innerHeight <= 500 ? 118 : 164)
const ZOOM = 2.6
const MAX_PINS = 8
const RING_STEP = 240 // ms between flaws lighting up
const SEAL_AFTER = 2700 // ms from locking in to the card turning into a slab
const FLIP = 320 // ms for the flat card to turn edge-on
const GUIDE_START: Record<GuideKey, number> = { left: 170, right: CARD_W - 170 }
const LOUPE_START: Point = { x: 1080, y: 520 }

const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v))
const pct = (v: number, of: number): string => `${(v / of) * 100}%`
const gradeName = (grade: number): string => gradingScale.find((g) => g.number === grade)?.name ?? ''

function verdict(guess: number, found: number): string {
  const gap: number = guess - BAS_GRADE
  if (gap === 0) return found === FLAWS.length ? 'Perfect. Same grade, and you found every flaw.' : 'Same grade as the answer.'
  if (Math.abs(gap) <= 0.5) return 'Half a grade away. Very close.'
  return gap > 0 ? 'You were too generous.' : 'You were too strict.'
}

interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>): JSX.Element {
  return (
    <div>
      <span className="block text-sm font-semibold t-body mb-2">{label}</span>
      <div role="group" aria-label={label} className="flex gap-1 p-1 bg-[color-mix(in_srgb,var(--c1)_34%,#fff)]">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === value}
            onClick={(): void => onChange(o.value)}
            className={`flex-1 min-h-[44px] px-2 text-[15px] font-bold transition-colors ${
              o.value === value ? 'bg-[var(--c3)] text-white' : 'text-[var(--c3)] hover:bg-white/70'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function GradingBench(): JSX.Element {
  const stageRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLCanvasElement>(null)
  const loupeRef = useRef<HTMLCanvasElement>(null)
  const resultRef = useRef<HTMLHeadingElement>(null)
  const loupeBoxRef = useRef<HTMLDivElement>(null)
  const wasGraded = useRef<boolean>(false)
  const sealTimer = useRef<number>(0)
  const pointerType = useRef<string>('mouse')
  const drag = useRef<{ target: 'loupe' | GuideKey; dx: number; dy: number } | null>(null)

  const [art, setArt] = useState<HTMLImageElement | null>(null)
  const [failed, setFailed] = useState<boolean>(false)
  const [tool, setTool] = useState<Tool>('loupe')
  const [light, setLight] = useState<Light>('normal')
  const [size, setSize] = useState<number>(loupeSize)
  const [loupe, setLoupe] = useState<Point>(LOUPE_START)
  const [guides, setGuides] = useState<Record<GuideKey, number>>(GUIDE_START)
  const [activeGuide, setActiveGuide] = useState<GuideKey>('left')
  const [pins, setPins] = useState<Point[]>([])
  const [guess, setGuess] = useState<number>(9)
  const [graded, setGraded] = useState<boolean>(false)
  const [view, setView] = useState<View>('card')
  // Between locking in and the slab: the flaws light up and the loupe stays out of the way
  const [revealing, setRevealing] = useState<boolean>(false)
  const [slab, setSlab] = useState<SlabCard | null>(null)
  const [message, setMessage] = useState<string>('')
  // What the visitor had found when they locked in, so exploring the answers cannot change it
  const [found, setFound] = useState<Set<Flaw['id']>>(new Set())

  // The sharp artwork is only fetched when the bench is getting close
  useEffect((): (() => void) => {
    const stage = stageRef.current
    let live = true
    if (!stage) return (): void => undefined
    const load = (): void => {
      const img = new Image()
      img.onload = (): void => {
        if (live) setArt(img)
      }
      img.onerror = (): void => {
        if (live) setFailed(true)
      }
      img.src = `${import.meta.env.BASE_URL}cards/kaira-volt-bench.jpg`
    }
    const start = (): void => {
      io.disconnect()
      window.removeEventListener('keydown', start)
      load()
    }
    const io = new IntersectionObserver(
      (entries): void => {
        if (entries.some((e) => e.isIntersecting)) start()
      },
      { rootMargin: '900px' }
    )
    io.observe(stage)
    // The loupe can only take focus once the card is drawn. Someone tabbing down the page would skip
    // it, so the first key press loads the card early.
    window.addEventListener('keydown', start)
    return (): void => {
      live = false
      io.disconnect()
      window.removeEventListener('keydown', start)
    }
  }, [])

  // In guide mode the loupe becomes a fixed close-up of the guide being moved
  const focus: Point = tool === 'guides' ? { x: guides[activeGuide], y: 420 } : loupe

  const drawLoupe = useCallback((): void => {
    const canvas = loupeRef.current
    const card = cardRef.current
    const stage = stageRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !card || !stage || !ctx || !art || !stage.clientWidth) return
    const dpr: number = Math.min(window.devicePixelRatio || 1, 2)
    const px: number = size * dpr
    if (canvas.width !== px) {
      canvas.width = px
      canvas.height = px
    }
    const span: number = (size / ZOOM) * (CARD_W / stage.clientWidth)
    ctx.fillStyle = '#0B1220'
    ctx.fillRect(0, 0, px, px)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(card, focus.x - span / 2, focus.y - span / 2, span, span, 0, 0, px, px)
    if (tool === 'guides') {
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(px / 2 - dpr, 0, dpr * 2, px)
    }
  }, [art, size, tool, focus.x, focus.y])

  useEffect((): void => {
    if (art && cardRef.current) paintBenchCard(cardRef.current, art, light)
  }, [art, light])

  useEffect((): (() => void) => {
    const onResize = (): void => {
      setSize(loupeSize())
      drawLoupe()
    }
    drawLoupe()
    window.addEventListener('resize', onResize)
    return (): void => window.removeEventListener('resize', onResize)
  }, [drawLoupe, light, view, revealing])

  // Focus follows the round: to the result after locking in, back to the loupe after a reset
  useEffect((): void => {
    if (graded) resultRef.current?.focus({ preventScroll: true })
    // After a reset the card may still be turning back, and a hidden loupe cannot take focus
    else if (wasGraded.current) window.setTimeout((): void => loupeBoxRef.current?.focus(), 350)
    wasGraded.current = graded
  }, [graded])

  useEffect((): (() => void) => (): void => window.clearTimeout(sealTimer.current), [])

  const sealed: boolean = graded && view === 'slab'

  const toCard = (e: { clientX: number; clientY: number }): Point => {
    const r: DOMRect = (stageRef.current as HTMLDivElement).getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * CARD_W, y: ((e.clientY - r.top) / r.height) * CARD_H }
  }

  const moveLoupe = (p: Point): void => setLoupe({ x: clamp(p.x, 0, CARD_W), y: clamp(p.y, 0, CARD_H) })

  const moveGuide = (key: GuideKey, x: number): void => {
    setActiveGuide(key)
    setGuides((g) => ({
      ...g,
      [key]: Math.round(key === 'left' ? clamp(x, 10, CARD_W / 2 - 100) : clamp(x, CARD_W / 2 + 100, CARD_W - 10))
    }))
  }

  const togglePin = (p: Point): void => {
    if (graded) return
    const near: number = pins.findIndex((q) => Math.hypot(q.x - p.x, q.y - p.y) < 90)
    if (near >= 0) {
      setPins(pins.filter((_, i) => i !== near))
      setMessage('Mark removed.')
    } else if (pins.length >= MAX_PINS) {
      setMessage(`You can place ${MAX_PINS} marks. Remove one first.`)
    } else {
      setPins([...pins, p])
      setMessage(`Mark ${pins.length + 1} placed.`)
    }
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>): void => {
    pointerType.current = e.pointerType
    const handle = (e.target as HTMLElement).closest<HTMLElement>('[data-drag]')
    if (!handle) return
    const target = handle.dataset.drag as 'loupe' | GuideKey
    // The mouse already carries the loupe, so only touch and pen need to drag it
    if (target === 'loupe' && e.pointerType === 'mouse') return
    const p: Point = toCard(e)
    const from: Point = target === 'loupe' ? loupe : { x: guides[target], y: 0 }
    drag.current = { target, dx: from.x - p.x, dy: from.y - p.y }
    e.currentTarget.setPointerCapture(e.pointerId)
    if (target !== 'loupe') setActiveGuide(target)
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>): void => {
    const p: Point = toCard(e)
    const d = drag.current
    if (d) {
      if (d.target === 'loupe') moveLoupe({ x: p.x + d.dx, y: p.y + d.dy })
      else moveGuide(d.target, p.x + d.dx)
    } else if (tool === 'loupe' && e.pointerType === 'mouse') {
      moveLoupe(p)
    }
  }

  const endDrag = (): void => {
    drag.current = null
  }

  // Mouse: a click marks a flaw. Touch: a tap brings the loupe over, and the button below marks.
  const onClick = (e: ReactMouseEvent<HTMLDivElement>): void => {
    if (tool !== 'loupe') return
    const p: Point = toCard(e)
    if (pointerType.current === 'mouse') togglePin(p)
    else if (!(e.target as HTMLElement).closest('[data-drag]')) moveLoupe(p)
  }

  const onLoupeKey = (e: ReactKeyboardEvent<HTMLDivElement>): void => {
    const step: number = e.shiftKey ? 20 : 60
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step]
    }
    if (moves[e.key]) {
      e.preventDefault()
      moveLoupe({ x: loupe.x + moves[e.key][0], y: loupe.y + moves[e.key][1] })
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      togglePin(loupe)
    }
  }

  const onGuideKey = (e: ReactKeyboardEvent<HTMLDivElement>, key: GuideKey): void => {
    const dir: number = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : 0
    if (!dir) return
    e.preventDefault()
    moveGuide(key, guides[key] + dir * (e.shiftKey ? 20 : 4))
  }

  // On phones the panel is below the card, so bring the card back. Returns true if it had to scroll.
  // It waits for the next render, whose new height would otherwise cut a smooth scroll short.
  const bringCardIntoView = (): boolean => {
    const box: DOMRect | undefined = stageRef.current?.getBoundingClientRect()
    if (!box || (box.top >= 72 && box.bottom <= window.innerHeight)) return false
    window.requestAnimationFrame((): void => {
      window.requestAnimationFrame((): void => stageRef.current?.scrollIntoView({ block: 'center' }))
    })
    return true
  }

  // Any choice the visitor makes ends the automatic reveal
  const show = (next: View): void => {
    window.clearTimeout(sealTimer.current)
    setRevealing(false)
    setView(next)
  }

  const lockIn = (): void => {
    const hit: Flaw['id'][] = FLAWS.filter((f) =>
      f.id === 'centering' ? guidesMatch(guides.left, guides.right) : pins.some((p) => hits(f, p.x, p.y))
    ).map((f) => f.id)
    setFound(new Set(hit))
    setGraded(true)
    setTool('loupe')
    setLight('normal')
    setMessage('')
    setRevealing(true)

    // A smaller copy of the flawed card, in normal light, becomes the slab's artwork
    const copy: HTMLCanvasElement = document.createElement('canvas')
    if (art) {
      const full: HTMLCanvasElement = document.createElement('canvas')
      paintBenchCard(full, art, 'normal')
      copy.width = CARD_W / 2
      copy.height = CARD_H / 2
      const ctx = copy.getContext('2d')
      if (ctx) {
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(full, 0, 0, copy.width, copy.height)
      }
    }
    setSlab(demoSlab(gradeName(BAS_GRADE), copy.toDataURL('image/webp', 0.9)))

    const scrolled: boolean = bringCardIntoView()
    sealTimer.current = window.setTimeout((): void => show('slab'), SEAL_AFTER + (scrolled ? 500 : 0))
  }

  const showFlaw = (flaw: Flaw): void => {
    show('card')
    setLight(flaw.light)
    if (flaw.area) {
      setTool('loupe')
      setLoupe({ x: flaw.area.x, y: flaw.area.y })
    } else {
      setTool('guides')
      setGuides({ left: ART.left, right: ART.right })
    }
    bringCardIntoView()
  }

  const reset = (): void => {
    show('card')
    setGraded(false)
    setFound(new Set())
    setPins([])
    setGuides(GUIDE_START)
    setLoupe(LOUPE_START)
    setTool('loupe')
    setLight('normal')
    setGuess(9)
  }

  const share: number = leftShare(guides.left, guides.right)
  const strayPins: number = pins.filter((p) => !FLAWS.some((f) => hits(f, p.x, p.y))).length

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
      {/* The card */}
      {/* Both columns sit above the travelling slab (z-index 30), so it passes behind the game */}
      <div className="lg:col-span-6 flex flex-col items-center relative z-[31]">
        <div
          ref={stageRef}
          data-bench-card
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClick={onClick}
          className={`relative w-full max-w-[300px] sm:max-w-[420px] [@media(max-height:500px)]:!max-w-[200px] aspect-[5/7] scroll-mt-20 select-none ${sealed ? 'pointer-events-none' : ''} ${
            tool === 'loupe' ? 'cursor-crosshair' : ''
          }`}
        >
          {sealed && slab && (
            <div className="stage seal-box">
              <Slab card={slab} className="seal-in" />
            </div>
          )}
          {/* Turns edge-on, where the slab takes over the turn, and turns back when the card is wanted again */}
          <div
            className="absolute inset-0"
            style={{
              transform: `perspective(1400px) rotateY(${sealed ? 90 : 0}deg)`,
              visibility: sealed ? 'hidden' : 'visible',
              transition: sealed
                ? `transform ${FLIP}ms ease-in, visibility 0s ${FLIP}ms`
                : `transform ${FLIP}ms ease-out ${slab ? 60 : 0}ms, visibility 0s ${slab ? 60 : 0}ms`
            }}
          >
            <canvas
              ref={cardRef}
              role="img"
              aria-label="Demo copy of the Kaira Volt card with a yellow border, ready to inspect"
              className="absolute inset-0 w-full h-full drop-shadow-[0_24px_30px_rgba(0,0,0,0.4)]"
            />
            {!art && (
              <p className="absolute inset-0 rounded-2xl bg-white/60 flex items-center justify-center text-center px-6 text-[15px] font-semibold t-body">
                {failed ? 'The demo card could not load. Refresh the page to try again.' : 'Loading the card'}
              </p>
            )}

            {/* Answers */}
            {graded &&
              FLAWS.map(
                (f, i) =>
                  f.area && (
                    <span
                      key={f.id}
                      aria-hidden="true"
                      className="absolute rounded-[50%] border-[3px] border-white shadow-[0_0_0_2px_var(--c3),inset_0_0_0_2px_var(--c3)] pointer-events-none animate-fade-in motion-reduce:animate-none"
                      style={{
                        animationDelay: `${300 + i * RING_STEP}ms`,
                        animationFillMode: 'both',
                        left: pct(f.area.x - f.area.rx, CARD_W),
                        top: pct(f.area.y - f.area.ry, CARD_H),
                        width: pct(f.area.rx * 2, CARD_W),
                        height: pct(f.area.ry * 2, CARD_H)
                      }}
                    >
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 min-w-6 h-6 px-1.5 rounded-full bg-white text-[var(--c3)] text-xs font-black flex items-center justify-center">
                        {i + 1}
                      </span>
                    </span>
                  )
              )}

            {/* The visitor's marks */}
            {pins.map((p) => (
              <span
                key={`${p.x}-${p.y}`}
                aria-hidden="true"
                className="absolute w-5 h-5 -ml-2.5 -mt-2.5 rounded-full bg-[var(--c1)] border-[3px] border-black pointer-events-none"
                style={{ left: pct(p.x, CARD_W), top: pct(p.y, CARD_H) }}
              />
            ))}

            {/* Centering guides: the line shows the position, only the handle can be dragged */}
            {art &&
              tool === 'guides' &&
              (['left', 'right'] as GuideKey[]).map((key) => (
                <div
                  key={key}
                  className="absolute -top-3 -bottom-3 w-0.5 -ml-px bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.6)] pointer-events-none"
                  style={{ left: pct(guides[key], CARD_W) }}
                >
                  <div
                    data-drag={key}
                    role="slider"
                    tabIndex={0}
                    aria-label={key === 'left' ? 'Left border guide' : 'Right border guide'}
                    aria-valuemin={0}
                    aria-valuemax={CARD_W}
                    aria-valuenow={guides[key]}
                    aria-valuetext={`Borders read ${share}/${100 - share}`}
                    onKeyDown={(e): void => onGuideKey(e, key)}
                    onFocus={(): void => setActiveGuide(key)}
                    className="absolute top-[62%] left-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-white text-[var(--c3)] border-2 border-black flex items-center justify-center text-base font-black cursor-ew-resize touch-none pointer-events-auto"
                  >
                    <span aria-hidden="true">↔</span>
                  </div>
                </div>
              ))}

            {/* Loupe */}
            {art && !revealing && (
              <div
                ref={loupeBoxRef}
                data-drag={tool === 'loupe' ? 'loupe' : undefined}
                role={tool === 'loupe' ? 'application' : undefined}
                tabIndex={tool === 'loupe' ? 0 : -1}
                aria-hidden={tool === 'guides'}
                aria-label="Loupe. Use the arrow keys to move it and Enter to mark a flaw."
                onKeyDown={tool === 'loupe' ? onLoupeKey : undefined}
                className={`absolute rounded-full touch-none ${tool === 'loupe' ? '' : 'pointer-events-none'}`}
                style={{
                  width: size,
                  height: size,
                  marginLeft: -size / 2,
                  marginTop: -size / 2,
                  left: tool === 'loupe' ? pct(loupe.x, CARD_W) : '50%',
                  top: tool === 'loupe' ? pct(loupe.y, CARD_H) : '30%'
                }}
              >
                <canvas
                  ref={loupeRef}
                  className="w-full h-full rounded-full border-[5px] border-white shadow-[0_14px_30px_-6px_rgba(0,0,0,0.7)]"
                />
                {tool === 'loupe' && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 w-2 h-2 -ml-1 -mt-1 rounded-full bg-[var(--c1)] border border-black"
                  />
                )}
              </div>
            )}
          </div>
        </div>
        {/* Touch screens mark with a button, kept next to the card so both are on screen together */}
        {!graded && tool === 'loupe' && (
          <div className="hidden [@media(hover:none)]:block mt-5">
            <button type="button" disabled={!art} onClick={(): void => togglePin(loupe)} className="g-btn g-btn-primary disabled:opacity-50">
              Mark this spot
            </button>
          </div>
        )}
        <p className="mt-6 text-[15px] t-body text-center max-w-sm">
          {sealed ? `You said ${guess}. This copy is an ${BAS_GRADE}.` : 'Demo card. We added the flaws for this exercise.'}
        </p>
      </div>

      {/* The controls */}
      <div className="lg:col-span-6 tone-white p-5 sm:p-8 w-full relative z-[31]">
        {graded ? (
          <Segmented<View>
            label="Show"
            value={view}
            onChange={show}
            options={[
              { value: 'slab', label: 'Sealed slab' },
              { value: 'card', label: 'Card and flaws' }
            ]}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Segmented<Tool>
              label="Tool"
              value={tool}
              onChange={setTool}
              options={[
                { value: 'loupe', label: 'Loupe' },
                { value: 'guides', label: 'Centering' }
              ]}
            />
            <Segmented<Light>
              label="Light"
              value={light}
              onChange={setLight}
              options={[
                { value: 'normal', label: 'Normal' },
                { value: 'angled', label: 'Angled' },
                { value: 'uv', label: 'UV' }
              ]}
            />
          </div>
        )}

        {!graded ? (
          <>
            <div className="mt-5 min-h-[104px]">
              {tool === 'loupe' ? (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="text-[15px] t-body max-w-xs">
                    <span className="[@media(hover:none)]:hidden">Move over the card and click anything that looks wrong. Click a mark to remove it.</span>
                    <span className="hidden [@media(hover:none)]:inline">Drag the loupe over the card. When something looks wrong, tap Mark this spot. Tap it again to remove the mark.</span>
                  </p>
                  <p className="text-sm font-extrabold t-head w-full">
                    {pins.length === 0 ? 'Nothing marked yet' : `${pins.length} marked`}
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <p className="text-[15px] t-body max-w-xs">
                    Line up each guide with the edge of the artwork to compare the two yellow borders.
                  </p>
                  <p className="text-4xl num t-head shrink-0">
                    {share}/{100 - share}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-2 pt-6 border-t border-[color-mix(in_srgb,var(--c3)_25%,#fff)]">
              <div className="flex items-end justify-between gap-4">
                <label htmlFor="bench-grade" className="text-lg font-black t-head">
                  Your grade
                </label>
                <span className="text-right">
                  <span className="block text-5xl num leading-none t-head">{guess}</span>
                  <span className="block text-[15px] font-semibold t-body mt-1">{gradeName(guess)}</span>
                </span>
              </div>
              <input
                id="bench-grade"
                type="range"
                min={1}
                max={10}
                step={0.5}
                value={guess}
                aria-valuetext={`${guess}, ${gradeName(guess)}`}
                onChange={(e): void => setGuess(Number(e.target.value))}
                className="w-full h-11 mt-3 accent-[var(--c3)] rounded-full"
              />
              <button type="button" disabled={!art} onClick={lockIn} className="g-btn g-btn-primary w-full mt-4 disabled:opacity-50">
                Lock in my grade
              </button>
            </div>
          </>
        ) : (
          <div className="mt-7 pt-6 border-t border-[color-mix(in_srgb,var(--c3)_25%,#fff)] animate-fade-in motion-reduce:animate-none">
            <h3 ref={resultRef} tabIndex={-1} className="big outline-none">
              {verdict(guess, found.size)}
            </h3>
            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="bg-[color-mix(in_srgb,var(--c1)_34%,#fff)] px-4 py-3">
                <dt className="text-[15px] font-semibold t-body">You said</dt>
                <dd className="text-4xl num t-head">{guess}</dd>
              </div>
              <div className="bg-[var(--c3)] px-4 py-3 text-white">
                <dt className="text-sm font-bold text-white/80">Demo answer</dt>
                <dd className="text-4xl num text-[var(--c1)]">{BAS_GRADE}</dd>
              </div>
            </dl>
            <p className="mt-5 text-sm font-bold t-head">
              You found {found.size} of {FLAWS.length} flaws
              {strayPins > 0 && `, and marked ${strayPins} spot${strayPins === 1 ? '' : 's'} with nothing wrong`}. Select one to see it.
            </p>
            <ol className="mt-3 space-y-1.5">
              {FLAWS.map((f, i) => {
                const ok: boolean = found.has(f.id)
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      onClick={(): void => showFlaw(f)}
                      className="w-full text-left flex items-start gap-3 px-3 py-2.5 hover:bg-[color-mix(in_srgb,var(--c1)_34%,#fff)] transition-colors"
                    >
                      <span
                        className={`mt-0.5 w-6 h-6 shrink-0 rounded-full flex items-center justify-center ${
                          ok ? 'bg-[var(--c3)] text-white' : 'bg-[var(--c2)] text-[var(--c4)]'
                        }`}
                      >
                        {ok ? <Check aria-hidden="true" className="w-4 h-4 stroke-[3]" /> : <X aria-hidden="true" className="w-4 h-4 stroke-[3]" />}
                      </span>
                      <span className="flex-1">
                        <span className="flex justify-between gap-3 text-sm font-extrabold t-head">
                          <span>
                            {i + 1}. {f.title}
                          </span>
                          <span className="shrink-0">{ok ? 'Found' : 'Missed'}</span>
                        </span>
                        <span className="block text-[15px] t-body mt-0.5">{f.detail}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <a href={phoneHref} className="g-btn g-btn-primary flex-1">
                <Phone aria-hidden="true" className="w-4 h-4" />
                Call about your card
              </a>
              <button type="button" onClick={reset} className="g-btn g-btn-ghost">
                <RotateCcw aria-hidden="true" className="w-4 h-4" />
                Try again
              </button>
            </div>
          </div>
        )}
        <p role="status" className="sr-only">
          {message}
        </p>
      </div>
    </div>
  )
}
