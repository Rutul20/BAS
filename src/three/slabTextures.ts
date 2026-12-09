// Paints the printed faces of a graded slab (label + artwork, and the reverse) to a 2D canvas.
// The WebGL scene uses these canvases as textures; nothing here imports three.js.

import { type GradedCardItem } from '../data/gradedCardsData'

export const FACE_W = 640
export const FACE_H = 1024

const INK = '#000000'
const SANS = '"Plus Jakarta Sans", Inter, system-ui, sans-serif'
const MONO = '"JetBrains Mono", ui-monospace, monospace'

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

function roundPath(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

// Rounded, borderless panel: the light glass style has no ink outlines.
function box(ctx: Ctx, x: number, y: number, w: number, h: number, fill: string, radius = 22): void {
  roundPath(ctx, x, y, w, h, radius)
  ctx.fillStyle = fill
  ctx.fill()
}

// gradeBadgeBg is a Tailwind class such as "bg-[#FCA311]"; pull the hex out of it.
function badgeColors(card: GradedCardItem): { bg: string; fg: string } {
  const match: RegExpMatchArray | null = card.gradeBadgeBg.match(/#[0-9a-fA-F]{6}/)
  return {
    bg: match ? match[0] : '#FCA311',
    fg: card.gradeBadgeText.includes('white') ? '#FFFFFF' : INK
  }
}

export function paintSlabFront(canvas: HTMLCanvasElement, card: GradedCardItem, image: HTMLImageElement | null): void {
  canvas.width = FACE_W
  canvas.height = FACE_H
  const ctx: Ctx | null = canvas.getContext('2d')
  if (!ctx) return

  // Clear acrylic: the area around the label and the card well is frosted, not opaque,
  // so the page backdrop shows through the slab.
  ctx.clearRect(0, 0, FACE_W, FACE_H)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
  ctx.fillRect(0, 0, FACE_W, FACE_H)

  // Label insert
  const L = 30
  const R: number = FACE_W - 30
  box(ctx, L, 30, R - L, 236, '#FFFFFF')
  box(ctx, L + 20, 50, 30, 30, INK, 8)
  text(ctx, 'B', L + 35, 74, { size: 22, color: '#FFFFFF', align: 'center' })
  text(ctx, 'BAS GRADING AUTHORITY', L + 62, 73, { size: 19, spacing: 1.2 })
  text(ctx, card.serialNumber, R - 20, 73, { size: 16, mono: true, weight: 700, color: '#14213D', align: 'right' })
  ctx.fillStyle = 'rgba(0, 53, 102, 0.2)'
  ctx.fillRect(L + 20, 92, R - L - 40, 2)

  const badge = badgeColors(card)
  box(ctx, R - 150, 106, 130, 96, badge.bg, 14)
  text(ctx, card.grade, R - 85, 166, { size: 58, color: badge.fg, align: 'center', maxWidth: 110 })
  text(ctx, card.gradeName, R - 85, 190, { size: 13, color: badge.fg, align: 'center', spacing: 1, maxWidth: 116 })

  const infoW: number = R - L - 40 - 150
  text(ctx, card.yearSet, L + 20, 130, { size: 19, maxWidth: infoW })
  text(ctx, card.cardTitle, L + 20, 160, { size: 20, color: '#14213D', maxWidth: infoW })
  text(ctx, card.subtitle, L + 20, 188, { size: 14, mono: true, weight: 700, color: '#14213D', maxWidth: infoW })

  // Subgrade tiles
  const subs: [string, string][] = [
    ['CENT', card.subgrades.centering],
    ['CORN', card.subgrades.corners],
    ['EDGE', card.subgrades.edges],
    ['SURF', card.subgrades.surface]
  ]
  const tileW: number = (R - L - 40 - 18) / 4
  subs.forEach(([label, value]: [string, string], i: number) => {
    const x: number = L + 20 + i * (tileW + 6)
    box(ctx, x, 212, tileW, 40, 'rgba(0, 53, 102, 0.1)', 10)
    text(ctx, label, x + 10, 238, { size: 12, mono: true, weight: 700, color: '#14213D' })
    text(ctx, value, x + tileW - 10, 240, { size: 18, mono: true, align: 'right' })
  })

  // Recessed well with the artwork
  const wellY = 282
  const wellH: number = FACE_H - wellY - 78
  box(ctx, L, wellY, R - L, wellH, 'rgba(255, 255, 255, 0.45)')
  const artH: number = wellH - 32
  const artW: number = Math.min(R - L - 32, Math.round((artH * 2.5) / 3.5))
  const artX: number = Math.round((FACE_W - artW) / 2)
  const artY: number = wellY + 16
  // Soft drop shadow under the card, then the artwork clipped to rounded corners
  ctx.save()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.4)'
  ctx.shadowBlur = 26
  ctx.shadowOffsetY = 12
  box(ctx, artX, artY, artW, artH, '#FFFFFF', 12)
  ctx.restore()
  ctx.save()
  roundPath(ctx, artX, artY, artW, artH, 12)
  ctx.clip()
  if (image) {
    const scale: number = Math.max(artW / image.naturalWidth, artH / image.naturalHeight)
    const sw: number = artW / scale
    const sh: number = artH / scale
    ctx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, artX, artY, artW, artH)
  } else {
    ctx.fillStyle = card.accentColor
    ctx.fillRect(artX, artY, artW, artH)
    text(ctx, card.shortName.toUpperCase(), FACE_W / 2, artY + artH / 2, { size: 44, align: 'center', maxWidth: artW - 40 })
  }
  ctx.restore()

  // Seal strip: a solid white bar split into three equal columns, each mark centred in its
  // own column and on the bar's mid-line, so the middle pill sits exactly in the centre.
  const stripY: number = FACE_H - 68
  const stripH = 48
  const colW: number = (R - L) / 3
  const baseY: number = stripY + stripH / 2 + 5
  const sealOpts = { size: 13, mono: true, weight: 700, color: '#14213D', align: 'center' as const, spacing: 0.5, maxWidth: colW - 24 }
  box(ctx, L, stripY, R - L, stripH, '#FFFFFF', 24)
  text(ctx, 'HERMETIC SONIC SEAL', L + colW / 2, baseY, sealOpts)
  box(ctx, FACE_W / 2 - 68, stripY + 8, 136, stripH - 16, '#FCA311', 16)
  text(ctx, 'BAS VERIFIED', FACE_W / 2, baseY, { ...sealOpts, color: '#000000', maxWidth: 120 })
  text(ctx, 'UV PROTECTED', R - colW / 2, baseY, sealOpts)
}

export function paintSlabBack(canvas: HTMLCanvasElement): void {
  canvas.width = FACE_W
  canvas.height = FACE_H
  const ctx: Ctx | null = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, FACE_W, FACE_H)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
  ctx.fillRect(0, 0, FACE_W, FACE_H)
  ctx.save()
  roundPath(ctx, 30, 30, FACE_W - 60, FACE_H - 60, 22)
  ctx.clip()
  ctx.fillStyle = '#14213D'
  ctx.fillRect(30, 30, FACE_W - 60, FACE_H - 60)

  const stripe: string[] = ['#FCA311', '#FFFFFF', '#FCA311', '#003566']
  const sw: number = (FACE_W - 60) / 4
  stripe.forEach((c: string, i: number) => {
    ctx.fillStyle = c
    ctx.fillRect(30 + i * sw, 30, sw, 14)
    ctx.fillRect(30 + i * sw, FACE_H - 44, sw, 14)
  })

  // Four-factor diamond hallmark
  const cx: number = FACE_W / 2
  const cy = 400
  const r = 130
  const quads: [string, number, number, number, number][] = [
    ['#FCA311', cx, cy - r, cx + r, cy],
    ['#FFFFFF', cx + r, cy, cx, cy + r],
    ['#FCA311', cx, cy + r, cx - r, cy],
    ['#003566', cx - r, cy, cx, cy - r]
  ]
  quads.forEach(([color, x1, y1, x2, y2]: [string, number, number, number, number]) => {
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
  text(ctx, '4-FACTOR ANALYSIS  /  10-POINT SCALE', cx, 880, {
    size: 17,
    mono: true,
    weight: 700,
    color: '#FCA311',
    align: 'center',
    spacing: 1.5,
    maxWidth: FACE_W - 120
  })
  ctx.restore()
}

let fontsPromise: Promise<void> | null = null
export function loadSlabFonts(): Promise<void> {
  if (!fontsPromise) {
    const timeout: Promise<void> = new Promise((resolve) => window.setTimeout(resolve, 2500))
    const fonts: Promise<void> = Promise.all([
      document.fonts.load(`800 40px ${SANS}`),
      document.fonts.load(`700 20px ${MONO}`),
      document.fonts.load(`800 20px ${MONO}`)
    ]).then(
      (): void => undefined,
      (): void => undefined
    )
    fontsPromise = Promise.race([fonts, timeout])
  }
  return fontsPromise
}

const imageCache: Map<string, Promise<HTMLImageElement | null>> = new Map()
export function loadSlabImage(src: string): Promise<HTMLImageElement | null> {
  let p: Promise<HTMLImageElement | null> | undefined = imageCache.get(src)
  if (!p) {
    p = new Promise((resolve) => {
      const img = new Image()
      img.onload = (): void => resolve(img)
      img.onerror = (): void => resolve(null)
      img.src = src
    })
    imageCache.set(src, p)
  }
  return p
}
