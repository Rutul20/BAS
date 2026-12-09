import { forwardRef } from 'react'

// Fixed, flat backdrop. Its solid colour is blended between sections on scroll by useBackdropColor.
const GlassBackdrop = forwardRef<HTMLDivElement>(function GlassBackdrop(_props, ref): JSX.Element {
  return <div ref={ref} aria-hidden="true" className="g-backdrop" />
})

export default GlassBackdrop
