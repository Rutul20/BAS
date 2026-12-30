// The price board: one row per plan, so prices and times line up. On phones each row becomes a block.
// The numbers live in data/plans.ts.
import { Mail, Phone } from 'lucide-react'
import { emailHref, phoneHref } from '../data/contact'
import { highestInsured, plans, rupees } from '../data/plans'

export default function Pricing(): JSX.Element {
  return (
    <section id="pricing" className="tone-ink band">
      <div className="wrap">
        <h2 className="big">Pick your speed</h2>
        <p className="lead t-body mt-4">Every plan gets the same grading and the same slab. Pay more to get your card back sooner, with more cover.</p>

        <div className="mt-12">
          {/* Column names. Each row repeats them for phones and screen readers. */}
          <div aria-hidden="true" className="price-row price-head">
            <span>Plan</span>
            <span>Price per card</span>
            <span>Business days*</span>
            <span>Insured up to</span>
          </div>
          <ul>
            {plans.map((p) => (
              <li key={p.name} className="price-row">
                <div className="price-plan">
                  <h3 className="big">{p.name}</h3>
                  <p className="t-body text-[15px] mt-1">{p.extras.join(', ')}</p>
                </div>
                <p>
                  <span className="price-label">Price per card</span>
                  <span className="num price-figure">{rupees(p.price)}</span>
                </p>
                <p>
                  <span className="price-label">Business days*</span>
                  <span className="num price-figure">{p.days}</span>
                </p>
                <p className="price-cover">
                  <span className="price-label">Insured up to</span>
                  <span className="font-semibold text-lg">{rupees(p.insured)}</span>
                </p>
                <div className="price-book">
                  <a href={phoneHref} aria-label={`Call to book ${p.name}`} className="g-btn g-btn-primary flex-1">
                    <Phone aria-hidden="true" className="w-[18px] h-[18px]" />
                    <span>
                      Call<span className="price-wide"> to book</span>
                    </span>
                  </a>
                  <a href={emailHref} aria-label={`Email to book ${p.name}`} title="Email to book" className="g-btn g-btn-ghost !px-0 w-[52px] shrink-0">
                    <Mail aria-hidden="true" className="w-[18px] h-[18px]" />
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="t-body mt-8 max-w-[72ch] space-y-2">
          <p>GST and return shipping are added to these prices.</p>
          <p>*Estimated from the day your card reaches us. It can take longer when we're busy.</p>
          <p>Is your card worth more than {rupees(highestInsured)}? Call or email us for a separate quote.</p>
        </div>
      </div>
    </section>
  )
}
