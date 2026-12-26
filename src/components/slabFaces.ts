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
  text(ctx, 'BAS GRADING', L + 62, 73, { size: 19, spacing: 1.2 })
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

// The four-part diamond mark
function diamond(ctx: Ctx, cx: number, cy: number, r: number, t: CardTheme, line: number): void {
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
  ctx.fillRect(cx - line / 2, cy - r, line, r * 2)
  ctx.fillRect(cx - r, cy - line / 2, r * 2, line)
}

// The back of the case is clear, so these are what you see from behind: the reverse of the label...
export function paintLabelBack(canvas: HTMLCanvasElement, card: SlabCard, scale: number): void {
  const ctx: Ctx | null = start(canvas, LABEL, scale)
  if (!ctx) return
  const t: CardTheme = card.theme ?? PLAIN
  const L: number = LABEL.x
  const R: number = LABEL.x + LABEL.w
  const mid: number = LABEL.y + LABEL.h / 2
  box(ctx, L, LABEL.y, LABEL.w, LABEL.h, '#FFFFFF')
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(L + 22, mid - 62, 124, 124, 18)
  ctx.clip()
  ctx.fillStyle = t.ink
  ctx.fillRect(L + 22, mid - 62, 124, 124)
  diamond(ctx, L + 84, mid, 46, t, 3)
  ctx.restore()
  text(ctx, 'BAS GRADING', L + 168, mid - 14, { size: 44, spacing: -0.5, maxWidth: LABEL.w - 190 })
  text(ctx, card.cert, L + 170, mid + 22, { size: 20, mono: true, weight: 700, color: t.ink })
  text(ctx, '4-FACTOR ANALYSIS  /  10-POINT SCALE', L + 170, mid + 54, { size: 14, mono: true, weight: 700, color: t.ink, spacing: 0.8, maxWidth: R - L - 192 })
}

// ...and the reverse of the card. A plain example design in the card's own colors.
export function paintCardBack(canvas: HTMLCanvasElement, card: SlabCard, scale: number): void {
  const ctx: Ctx | null = start(canvas, ART, scale)
  if (!ctx) return
  const t: CardTheme = card.theme ?? PLAIN
  const { x, y, w, h } = ART
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 12)
  ctx.clip()
  ctx.fillStyle = t.ink
  ctx.fillRect(x, y, w, h)
  // A fine lattice, like the printed pattern on a card back
  ctx.strokeStyle = tint(t.main, 0.16)
  ctx.lineWidth = 1.5
  for (let d = -h; d < w + h; d += 26) {
    ctx.beginPath()
    ctx.moveTo(x + d, y)
    ctx.lineTo(x + d + h, y + h)
    ctx.moveTo(x + d + h, y)
    ctx.lineTo(x + d, y + h)
    ctx.stroke()
  }
  ctx.restore()
  // Border lines
  ctx.strokeStyle = t.main
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.roundRect(x + 20, y + 20, w - 40, h - 40, 10)
  ctx.stroke()
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(x + 34, y + 34, w - 68, h - 68, 6)
  ctx.stroke()
  // Emblem
  const cx: number = x + w / 2
  const cy: number = y + h / 2
  ctx.fillStyle = t.ink
  ctx.beginPath()
  ctx.arc(cx, cy, 128, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineWidth = 5
  ctx.stroke()
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cx, cy, 114, 0, Math.PI * 2)
  ctx.stroke()
  diamond(ctx, cx, cy, 74, t, 4)
  text(ctx, card.series, cx, y + h - 58, { size: 15, mono: true, weight: 700, color: t.main, align: 'center', spacing: 2, maxWidth: w - 110 })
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
