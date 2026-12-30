// One slab that follows the visitor down the page: hero, four layers, beside the game, then the shelf.
// Sections mark their spot with data-anchor. Every frame it reads where the spots are on screen and
// places itself between two of them, so nothing here depends on page heights.
import { useEffect, useRef } from 'react'
import Slab from '../components/Slab'
import { cards } from '../data/cards'
import { usePickedCard } from '../theme/PickedCard'
import { useTilt } from '../theme/useTilt'
import { type Slab3d } from '../three/slab3d'

interface Pose {
  x: number // center on screen
  y: number
  w: number // width
  ay: number // angles, in degrees
  ax: number
  az: number
  swy: number // how far the pointer can turn it
  swx: number
  stand: number // 1 when standing on its bottom edge, as on the shelf
  h: number // height above the page, for the shadow
  persp: number
}
type Spot = Pick<Pose, 'x' | 'y' | 'w'>

const KEYS = ['x', 'y', 'w', 'ay', 'ax', 'az', 'swy', 'swx', 'stand', 'h', 'persp'] as const

const clamp = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v))
const ease = (t: number): number => t * t * (3 - 2 * t)

const spot = (name: string): Spot | null => {
  const r: DOMRect | undefined = document.querySelector(`[data-anchor="${name}"]`)?.getBoundingClientRect()
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } : null
}

// Share of the trip done. It starts when the spot being left reaches `leave` on screen and ends
// when the spot ahead reaches `arrive`.
const trip = (leave: number, from: number, to: number, arrive: number): number =>
  clamp((leave - from) / Math.max(120, leave + (to - from) - arrive))

export default function Traveller(): JSX.Element {
  const { card } = usePickedCard()
  const ref = useRef<HTMLDivElement>(null)
  const slot = useRef<number>(0)
  const kick = useRef<() => void>((): void => undefined)
  const canvas = useRef<HTMLCanvasElement>(null)
  const gl = useRef<Slab3d | null>(null) // the 3D slab, once it has loaded. Until then, and where it cannot run, the CSS slab shows.
  const pickedAt = useRef<number>(0)
  slot.current = cards.findIndex((c) => c.id === card.id)
  useTilt(ref)

  useEffect((): (() => void) => {
    const el = ref.current
    const root: DOMTokenList = document.documentElement.classList
    const pin: HTMLElement | null = document.querySelector('.layers-pin')
    const section: HTMLElement | null = document.querySelector('.layers')
    const track: HTMLElement | null = document.querySelector('.layers-track')
    if (!el || !pin || !section || !track) return (): void => undefined

    let frame = 0
    let last = 0
    let lastTotal = -1
    let swing = 0 // degrees it leans from its own speed, on a spring
    let swingSpeed = 0
    // Wide screens hold the whole layers section still. Others hold only the slab's spot (see index.css).
    let pinned = true
    let stickTop = 0
    const measure = (): void => {
      pinned = getComputedStyle(pin).position === 'sticky'
      const spotEl: Element | null = track.querySelector('.layers-spot')
      stickTop = spotEl ? parseFloat(getComputedStyle(spotEl).top) || 0 : 0
    }
    measure()

    const draw = (now: number): void => {
      frame = 0
      const H = spot('hero')
      const L = spot('layers')
      const G = spot('game')
      const S = spot('shelf')
      if (!H || !L || !G || !S) return
      const vh: number = window.innerHeight
      const pinTop: number = pin.getBoundingClientRect().top
      const box: DOMRect = section.getBoundingClientRect()

      // Where each trip starts and ends, as heights on screen
      const heroLeave: number = Math.min(H.y + window.scrollY, vh * 0.3)
      const layersHold: number = pinned ? L.y - pinTop : stickTop + L.w * 0.825 // where the spot stays still
      const t1: number = trip(heroLeave, H.y, L.y, layersHold)
      const t2: number = trip(layersHold, L.y, G.y, vh * 0.26)
      const t3: number = trip(vh * 0.14, G.y, S.y, vh * 0.72)

      // How far the layers are apart
      // How far the layers are apart: they open and close during the hold
      const lane: DOMRect = track.getBoundingClientRect()
      const pad: number = L.w * 0.2
      const held: number = pinned ? -box.top / (box.height - vh) : (stickTop - lane.top - pad) / (lane.height - pad - L.w * 1.65)
      let open: number = ease(clamp((held - 0.05) / 0.3)) * (1 - ease(clamp((held - 0.72) / 0.24)))
      if (t1 < 0.98 || t2 > 0.02) open = 0

      const hero: Pose = { ...H, ay: -16, ax: 4, az: 5, swy: 16, swx: -9, stand: 0, h: 1, persp: 1500 }
      const layers: Pose = { ...L, ay: -18 + open * 64, ax: -8 * open, az: 0, swy: 12, swx: -6, stand: 0, h: 1 - open * 0.7, persp: 1500 }
      const game: Pose = { ...G, ay: 18, ax: 6, az: -7, swy: 10, swx: -6, stand: 0, h: 0.6, persp: 1500 }
      const shelf: Pose = { ...S, ay: slot.current * 8 - 16, ax: 0, az: 0, swy: 16, swx: 0, stand: 1, h: 0, persp: 1100 }

      const [a, b, t]: [Pose, Pose, number] = t3 > 0 ? [game, shelf, t3] : t2 > 0 ? [layers, game, t2] : [hero, layers, t1]
      const p: number = ease(t)
      const at = { ...a }
      for (const k of KEYS) at[k] = a[k] + (b[k] - a[k]) * p
      // Sideways it moves late, so the path bends instead of running straight. To the shelf it comes
      // down the right-hand side, which the shelf's heading leaves free, then slides to its place.
      at.x = a.x + (b.x - a.x) * (t3 > 0 ? ease(clamp((p - 0.9) / 0.1)) : ease(p))
      const lift: number = Math.sin(Math.PI * p)
      at.w *= 1 + 0.08 * lift
      at.h += 0.9 * lift

      // Lean into the movement, overshoot, then settle
      const total: number = ease(t1) + ease(t2) + ease(t3)
      const dt: number = clamp((now - last) / 1000, 0.001, 0.05)
      const speed: number = lastTotal < 0 ? 0 : (total - lastTotal) / dt
      last = now
      lastTotal = total
      const want: number = clamp(speed * 7, -12, 12)
      swingSpeed += ((want - swing) * 90 - swingSpeed * 8) * dt
      swing += swingSpeed * dt
      // A newly picked card spins into view
      const sinceP: number = clamp((now - pickedAt.current) / 900)
      const pickSpin: number = -200 * (1 - sinceP) ** 3
      const still: boolean = Math.abs(swing) < 0.05 && Math.abs(swingSpeed) < 0.5 && want === 0 && sinceP === 1
      if (still) swing = swingSpeed = 0
      at.ax += swing * 0.6
      at.az += swing * 0.35 * (b.x < a.x ? -1 : 1)

      const full: number = Math.max(H.w, L.w, G.w, S.w)
      const scale: number = at.w / full
      const set = (name: string, value: number | string): void => el.style.setProperty(name, String(value))
      el.style.transform = `translate3d(${at.x}px, ${at.y}px, 0) scale(${scale})`
      set('--w', `${full}px`)
      set('--persp', `${at.persp / scale}px`)
      for (const k of ['ay', 'ax', 'az', 'swy', 'swx', 'stand', 'h'] as const) set(`--${k}`, at[k].toFixed(3))
      set('--o', open.toFixed(3))
      // One full flip on every trip. To the shelf it waits until the slab is out from behind the game.
      const spin: number = 360 * ease(clamp(t3 > 0 ? (p - 0.4) / 0.5 : (p - 0.12) / 0.76)) + pickSpin
      set('--spin', spin.toFixed(2))
      set('--sh', (Math.min(1, at.h * 2) * (1 - 0.25 * Math.max(0, at.h - 1))).toFixed(3))
      el.classList.add('on')

      if (gl.current) {
        const mx: number = parseFloat(el.style.getPropertyValue('--mx')) || 0
        const my: number = parseFloat(el.style.getPropertyValue('--my')) || 0
        gl.current.draw({
          x: at.x,
          y: at.y,
          w: at.w,
          turn: at.ay + mx * at.swy + spin,
          tip: at.ax + my * at.swx,
          roll: at.az,
          open,
          stand: at.stand,
          persp: at.persp
        })
      }
      // At rest at either end, the section's own CSS slab takes over. The 3D slab has no twin there, so it stays.
      root.toggle('at-hero', !gl.current && t1 === 0 && still)
      root.toggle('at-shelf', !gl.current && t3 >= 1 && still)
      if (t3 >= 0.97) root.add('fanned')
      else if (t3 < 0.8) root.remove('fanned')
      if (!still) frame = requestAnimationFrame(draw)
    }

    const go = (): void => {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const onResize = (): void => {
      measure()
      gl.current?.resize()
      go()
    }
    kick.current = go
    root.add('journey')
    // Capture also hears the shelf scrolling sideways on phones
    window.addEventListener('scroll', go, { passive: true, capture: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', go, { passive: true }) // the 3D slab leans towards the pointer too
    // The game changes the page height when it shows its results
    const watch = new ResizeObserver(go)
    watch.observe(document.body)
    go()

    // The 3D engine is large, so it loads after the page is up
    let gone = false
    void import('../three/slab3d').then((m): void => {
      if (gone || !canvas.current) return
      const made: Slab3d | null = m.createSlab3d(canvas.current, go)
      if (!made) return
      made.setCard(cards[slot.current])
      gl.current = made
      el.classList.add('gl')
      root.add('gl')
      go()
    })
    return (): void => {
      gone = true
      gl.current?.dispose()
      gl.current = null
      cancelAnimationFrame(frame)
      watch.disconnect()
      window.removeEventListener('scroll', go, { capture: true })
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', go)
      root.remove('journey', 'at-hero', 'at-shelf', 'fanned', 'gl')
    }
  }, [])

  // A new card: move to its place on the shelf if needed, and spin
  useEffect((): void => {
    pickedAt.current = performance.now()
    gl.current?.setCard(card)
    kick.current()
  }, [card])

  return (
    <>
      <div ref={ref} aria-hidden="true" className="traveller">
        <div className="traveller-shadow" />
        <Slab card={card} tags />
      </div>
      <canvas ref={canvas} aria-hidden="true" className="traveller-gl" />
    </>
  )
}
