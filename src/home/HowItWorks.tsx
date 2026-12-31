import ContactButtons from '../components/ContactButtons'
// import Pricing from './Pricing' // the price board, hidden for now

const steps: { title: string; text: string }[] = [
  { title: 'Call or email', text: 'Tell us which card you have. Photos of the front and back help.' },
  { title: 'Get your quote', text: 'We quote you by phone or email. Nothing happens until you agree.' },
  { title: 'Send us the card', text: "We'll tell you how to pack it and where to post it." },
  { title: 'Get it back graded', text: 'We grade it, seal it in a slab and send it home.' }
]

export default function HowItWorks(): JSX.Element {
  return (
    <>
      <section id="how-it-works" className="tone-white band">
        <div className="wrap">
          <h2 className="big">Getting a card graded</h2>
          <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t-[6px] border-[var(--red)] pt-4">
                <span aria-hidden="true" className="num text-[56px] leading-none block">
                  {i + 1}
                </span>
                <h3 className="big mt-3">{s.title}</h3>
                <p className="t-body mt-2">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Hidden for now. To bring it back, also restore its links in Navbar.tsx and Footer.tsx. */}
      {/* <Pricing /> */}

      <section id="sell" className="tone-tint band">
        <div className="wrap grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-6">
          <div className="tone-ink p-7 sm:p-12">
            <h2 className="big">Rather sell it?</h2>
            <p className="lead mt-5">We'll make you an offer, or look for a buyer for you. You can sell a card we've graded, or ask us about one we haven't seen yet.</p>
            <ContactButtons className="mt-8" />
          </div>
          <div className="tone-white p-7 sm:p-10 flex flex-col justify-end">
            <p className="font-semibold">Coming later</p>
            <h3 className="big mt-2">List your card yourself</h3>
            <p className="t-body mt-3">Post your card here with photos and details, and let buyers come to you directly. We'll announce it when it's ready.</p>
          </div>
        </div>
      </section>
    </>
  )
}
