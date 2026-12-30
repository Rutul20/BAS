// A graded card in its case, built from flat layers in CSS 3D. Its size comes from --w on a parent.
// The layers can be pulled apart with --o (see the Slab part of index.css).
// The print (label, seal strip, case edges, back) is painted by slabFaces.ts, the same as on the 3D slab.
import { useEffect, useRef } from 'react'
import { type SlabCard } from '../data/cards'
import { paintCardBack, paintCase, paintLabel, paintLabelBack, paintStrip, slabFonts } from './slabFaces'

interface SlabProps {
  card: SlabCard
  className?: string
  tags?: boolean // name each layer when the slab is open
}

type Painter = (canvas: HTMLCanvasElement, card: SlabCard, scale: number) => void

function Print({ paint, card, scale = 1.6 }: { paint: Painter; card: SlabCard; scale?: number }): JSX.Element {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect((): (() => void) => {
    let live = true
    const draw = (): void => {
      if (live && ref.current) paint(ref.current, card, scale)
    }
    draw()
    void slabFonts().then(draw)
    return (): void => {
      live = false
    }
  }, [paint, card, scale])
  return <canvas ref={ref} />
}

export default function Slab({ card, className = '', tags = false }: SlabProps): JSX.Element {
  const tag = (name: string): JSX.Element | null => (tags ? <span className="layer-tag">{name}</span> : null)
  return (
    <span role="img" aria-label={`${card.name}, ${card.set}, in a slab. Grade ${card.grade}, ${card.gradeName}.`} className={`slab ${className}`}>
      <span aria-hidden="true" className="slab-back">
        <span className="slab-tier">
          <Print paint={paintLabelBack} card={card} />
        </span>
        <span className="slab-art">
          <Print paint={paintCardBack} card={card} />
        </span>
        <span className="slab-strip">
          <Print paint={paintStrip} card={card} />
        </span>
        <span className="slab-case">
          <Print paint={paintCase} card={card} scale={1} />
        </span>
      </span>
      <span aria-hidden="true" className="slab-side slab-left" />
      <span aria-hidden="true" className="slab-side slab-right" />
      <span aria-hidden="true" className="slab-plate">
        {tag('Back case')}
        <span className="slab-well" />
      </span>
      <span aria-hidden="true" className="slab-art">
        {tag('Your card')}
        <img src={card.image} alt="" width={720} height={964} draggable={false} />
      </span>
      <span aria-hidden="true" className="slab-tier">
        {tag('Grade label')}
        <Print paint={paintLabel} card={card} />
        <span className="slab-strip">
          <Print paint={paintStrip} card={card} />
        </span>
      </span>
      <span aria-hidden="true" className="slab-glass">
        {tag('Front case')}
        <span className="slab-case">
          <Print paint={paintCase} card={card} scale={1} />
        </span>
      </span>
    </span>
  )
}
