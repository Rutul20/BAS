import Hero from '../home/Hero'
import Layers from '../home/Layers'
import Shelf from '../home/Shelf'
import HowItWorks from '../home/HowItWorks'
import GradingBench from '../bench/GradingBench'
import ContactBand from '../components/ContactBand'
import Traveller from '../home/Traveller'
import { JOURNEY } from '../theme/useTilt'

export default function HomePage(): JSX.Element {
  return (
    <>
      <Hero />
      <Layers />
      <section id="grade-a-card" className="tone-tint band">
        <div className="wrap">
          <div className="game-head">
            <div>
              <h2 className="big">Think you can grade this card?</h2>
              <p className="lead t-body mt-4">This copy of Kaira Volt has flaws. Find them, then give it a grade.</p>
            </div>
            {/* Where the travelling slab waits during the game */}
            {JOURNEY && <span aria-hidden="true" className="slab-box game-spot" data-anchor="game" />}
          </div>
          <GradingBench />
        </div>
      </section>
      <Shelf />
      <HowItWorks />
      <ContactBand />
      {JOURNEY && <Traveller />}
    </>
  )
}
