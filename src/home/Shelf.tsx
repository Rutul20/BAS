import { useRef, type CSSProperties } from 'react'
import Slab from '../components/Slab'
import { cards } from '../data/cards'
import { usePickedCard } from '../theme/PickedCard'
import { useTilt } from '../theme/useTilt'

export default function Shelf(): JSX.Element {
  const { card, pick } = usePickedCard()
  const row = useRef<HTMLDivElement>(null)
  useTilt(row)
  const picked: number = cards.findIndex((c) => c.id === card.id)

  return (
    <section id="shelf" className="tone-paper band">
      <div className="wrap">
        <div className="shelf-head">
          <h2 className="big">Made to be shown off</h2>
          <p className="lead">Pick one, and it becomes the slab you see across the site. These are example cards, to show how a finished slab looks.</p>
        </div>
        <div className="shelf-scroll">
          <div className="shelf-inner">
            <div ref={row} className="shelf-row" style={{ '--mx': 0, '--my': 0, '--pick': picked } as CSSProperties}>
              {cards.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={c.id === card.id}
                  onClick={(): void => pick(c.id)}
                  className="stage"
                  style={{ '--ay': i * 8 - 16, '--i': i, '--delay': `${Math.abs(i - picked) * 70}ms`, '--mx': 'inherit', '--my': 'inherit' } as CSSProperties}
                >
                  {/* The travelling slab lands in the picked card's box, and the others slide out from behind it */}
                  <span className="slab-box" data-anchor={i === picked ? 'shelf' : undefined}>
                    <Slab card={c} />
                  </span>
                </button>
              ))}
            </div>
            <div aria-hidden="true" className="plank" />
            <ul aria-hidden="true" className="shelf-tags">
              {cards.map((c) => (
                <li key={c.id} className={c.id === card.id ? 'on' : ''}>
                  <strong className="block">{c.name}</strong>
                  {c.grade} {c.gradeName}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
