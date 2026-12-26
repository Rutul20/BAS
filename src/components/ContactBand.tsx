import { EMAIL, PHONE, emailHref, phoneHref } from '../data/contact'

export default function ContactBand(): JSX.Element {
  return (
    <section id="contact" className="tone-second band">
      <div className="wrap">
        <h2 className="big">Tell us about your card</h2>
        <p className="lead t-body mt-4">
          Have its name and set ready, and a few photos if you're emailing. We'll quote you before you send anything.
        </p>
        <div className="mt-10 grid md:grid-cols-2 gap-8">
          <p>
            <span className="block font-semibold">Call</span>
            <a href={phoneHref} className="num text-[clamp(30px,4.2vw,58px)] leading-tight underline decoration-[3px] underline-offset-[8px] whitespace-nowrap">
              {PHONE}
            </a>
          </p>
          <p>
            <span className="block font-semibold">Email</span>
            <a href={emailHref} className="num text-[clamp(26px,3.6vw,50px)] leading-tight underline decoration-[3px] underline-offset-[8px] [overflow-wrap:anywhere]">
              {EMAIL}
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}
