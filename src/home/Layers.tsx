// The slab comes apart while this section scrolls past, then closes again. The travelling slab
// (Traveller.tsx) does the opening; this section gives it a place to do it.
import Slab from '../components/Slab'
import { usePickedCard } from '../theme/PickedCard'
import { JOURNEY } from '../theme/useTilt'

const parts: { name: string; text: string }[] = [
  { name: 'Back case', text: 'The clear shell your card rests on.' },
  { name: 'Your card', text: 'Graded on centering, corners, edges and surface.' },
  { name: 'Grade label', text: "The card's name, its set and the grade we gave it." },
  { name: 'Front case', text: 'Closes over the card and is sealed shut.' }
]

export default function Layers(): JSX.Element {
  const { card } = usePickedCard()
  return (
    <section className="tone-ink layers">
      <div className="layers-pin">
        <div className="wrap layers-grid">
          <div className="layers-text">
            <h2 className="big">
              Four layers,
              <br />
              one sealed card
            </h2>
            <dl className="mt-8 border-t border-current">
              {parts.map((p) => (
                <div key={p.name} className="py-3 border-b border-current sm:flex gap-6">
                  <dt className="font-bold sm:w-32 shrink-0">{p.name}</dt>
                  <dd className="t-body">{p.text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div aria-hidden="true" className={`stage layers-stage ${JOURNEY ? 'layers-track' : ''}`}>
            {JOURNEY ? (
              <span className="slab-box layers-spot" data-anchor="layers" />
            ) : (
              <div className="layers-spot layers-open">
                <Slab card={card} tags />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
