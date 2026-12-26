// Paints the printed parts of a slab: the grade label, the seal strip and the back.
// Both the CSS slab and the 3D slab use these, so every slab on the site carries the same print.
// Measurements are in "slab units": the slab is 640 wide and 1037 tall.
import { type CardTheme, type SlabCard } from '../data/cards'

export const SLAB_W = 640
export const SLAB_H = 1037
// Where each part sits on the front of the slab
export const LABEL = { x: 30, y: 30, w: 580, h: 236 } as const
export const WELL = { x: 30, y: 282, w: 580, h: 677 } as const
export const ART = { x: 79, y: 298, w: 482, h: 645 } as const
export const STRIP = { x: 30, y: 969, w: 580, h: 48 } as const

const INK = '#000000'
const SANS = '"Plus Jakarta Sans", Figtree, system-ui, sans-serif'
const MONO = '"JetBrains Mono", ui-monospace, monospace'
// Used when a slab has no card colors of its own (the demo card in the grading game)
const PLAIN: CardTheme = { main: '#FCA311', second: '#003566', ink: '#14213D', onSecond: '#ffffff' }

type Ctx = CanvasRenderingContext2D

interface TextOpts {
  size: number
  weight?: number
  mono?: boolean
  color?: string
  align?: CanvasTextAlign
  spacing?: number
  maxWidth?: number
}

function text(ctx: Ctx, str: string, x: number, y: number, o: TextOpts): void {
  const weight: number = o.weight ?? 800
  let size: number = o.size
  const setFont = (): void => {
    ctx.font = `${weight} ${size}px ${o.mono ? MONO : SANS}`
  }
  ;(ctx as unknown as { letterSpacing: string }).letterSpacing = `${o.spacing ?? 0}px`
  setFont()
  if (o.maxWidth) {
    while (size > 9 && ctx.measureText(str).width > o.maxWidth) {
      size -= 1
      setFont()
    }
  }
  ctx.fillStyle = o.color ?? INK
  ctx.textAlign = o.align ?? 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(str, x, y)
}

function box(ctx: Ctx, x: number, y: number, w: number, h: number, fill: string, radius = 22): void {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, radius)
  ctx.fillStyle = fill
  ctx.fill()
}

// Sizes the canvas for one part and moves the origin, so the painters can use slab units
function start(canvas: HTMLCanvasElement, part: { x: number; y: number; w: number; h: number }, scale: number): Ctx | null {
  canvas.width = Math.round(part.w * scale)
  canvas.height = Math.round(part.h * scale)
  const ctx: Ctx | null = canvas.getContext('2d')
  if (!ctx) return null
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.scale(scale, scale)
  ctx.translate(-part.x, -part.y)
  return ctx
}

const tint = (hex: string, alpha: number): string => {
  const n: number = parseInt(hex.slice(1), 16)
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}

export function paintLabel(canvas: HTMLCanvasElement, card: SlabCard, scale: number): void {
  const ctx: Ctx | null = start(canvas, LABEL, scale)
  if (!ctx) return
  const t: CardTheme = card.theme ?? PLAIN
  const L: number = LABEL.x
  const R: number = LABEL.x + LABEL.w
  box(ctx, L, LABEL.y, LABEL.w, LABEL.h, '#FFFFFF')
  box(ctx, L + 20, 50, 30, 30, INK, 8)
  text(ctx, 'B', L + 35, 74, { size: 22, color: '#FFFFFF', align: 'center' })
  text(ctx, 'BAS GRADING AUTHORITY', L + 62, 73, { size: 19, spacing: 1.2 })
  text(ctx, card.cert, R - 20, 73, { size: 16, mono: true, weight: 700, color: t.ink, align: 'right' })
  ctx.fillStyle = tint(t.ink, 0.2)
  ctx.fillRect(L + 20, 92, LABEL.w - 40, 2)

  box(ctx, R - 150, 106, 130, 96, INK, 14)
  text(ctx, card.grade, R - 85, 166, { size: 58, color: '#FFFFFF', align: 'center', maxWidth: 110 })
  text(ctx, card.gradeName.toUpperCase(), R - 85, 190, { size: 13, color: '#FFFFFF', align: 'center', spacing: 1, maxWidth: 116 })

  const infoW: number = LABEL.w - 40 - 150
  text(ctx, card.series, L + 20, 130, { size: 19, maxWidth: infoW })
  text(ctx, card.title, L + 20, 160, { size: 20, color: t.ink, maxWidth: infoW })
  text(ctx, card.detail, L + 20, 188, { size: 14, mono: true, weight: 700, color: t.ink, maxWidth: infoW })

  const names: string[] = ['CENT', 'CORN', 'EDGE', 'SURF']
  const tileW: number = (LABEL.w - 40 - 18) / 4
  names.forEach((name: string, i: number): void => {
    const x: number = L + 20 + i * (tileW + 6)
    box(ctx, x, 212, tileW, 40, tint(t.ink, 0.1), 10)
    text(ctx, name, x + 10, 238, { size: 12, mono: true, weight: 700, color: t.ink })
    text(ctx, card.subs[i], x + tileW - 10, 240, { size: 18, mono: true, align: 'right' })
  })
}

// A white bar in three equal columns, with the pill exactly in the middle
export function paintStrip(canvas: HTMLCanvasElement, card: SlabCard, scale: number): void {
  const ctx: Ctx | null = start(canvas, STRIP, scale)
  if (!ctx) return
  const t: CardTheme = card.theme ?? PLAIN
  const colW: number = STRIP.w / 3
  const baseY: number = STRIP.y + STRIP.h / 2 + 5
  const mid: number = SLAB_W / 2
  const opts = { size: 13, mono: true, weight: 700, color: t.ink, align: 'center' as const, spacing: 0.5, maxWidth: colW - 24 }
  box(ctx, STRIP.x, STRIP.y, STRIP.w, STRIP.h, '#FFFFFF', 24)
  text(ctx, 'HERMETIC SONIC SEAL', STRIP.x + colW / 2, baseY, opts)
  box(ctx, mid - 68, STRIP.y + 8, 136, STRIP.h - 16, t.main, 16)
  text(ctx, 'BAS VERIFIED', mid, baseY, { ...opts, color: t.ink, maxWidth: 120 })
  text(ctx, 'UV PROTECTED', STRIP.x + STRIP.w - colW / 2, baseY, opts)
}

export function paintBack(canvas: HTMLCanvasElement, card: SlabCard, scale: number): void {
  const ctx: Ctx | null = start(canvas, { x: 0, y: 0, w: SLAB_W, h: SLAB_H }, scale)
  if (!ctx) return
  const t: CardTheme = card.theme ?? PLAIN
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(30, 30, SLAB_W - 60, SLAB_H - 60, 22)
  ctx.clip()
  ctx.fillStyle = t.ink
  ctx.fillRect(30, 30, SLAB_W - 60, SLAB_H - 60)

  const colors: string[] = [t.main, '#FFFFFF', t.main, t.second]
  const sw: number = (SLAB_W - 60) / 4
  colors.forEach((c: string, i: number): void => {
    ctx.fillStyle = c
    ctx.fillRect(30 + i * sw, 30, sw, 14)
    ctx.fillRect(30 + i * sw, SLAB_H - 44, sw, 14)
  })

  // The four-part diamond mark
  const cx: number = SLAB_W / 2
  const cy = 400
  const r = 130
  const quads: [string, number, number, number, number][] = [
    [t.main, cx, cy - r, cx + r, cy],
    ['#FFFFFF', cx + r, cy, cx, cy + r],
    [t.main, cx, cy + r, cx - r, cy],
    [t.second, cx - r, cy, cx, cy - r]
  ]
  quads.forEach(([color, x1, y1, x2, y2]: [string, number, number, number, number]): void => {
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
  })
  ctx.fillStyle = INK
  ctx.fillRect(cx - 3, cy - r, 6, r * 2)
  ctx.fillRect(cx - r, cy - 3, r * 2, 6)

  text(ctx, 'BAS', cx, 660, { size: 150, color: '#FFFFFF', align: 'center', spacing: -4 })
  text(ctx, 'GRADING AUTHORITY', cx, 712, { size: 26, mono: true, weight: 700, color: '#FFFFFF', align: 'center', spacing: 6 })
  text(ctx, '4-FACTOR ANALYSIS  /  10-POINT SCALE', cx, 890, { size: 17, mono: true, weight: 700, color: t.main, align: 'center', spacing: 1.5, maxWidth: SLAB_W - 120 })
  ctx.restore()
}

// Canvas text does not fetch fonts by itself, so they are asked for once and the print is repainted
let fonts: Promise<void> | null = null
export function slabFonts(): Promise<void> {
  fonts ??= Promise.race([
    Promise.all([document.fonts.load(`800 40px ${SANS}`), document.fonts.load(`700 20px ${MONO}`), document.fonts.load(`800 20px ${MONO}`)]).then(
      (): void => undefined,
      (): void => undefined
    ),
    new Promise<void>((resolve): void => void window.setTimeout(resolve, 2500))
  ])
  return fonts
}
