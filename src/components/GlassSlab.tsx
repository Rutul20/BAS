import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react'

interface GlassSlabProps {
  children: ReactNode
  // Resting tilt in degrees, so the slab reads as a 3D object even when idle.
  restX?: number
  restY?: number
  // Seconds; offsets the idle float so neighbouring slabs do not bob in unison.
  floatDelay?: number
  className?: string
}

// Wraps any card in a clear glass case that floats and tilts toward the cursor.
// Styles live in index.css (.glass-slab, .glass-float).
export default function GlassSlab({
  children,
  restX = 4,
  restY = 0,
  floatDelay = 0,
  className = ''
}: GlassSlabProps): JSX.Element {
  const ref = useRef<HTMLDivElement>(null)

  const apply = (rx: number, ry: number, sx: number, sy: number): void => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rx', `${rx}deg`)
    el.style.setProperty('--ry', `${ry}deg`)
    el.style.setProperty('--sx', `${sx}%`)
    el.style.setProperty('--sy', `${sy}%`)
  }

  const handleMove = (e: PointerEvent<HTMLDivElement>): void => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    const rect: DOMRect = ref.current.getBoundingClientRect()
    const px: number = (e.clientX - rect.left) / rect.width
    const py: number = (e.clientY - rect.top) / rect.height
    apply(restX + (0.5 - py) * 14, restY + (px - 0.5) * 18, px * 100, py * 100)
  }

  const rest = { '--rx': `${restX}deg`, '--ry': `${restY}deg` } as CSSProperties

  return (
    <div className={`glass-float w-full flex ${className}`} style={{ animationDelay: `${-floatDelay}s` }}>
      <div
        ref={ref}
        className="glass-slab w-full flex"
        style={rest}
        onPointerMove={handleMove}
        onPointerLeave={(): void => apply(restX, restY, 50, 0)}
      >
        {children}
      </div>
    </div>
  )
}
