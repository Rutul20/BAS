// Paints the printed parts of a slab: the grade label, the holographic seal, the engraving and the back.
// Both the CSS slab and the 3D slab use these, so every slab on the site carries the same print.
// Measurements are in "slab units": the slab is 640 wide and 1056 tall.
import { type SlabCard } from '../data/cards'

export const SLAB_W = 640
export const SLAB_H = 1056
export const SLAB = { x: 0, y: 0, w: SLAB_W, h: SLAB_H } as const
// Where each part sits on the front of the slab. The CSS slab repeats these in src/index.css.
export const LABEL = { x: 54, y: 42, w: 532, h: 160 } as const
export const STRIP = { x: 54, y: 204, w: 532, h: 34 } as const
export const WELL = { x: 54, y: 262, w: 532, h: 697 } as const
export const ART = { x: 70, y: 276, w: 500, h: 669 } as const
export const ENGRAVING = { x: 54, y: 972, w: 532, h: 56 } as const

// The site's palette (see src/index.css). Canvas cannot read CSS variables.
const INK = '#202020'
const RED = '#c84b31'
const WHITE = '#ffffff'
// The slab's own colors: a black and gold label
const LABEL_BLACK = '#0b0b0c'
const GOLD = '#dcb45c'
const SANS = 'Figtree, system-ui, sans-serif'
const SERIF = 'Marcellus, Georgia, serif'

// A real QR code for https://basgrading.com
const QR: string[] = [
  '#######.#...###...#######',
  '#.....#.##........#.....#',
  '#.###.#.#..#.##...#.###.#',
  '#.###.#..##.#####.#.###.#',
  '#.###.#.#.##.##.#.#.###.#',
  '#.....#..###.##...#.....#',
  '#######.#.#.#.#.#.#######',
  '..........##.##..........',
  '#..######.#...#.##..#.###',
  '####.#...#.#..##...#####.',
  '#.##.##..#######.##..#..#',
  '.##.##.##.....#...#..####',
  '#..#..#..##....##.##....#',
  '#.#..#.#.##.#.####..#..#.',
  '##########....##..#.#####',
  '#.#.##..###.#...##.#.##.#',
  '#.....#....###.######.##.',
  '........####.#..#...#.##.',
  '#######.##..##..#.#.#...#',
  '#.....#.##.#.#.##...#....',
  '#.###.#.##.#.#.######..##',
  '#.###.#.###.###..##....##',
  '#.###.#...##.#.#.#..#####',
  '#.....#..#.###.#..###.###',
  '#######.##.###..#....#..#'
]

type Ctx = CanvasRenderingContext2D

interface TextOpts {
  size: number
  weight?: number
  serif?: boolean
  italic?: boolean
  color?: string | CanvasGradient
  align?: CanvasTextAlign
  spacing?: number
  maxWidth?: number
}

function text(ctx: Ctx, str: string, x: number, y: number, o: TextOpts): void {
  const weight: number = o.weight ?? 600
  let size: number = o.size
  const setFont = (): void => {
    ctx.font = `${o.italic ? 'italic ' : ''}${o.serif ? 400 : weight} ${size}px ${o.serif ? SERIF : SANS}`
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

// Splits text into at most `max` lines, in the largest size that fits both the width and the line count
function wrapped(ctx: Ctx, str: string, size: number, weight: number, width: number, max: number): { lines: string[]; size: number } {
  ;(ctx as unknown as { letterSpacing: string }).letterSpacing = '0px'
  for (let s = size; ; s -= 1) {
    ctx.font = `${weight} ${s}px ${SANS}`
    const lines: string[] = []
    for (const word of str.split(' ')) {
      const last: string | undefined = lines[lines.length - 1]
      if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= width) lines[lines.length - 1] = `${last} ${word}`
      else lines.push(word)
    }
    if (s <= 9 || (lines.length <= max && lines.every((l: string): boolean => ctx.measureText(l).width <= width))) {
      // A bullet at the start of a wrapped line has nothing left to separate
      return { lines: lines.map((l: string): string => l.replace(/^\u2022 /, '')), size: s }
    }
  }
}

function gold(ctx: Ctx, y: number, h: number): CanvasGradient {
  const g: CanvasGradient = ctx.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, '#f8e3a0')
  g.addColorStop(0.5, GOLD)
  g.addColorStop(1, '#b98a35')
  return g
}

// The black panel with the BAS Grading name, shared by the front and the back of the label
function labelBase(ctx: Ctx): void {
  box(ctx, LABEL.x, LABEL.y, LABEL.w, LABEL.h, LABEL_BLACK, 5)
  const cx: number = LABEL.x + 80
  text(ctx, 'BAS', cx, LABEL.y + 82, { size: 66, serif: true, color: gold(ctx, LABEL.y + 34, 48), align: 'center' })
  text(ctx, 'Grading', cx, LABEL.y + 119, { size: 34, serif: true, color: gold(ctx, LABEL.y + 92, 34), align: 'center' })
  rule(ctx, LABEL.x + 160)
}

function rule(ctx: Ctx, x: number): void {
  ctx.fillStyle = gold(ctx, LABEL.y + 16, LABEL.h - 32)
  ctx.fillRect(x, LABEL.y + 16, 2.5, LABEL.h - 32)
}

export function paintLabel(canvas: HTMLCanvasElement, card: SlabCard, scale: number): void {
  const ctx: Ctx | null = start(canvas, LABEL, scale)
  if (!ctx) return
  labelBase(ctx)
  const R: number = LABEL.x + LABEL.w
  rule(ctx, R - 134)

  // Series, name and details, centered in height as one block
  const x: number = LABEL.x + 176
  const width: number = LABEL.w - 176 - 134 - 12
  const parts = [
    { ...wrapped(ctx, card.series, 15, 600, width, 1), weight: 600, color: '#d9d9d9' },
    { ...wrapped(ctx, card.title, 27, 700, width, 2), weight: 700, color: WHITE },
    { ...wrapped(ctx, card.detail, 14, 600, width, 2), weight: 600, color: '#d9d9d9' }
  ]
  const gap = 8
  const total: number = parts.reduce((sum: number, p): number => sum + p.lines.length * p.size * 1.12, gap * (parts.length - 1))
  let y: number = LABEL.y + (LABEL.h - total) / 2
  for (const p of parts) {
    for (const line of p.lines) {
      text(ctx, line, x, y + p.size * 0.88, { size: p.size, weight: p.weight, color: p.color })
      y += p.size * 1.12
    }
    y += gap
  }

  const cx: number = R - 66
  text(ctx, card.gradeName.toUpperCase(), cx, LABEL.y + 34, { size: 19, weight: 700, color: GOLD, align: 'center', maxWidth: 116 })
  text(ctx, card.grade, cx, LABEL.y + 93, { size: 66, weight: 700, color: WHITE, align: 'center', maxWidth: 112 })
  // A barcode pattern made from the cert number. For looks only: it does not scan.
  let bar: number = cx - 54
  for (let i = 0; bar < cx + 52; i += 1) {
    const code: number = card.cert.charCodeAt(i % card.cert.length) * (i + 7)
    ctx.fillStyle = WHITE
    ctx.fillRect(bar, LABEL.y + 106, 1.2 + (code % 3), 22)
    bar += 3.4 + (code % 3) + (code % 2)
  }
  text(ctx, card.cert, cx, LABEL.y + 145, { size: 14, color: WHITE, align: 'center', maxWidth: 112 })
}

// The holographic seal: patches of shifting color with the name repeated along it
export function paintStrip(canvas: HTMLCanvasElement, _card: SlabCard, scale: number): void {
  const ctx: Ctx | null = start(canvas, STRIP, scale)
  if (!ctx) return
  const { x, y, w, h } = STRIP
  const base: CanvasGradient = ctx.createLinearGradient(x, 0, x + w, 0)
  const colors: string[] = ['#7fb2e8', '#a8dcc0', '#ecd98a', '#8fb0ee', '#b9a2e6', '#8edbd6', '#f0c79a', '#7fa8ea', '#a9e0b4', '#c3a9ea', '#86bdf0']
  colors.forEach((c: string, i: number): void => base.addColorStop(i / (colors.length - 1), c))
  ctx.fillStyle = base
  ctx.fillRect(x, y, w, h)
  // Crushed-foil flecks. Seeded, so every slab carries the same foil.
  let seed = 7
  const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 420; i += 1) {
    const fx: number = x + rnd() * w
    const fy: number = y + rnd() * h
    const r: number = 2 + rnd() * 7
    ctx.fillStyle = `hsla(${rnd() * 360}, 75%, ${50 + rnd() * 34}%, 0.42)`
    ctx.beginPath()
    ctx.moveTo(fx - r, fy - rnd() * 4)
    ctx.lineTo(fx + r, fy - rnd() * 4)
    ctx.lineTo(fx + rnd() * r, fy + rnd() * 6)
    ctx.fill()
  }
  for (let i = 0; i < 6; i += 1) {
    const cx: number = x + (w * (i + 0.5)) / 6
    text(ctx, 'BAS', cx + 1, y + 27, { size: 27, serif: true, color: 'rgba(40, 50, 90, 0.55)', align: 'center' })
    text(ctx, 'BAS', cx, y + 26, { size: 27, serif: true, color: '#fffbe8', align: 'center' })
  }
}

// Raised in the clear plastic: a lit upper edge and a shaded lower one, with no print of its own
function engrave(ctx: Ctx): void {
  const { x, y, w, h } = ENGRAVING
  const cx: number = x + w / 2
  const mid: number = y + h / 2
  const lines = (dy: number, color: string): void => {
    ctx.strokeStyle = color
    ctx.lineWidth = 1.6
    for (const side of [-1, 1]) {
      // The step around the name, then a short rule beside it
      ctx.beginPath()
      ctx.moveTo(cx + side * (w / 2), mid - 18 + dy)
      ctx.lineTo(cx + side * 142, mid - 18 + dy)
      ctx.lineTo(cx + side * 126, mid + 16 + dy)
      ctx.lineTo(cx, mid + 16 + dy)
      ctx.moveTo(cx + side * (w / 2 - 16), mid + 2 + dy)
      ctx.lineTo(cx + side * 160, mid + 2 + dy)
      ctx.stroke()
    }
  }
  lines(1.6, 'rgba(20, 24, 32, 0.5)')
  lines(0, 'rgba(255, 255, 255, 0.75)')
  const name = (d: number, color: string): void => text(ctx, 'BAS Grading', cx + d, mid + 8 + d, { size: 36, serif: true, italic: true, color, align: 'center' })
  name(1.8, 'rgba(20, 24, 32, 0.6)')
  name(-1, 'rgba(255, 255, 255, 0.95)')
  name(0, 'rgba(176, 184, 197, 0.95)')
}

export function paintEngraving(canvas: HTMLCanvasElement, _card: SlabCard, scale: number): void {
  const ctx: Ctx | null = start(canvas, ENGRAVING, scale)
  if (ctx) engrave(ctx)
}

// The clear case for the CSS slab: stepped edges, a frame around each window, and the engraving.
// The 3D slab has these as real shapes instead.
export function paintCase(canvas: HTMLCanvasElement, _card: SlabCard, scale: number): void {
  const ctx: Ctx | null = start(canvas, SLAB, scale)
  if (!ctx) return
  const line = (x: number, y: number, w: number, h: number, r: number, width: number, color: string): void => {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  // [distance from the outside, thickness, color]
  const steps: [number, number, string][] = [
    [12, 24, 'rgba(205, 213, 226, 0.4)'],
    [1.5, 3, 'rgba(255, 255, 255, 0.95)'],
    [5, 3, 'rgba(92, 102, 122, 0.6)'],
    [9, 4, 'rgba(255, 255, 255, 0.75)'],
    [15, 2, 'rgba(92, 102, 122, 0.55)'],
    [21, 5, 'rgba(255, 255, 255, 0.7)'],
    [25, 2, 'rgba(70, 80, 100, 0.65)'],
    [33, 2, 'rgba(255, 255, 255, 0.6)'],
    [35.5, 2, 'rgba(70, 80, 100, 0.45)']
  ]
  for (const [d, width, color] of steps) line(d, d, SLAB_W - d * 2, SLAB_H - d * 2, Math.max(10, 30 - d * 0.6), width, color)
  const windows = [
    { x: LABEL.x, y: LABEL.y, w: LABEL.w, h: STRIP.y + STRIP.h - LABEL.y },
    { x: WELL.x, y: WELL.y, w: WELL.w, h: WELL.h }
  ]
  for (const p of windows) {
    line(p.x - 5, p.y - 5, p.w + 10, p.h + 10, 9, 2, 'rgba(255, 255, 255, 0.7)')
    line(p.x - 2.5, p.y - 2.5, p.w + 5, p.h + 5, 7, 1.5, 'rgba(60, 70, 90, 0.55)')
  }
  engrave(ctx)
}

// The four-part diamond mark
function diamond(ctx: Ctx, cx: number, cy: number, r: number, line: number): void {
  const quads: [string, number, number, number, number][] = [
    [RED, cx, cy - r, cx + r, cy],
    [WHITE, cx + r, cy, cx, cy + r],
    [RED, cx, cy + r, cx - r, cy],
    [WHITE, cx - r, cy, cx, cy - r]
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
export function paintLabelBack(canvas: HTMLCanvasElement, _card: SlabCard, scale: number): void {
  const ctx: Ctx | null = start(canvas, LABEL, scale)
  if (!ctx) return
  labelBase(ctx)
  // The code keeps a white margin, which scanners need
  const cell = 4
  const size: number = (QR.length + 6) * cell
  const qx: number = LABEL.x + 184
  const qy: number = LABEL.y + (LABEL.h - size) / 2
  ctx.fillStyle = WHITE
  ctx.fillRect(qx, qy, size, size)
  ctx.fillStyle = '#000000'
  QR.forEach((row: string, r: number): void => {
    for (let c = 0; c < row.length; c += 1) if (row[c] === '#') ctx.fillRect(qx + (c + 3) * cell, qy + (r + 3) * cell, cell, cell)
  })
  const cx: number = (qx + size + LABEL.x + LABEL.w) / 2
  const mid: number = LABEL.y + LABEL.h / 2
  text(ctx, 'Verify', cx, mid - 24, { size: 27, color: WHITE, align: 'center' })
  text(ctx, 'Your Card', cx, mid + 7, { size: 27, color: WHITE, align: 'center' })
  text(ctx, 'basgrading.com', cx, mid + 42, { size: 23, color: WHITE, align: 'center', maxWidth: 205 })
}

// ...and the reverse of the card. A plain example design in the BAS colors.
export function paintCardBack(canvas: HTMLCanvasElement, card: SlabCard, scale: number): void {
  const ctx: Ctx | null = start(canvas, ART, scale)
  if (!ctx) return
  const { x, y, w, h } = ART
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 12)
  ctx.clip()
  ctx.fillStyle = INK
  ctx.fillRect(x, y, w, h)
  // A fine lattice, like the printed pattern on a card back
  ctx.strokeStyle = tint(RED, 0.16)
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
  ctx.strokeStyle = RED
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
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.arc(cx, cy, 128, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineWidth = 5
  ctx.stroke()
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cx, cy, 114, 0, Math.PI * 2)
  ctx.stroke()
  diamond(ctx, cx, cy, 74, 4)
  text(ctx, card.series, cx, y + h - 58, { size: 17, weight: 700, color: WHITE, align: 'center', spacing: 2, maxWidth: w - 110 })
}

// Canvas text does not fetch fonts by itself, so they are asked for once and the print is repainted
let fonts: Promise<void> | null = null
export function slabFonts(): Promise<void> {
  fonts ??= Promise.race([
    Promise.all([document.fonts.load(`700 20px ${SANS}`), document.fonts.load(`600 20px ${SANS}`), document.fonts.load(`40px ${SERIF}`)]).then(
      (): void => undefined,
      (): void => undefined
    ),
    new Promise<void>((resolve): void => void window.setTimeout(resolve, 2500))
  ])
  return fonts
}
