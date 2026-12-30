import ContactBand from '../components/ContactBand'
import { gradingScale } from '../data/gradingScaleData'

const checks: { name: string; text: string }[] = [
  { name: 'Centering', text: 'How even the borders are, side to side and top to bottom.' },
  { name: 'Corners', text: 'Whether all four points are still sharp.' },
  { name: 'Edges', text: 'Chips and whitening along the cut.' },
  { name: 'Surface', text: 'Scratches, print marks and residue.' }
]

export default function GradingScalePage(): JSX.Element {
  return (
    <>
      <section className="tone-paper pt-10 pb-16 sm:pb-24">
        <div className="wrap">
          <h1 className="big uppercase text-[clamp(56px,11.4vw,172px)] !leading-[0.96]">Grading scale</h1>
          <p className="lead mt-6">Nineteen grades, from 10 (Gem Mint) down to 1 (Poor). Every card is checked on the same four things.</p>
          <dl className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {checks.map((c) => (
              <div key={c.name} className="border-t-[3px] border-current pt-4">
                <dt className="num text-[28px] leading-tight">{c.name}</dt>
                <dd className="mt-1">{c.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="tone-white band">
        <div className="wrap">
          <h2 className="big">What each grade means</h2>
          <ul className="mt-10">
            {gradingScale.map((g) => (
              <li
                key={g.displayNumber}
                className="grid grid-cols-[84px_minmax(0,1fr)] lg:grid-cols-[120px_240px_minmax(0,1fr)] gap-x-5 lg:gap-x-10 py-6 border-t border-[color-mix(in_srgb,var(--ink)_30%,#fff)]"
              >
                <span className="num text-[52px] lg:text-[64px] leading-none row-span-2 lg:row-span-1">{g.displayNumber}</span>
                <h3 className="big">{g.name}</h3>
                <div className="col-start-2 lg:col-start-3 mt-1 lg:mt-0 max-w-[68ch]">
                  <p>{g.description}</p>
                  <p className="t-body mt-2 text-[15px]">
                    <strong>Centering:</strong> {g.centering}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <p className="t-body mt-8 max-w-[68ch] text-[15px]">
            These descriptions are a guide. We can only give a grade after seeing the card itself, so booking a plan does not promise a grade.
          </p>
        </div>
      </section>
      <ContactBand />
    </>
  )
}
