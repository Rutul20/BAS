import { useRef } from 'react'
import Slab from '../components/Slab'
import ContactButtons from '../components/ContactButtons'
import { cards } from '../data/cards'
import { usePickedCard } from '../theme/PickedCard'
import { useTilt } from '../theme/useTilt'

export default function Hero(): JSX.Element {
  const { card, pick } = usePickedCard()
  const box = useRef<HTMLSpanElement>(null)
  useTilt(box)

  return (
    <section className="tone-paper overflow-x-clip">
      <div className="wrap hero">
        <h1 className="big">
          Your card.
          <br />
          Our grade.
        </h1>
        <div className="stage">
          {/* The travelling slab leaves from this box and returns to it */}
          <span ref={box} className="slab-box" data-anchor="hero">
            {/* The key restarts the spin for each new card */}
            <Slab key={card.id} card={card} className="slab-spin" />
          </span>
          <div aria-hidden="true" className="slab-shadow" />
        </div>
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8 md:mt-10">
          <div>
            <p className="lead">Pick a plan, then call or email to book. We grade your card, seal it and send it back.</p>
            <ContactButtons className="mt-6" />
          </div>
          <div role="group" aria-label="Pick a card to see its slab" className="picker">
            {cards.map((c) => (
              <button key={c.id} type="button" aria-pressed={c.id === card.id} aria-label={c.name} onClick={(): void => pick(c.id)}>
                <img src={c.image} alt="" width={720} height={964} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
