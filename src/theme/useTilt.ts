// Leans the slabs inside an element towards the pointer. Touch screens have none, so there they
// lean as the page scrolls. Writes --mx and --my (-1 to 1), which slab.css reads.
import { useEffect, type RefObject } from 'react'

export const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The travelling slab only runs when motion is welcome. Without it every section shows its own slab.
export const JOURNEY: boolean = !reducedMotion()

const clamp = (v: number): number => Math.min(1, Math.max(-1, v))

export function useTilt(ref: RefObject<HTMLElement>): void {
  useEffect((): (() => void) => {
    const el = ref.current
    if (!el || reducedMotion()) return (): void => undefined
    let frame = 0
    const lean = (x: number, y: number): void => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame((): void => {
        el.style.setProperty('--mx', x.toFixed(3))
        el.style.setProperty('--my', y.toFixed(3))
      })
    }
    const onPointer = (e: PointerEvent): void => {
      if (e.pointerType === 'mouse') lean(clamp((e.clientX / window.innerWidth) * 2 - 1), clamp((e.clientY / window.innerHeight) * 2 - 1))
    }
    const onScroll = (): void => {
      const r: DOMRect = el.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return
      const t: number = clamp((r.top + r.height / 2) / (window.innerHeight / 2) - 1)
      lean(t, t * 0.4)
    }
    const touch: boolean = window.matchMedia('(hover: none)').matches
    if (touch) window.addEventListener('scroll', onScroll, { passive: true })
    else window.addEventListener('pointermove', onPointer, { passive: true })
    return (): void => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [ref])
}
