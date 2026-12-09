import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

type Rgb = [number, number, number]

function hexToRgb(hex: string): Rgb {
  const n: number = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

// Blends the fixed page backdrop from one section's colour to the next as each section
// (any element with data-bg="#rrggbb") rises through the bottom third of the viewport,
// so its text never sits on the previous section's colour for long.
export function useBackdropColor(rootRef: RefObject<HTMLElement>, backdropRef: RefObject<HTMLElement>): void {
  useEffect((): (() => void) => {
    const root = rootRef.current
    const backdrop = backdropRef.current
    if (!root || !backdrop) return (): void => undefined
    const sections: HTMLElement[] = Array.from(root.querySelectorAll<HTMLElement>('[data-bg]'))
    const colors: Rgb[] = sections.map((s: HTMLElement) => hexToRgb(s.dataset.bg as string))
    let raf = 0

    const update = (): void => {
      raf = 0
      if (!sections.length) return
      const vh: number = window.innerHeight
      let c: Rgb = colors[0]
      for (let i = 1; i < sections.length; i += 1) {
        const rect: DOMRect = sections[i].getBoundingClientRect()
        const top: number = rect.top
        // The last block (the footer) can never rise far up the screen, so it finishes
        // blending once it is fully in view.
        const isLast: boolean = i === sections.length - 1
        const p: number = isLast
          ? Math.min(1, Math.max(0, (vh - top) / Math.min(vh * 0.5, rect.height)))
          : Math.min(1, Math.max(0, (vh - top) / (vh * 0.35)))
        if (p <= 0) break
        const n: Rgb = colors[i]
        c = [c[0] + (n[0] - c[0]) * p, c[1] + (n[1] - c[1]) * p, c[2] + (n[2] - c[2]) * p]
      }
      backdrop.style.backgroundColor = `rgb(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])})`
    }
    const request = (): void => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return (): void => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [rootRef, backdropRef])
}

// CSS 3D scroll treatments for the HTML sections. Each section gets a different move:
//   hero copy      drifts up and back as the slab leaves
//   headings       hinge up from the baseline
//   step cards     start as a stacked deck and deal out into their grid
//   factor cards   tilt up from lying flat, one after another
//   category tags  fly in from different depths
export function useHomeMotion(rootRef: RefObject<HTMLElement>, enabled: boolean): void {
  useEffect((): (() => void) => {
    const root = rootRef.current
    if (!root || !enabled) return (): void => undefined

    const ctx = gsap.context((): void => {
      gsap.to('[data-hero-copy]', {
        y: -80,
        opacity: 0.1,
        ease: 'none',
        scrollTrigger: { trigger: '[data-section="hero"]', start: 'top top', end: 'bottom 30%', scrub: true }
      })

      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el: HTMLElement): void => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28, rotationX: -32, transformPerspective: 900, transformOrigin: '50% 100%' },
          {
            opacity: 1,
            y: 0,
            rotationX: 0,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top 97%', end: 'top 76%', scrub: 0.4 }
          }
        )
      })

      const deck: HTMLElement[] = gsap.utils.toArray<HTMLElement>('[data-deck-card]')
      if (deck.length) {
        gsap.set(deck, { zIndex: (i: number): number => deck.length - i })
        gsap.fromTo(
          deck,
          {
            x: (i: number, el: HTMLElement): number => deck[0].offsetLeft - el.offsetLeft + i * 8,
            y: (i: number, el: HTMLElement): number => deck[0].offsetTop - el.offsetTop - i * 8,
            rotationZ: (i: number): number => (i - 1.5) * 5,
            rotationY: -30,
            scale: 0.9,
            transformPerspective: 1100
          },
          {
            x: 0,
            y: 0,
            rotationZ: 0,
            rotationY: 0,
            scale: 1,
            ease: 'power2.out',
            stagger: 0.14,
            scrollTrigger: {
              trigger: '[data-deck]',
              start: 'top 88%',
              end: 'top 30%',
              scrub: 0.5,
              invalidateOnRefresh: true
            }
          }
        )
      }

      gsap.fromTo(
        '[data-factor-card]',
        { rotationX: 80, y: 100, opacity: 0, transformPerspective: 1000, transformOrigin: '50% 100%' },
        {
          rotationX: 0,
          y: 0,
          opacity: 1,
          ease: 'power2.out',
          stagger: 0.16,
          scrollTrigger: { trigger: '[data-factors]', start: 'top 90%', end: 'top 35%', scrub: 0.5 }
        }
      )

      gsap.fromTo(
        '[data-tag]',
        {
          x: (i: number): number => ((i % 3) - 1) * 80,
          y: (i: number): number => 60 + (i % 4) * 28,
          z: (i: number): number => -320 + (i % 3) * 230,
          rotationY: (i: number): number => (i % 2 ? 1 : -1) * 38,
          opacity: 0,
          transformPerspective: 900
        },
        {
          x: 0,
          y: 0,
          z: 0,
          rotationY: 0,
          opacity: 1,
          ease: 'power2.out',
          stagger: 0.07,
          scrollTrigger: { trigger: '[data-tags]', start: 'top 92%', end: 'top 48%', scrub: 0.5 }
        }
      )
    }, root)

    // Web fonts and card images change section heights after first layout.
    const refresh = (): void => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    void document.fonts.ready.then(refresh)

    return (): void => {
      window.removeEventListener('load', refresh)
      ctx.revert()
    }
  }, [rootRef, enabled])
}
