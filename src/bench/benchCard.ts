// The demo card on the "You be the grader" bench: where its flaws are and how it is painted.
// Everything is in card pixels, so the painter, the hit tests and the overlays share one set of numbers.

import { type SlabCard } from '../data/cards'

export const CARD_W = 1500
export const CARD_H = 2100

export type Light = 'normal' | 'angled' | 'uv'

// Artwork position inside the card. 96 px on the left against 64 px on the right is 60/40.
export const ART = { left: 96, right: CARD_W - 64, top: 110, bottom: CARD_H - 110 } as const

export const BAS_GRADE = 8

// Slab label for the graded demo card, marked as a demo so it can't pass for a real grade.
export function demoSlab(gradeName: string, image: string): SlabCard {
  return {
    name: 'Kaira Volt',
    set: 'Demo copy',
    grade: String(BAS_GRADE),
    gradeName,
    image,
    series: 'STORM COURIERS',
    title: 'KAIRA VOLT',
    detail: 'DEMO COPY \u2022 NOT A REAL GRADE',
    cert: '#BAS-DEMO',
    subs: ['8', '8.5', '8.5', '8']
  }
}

export type FlawId = 'centering' | 'corner' | 'edge' | 'scratch' | 'residue'

export interface Flaw {
  id: FlawId
  title: string
  detail: string
  light: Light
  // Ellipse that counts as a hit. Centering is measured with the guides, so it has none.
  area?: { x: number; y: number; rx: number; ry: number }
}

export const FLAWS: Flaw[] = [
  {
    id: 'centering',
    title: 'Borders are 60/40',
    detail: 'The left border is wider than the right. That is the limit for a grade 8.',
    light: 'normal'
  },
  {
    id: 'corner',
    title: 'Soft bottom-left corner',
    detail: 'The tip is rounded and white fibers show through the ink.',
    light: 'normal',
    area: { x: 70, y: CARD_H - 70, rx: 190, ry: 190 }
  },
  {
    id: 'edge',
    title: 'Whitening on the right edge',
    detail: 'A run of small chips just below the middle.',
    light: 'normal',
    area: { x: CARD_W - 30, y: 1150, rx: 140, ry: 260 }
  },
  {
    id: 'scratch',
    title: 'Hairline scratch in the sky',
    detail: 'Almost invisible head-on. Angled light makes it stand out.',
    light: 'angled',
    area: { x: 420, y: 345, rx: 240, ry: 170 }
  },
  {
    id: 'residue',
    title: 'Residue on the rooftop',
    detail: 'A small spot that only glows under UV light.',
    light: 'uv',
    area: { x: 1150, y: 1560, rx: 180, ry: 180 }
  }
]

export function hits(flaw: Flaw, x: number, y: number): boolean {
  if (!flaw.area) return false
  const { area } = flaw
  return ((x - area.x) / area.rx) ** 2 + ((y - area.y) / area.ry) ** 2 <= 1
}

// Left border as a share of both side borders, as graders quote it: 60 means 60/40.
export function leftShare(left: number, right: number): number {
  const total: number = left + (CARD_W - right)
  return total <= 0 ? 50 : Math.round((left / total) * 100)
}

export function guidesMatch(left: number, right: number): boolean {
  return Math.abs(left - ART.left) <= 16 && Math.abs(right - ART.right) <= 16 && Math.abs(leftShare(left, right) - 60) <= 3
}

type Ctx = CanvasRenderingContext2D

// Seeded, so the flaws land in the same place on every visit and in every light.
function seeded(seed: number): () => number {
  let s: number = seed
  return (): number => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

const R = 58
const SOFT = 98

function outline(ctx: Ctx): void {
  const rnd = seeded(11)
  ctx.beginPath()
  ctx.moveTo(R, 0)
  ctx.arcTo(CARD_W, 0, CARD_W, R, R)
  ctx.arcTo(CARD_W, CARD_H, CARD_W - R, CARD_H, R)
  ctx.lineTo(SOFT, CARD_H)
  // The worn corner: a wider, slightly ragged curve
  for (let i = 1; i < 26; i += 1) {
    const a: number = Math.PI / 2 + (i / 26) * (Math.PI / 2)
    const r: number = SOFT + (rnd() - 0.5) * 4
    ctx.lineTo(SOFT + Math.cos(a) * r, CARD_H - SOFT + Math.sin(a) * r)
  }
  ctx.lineTo(0, CARD_H - SOFT)
  ctx.arcTo(0, 0, R, 0, R)
  ctx.closePath()
}

function wear(ctx: Ctx): void {
  // Corner fibers, dense at the tip and fading inwards
  const c = seeded(23)
  for (let i = 0; i < 620; i += 1) {
    const a: number = Math.PI / 2 + (0.5 + (c() + c() + c() - 1.5) * 0.42) * (Math.PI / 2)
    const r: number = SOFT + 3 - 34 * c() ** 3
    const x: number = SOFT + Math.cos(a) * r
    const y: number = CARD_H - SOFT + Math.sin(a) * r
    ctx.fillStyle = `rgba(250, 246, 238, ${0.2 + c() * 0.6})`
    ctx.beginPath()
    ctx.ellipse(x, y, 1 + c() * 3.6, 0.7 + c() * 1.7, a + (c() - 0.5), 0, Math.PI * 2)
    ctx.fill()
  }
  // Edge chips
  const e = seeded(57)
  for (let i = 0; i < 26; i += 1) {
    const y: number = 960 + e() * 380
    const depth: number = 3 + 11 * e() ** 2
    const len: number = 5 + e() * 24
    ctx.fillStyle = `rgba(250, 246, 238, ${0.65 + e() * 0.35})`
    ctx.beginPath()
    ctx.moveTo(CARD_W + 2, y - len)
    ctx.lineTo(CARD_W - depth * 0.7, y - len * 0.4)
    ctx.lineTo(CARD_W - depth, y + len * 0.2)
    ctx.lineTo(CARD_W - depth * 0.4, y + len * 0.7)
    ctx.lineTo(CARD_W + 2, y + len)
    ctx.fill()
  }
}

// Drawn as short segments of uneven weight, because a real scratch skips across the surface.
function scratch(ctx: Ctx, strength: number): void {
  const rnd = seeded(37)
  const lines: [number, number, number, number, number, number][] = [
    [255, 440, 400, 330, 585, 252],
    [372, 392, 440, 345, 505, 318]
  ]
  ctx.lineCap = 'round'
  lines.forEach(([x0, y0, cx, cy, x1, y1], line: number): void => {
    const at = (t: number): [number, number] => {
      const u: number = 1 - t
      return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]
    }
    const steps = 46
    for (let i = 0; i < steps; i += 1) {
      const fade: number = Math.sin(((i + 0.5) / steps) * Math.PI) ** 0.5
      const a: number = strength * fade * (rnd() < 0.14 ? 0.12 : 0.45 + rnd() * 0.55) * (line ? 0.55 : 1)
      const [ax, ay] = at(i / steps)
      const [bx, by] = at((i + 1) / steps)
      const width: number = 1 + rnd() * 1.5
      const stroke = (dy: number, color: string): void => {
        ctx.strokeStyle = color
        ctx.lineWidth = width
        ctx.beginPath()
        ctx.moveTo(ax, ay + dy)
        ctx.lineTo(bx, by + dy)
        ctx.stroke()
      }
      stroke(2.4, `rgba(0, 0, 0, ${a * 0.6})`)
      stroke(0, `rgba(255, 252, 244, ${a})`)
    }
  })
}

function residue(ctx: Ctx): void {
  const rnd = seeded(91)
  for (let i = 0; i < 14; i += 1) {
    const a: number = rnd() * Math.PI * 2
    const d: number = rnd() * 48
    const x: number = 1150 + Math.cos(a) * d
    const y: number = 1560 + Math.sin(a) * d * 0.7
    const r: number = 14 + rnd() * 30
    const g: CanvasGradient = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, 'rgba(190, 236, 255, 0.26)')
    g.addColorStop(0.7, 'rgba(150, 210, 255, 0.16)')
    g.addColorStop(1, 'rgba(120, 190, 255, 0)')
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
}

export function paintBenchCard(canvas: HTMLCanvasElement, art: HTMLImageElement, light: Light): void {
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx: Ctx | null = canvas.getContext('2d')
  if (!ctx) return
  ctx.save()
  outline(ctx)
  ctx.clip()

  // Card stock with a little print grain
  ctx.fillStyle = '#F3A81C'
  ctx.fillRect(0, 0, CARD_W, CARD_H)
  const g = seeded(5)
  for (let i = 0; i < 5000; i += 1) {
    ctx.fillStyle = g() > 0.5 ? 'rgba(255, 255, 255, 0.07)' : 'rgba(110, 60, 0, 0.07)'
    ctx.fillRect(g() * CARD_W, g() * CARD_H, 3, 3)
  }

  const w: number = ART.right - ART.left
  const h: number = ART.bottom - ART.top
  const scale: number = Math.max(w / art.naturalWidth, h / art.naturalHeight)
  const sw: number = w / scale
  const sh: number = h / scale
  ctx.drawImage(art, (art.naturalWidth - sw) / 2, (art.naturalHeight - sh) / 2, sw, sh, ART.left, ART.top, w, h)
  ctx.strokeStyle = '#0B1424'
  ctx.lineWidth = 5
  ctx.strokeRect(ART.left, ART.top, w, h)

  if (light === 'normal') scratch(ctx, 0.14)

  if (light === 'angled') {
    const shade: CanvasGradient = ctx.createLinearGradient(0, 0, CARD_W, CARD_H * 0.6)
    shade.addColorStop(0, 'rgba(0, 0, 0, 0.28)')
    shade.addColorStop(1, 'rgba(0, 0, 0, 0.68)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, CARD_W, CARD_H)
    const sheen: CanvasGradient = ctx.createLinearGradient(0, 300, CARD_W, 1300)
    sheen.addColorStop(0, 'rgba(255, 244, 220, 0.2)')
    sheen.addColorStop(0.45, 'rgba(255, 244, 220, 0.05)')
    sheen.addColorStop(1, 'rgba(255, 244, 220, 0)')
    ctx.fillStyle = sheen
    ctx.fillRect(0, 0, CARD_W, CARD_H)
    scratch(ctx, 0.9)
  }

  if (light === 'uv') {
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = '#3A2BB0'
    ctx.fillRect(0, 0, CARD_W, CARD_H)
    ctx.globalCompositeOperation = 'source-over'
    residue(ctx)
  }

  // Bare paper stays bright in every light
  if (light === 'angled') ctx.globalAlpha = 0.7
  wear(ctx)
  ctx.restore()
}
