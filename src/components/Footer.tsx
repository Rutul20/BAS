import { Link } from 'react-router-dom'
import { EMAIL, PHONE, emailHref, phoneHref } from '../data/contact'

const link = 'py-2 font-semibold hover:underline underline-offset-4'

export default function Footer(): JSX.Element {
  return (
    <footer className="tone-ink py-14">
      <div className="wrap">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          <Link to="/" aria-label="BAS Grading, home" className="num text-[44px] leading-none self-start">
            BAS Grading
          </Link>
          <nav aria-label="Footer" className="flex flex-col sm:flex-row flex-wrap sm:gap-x-7">
            <Link to="/#how-it-works" className={link}>Get a card graded</Link>
            {/* <Link to="/#pricing" className={link}>Pricing</Link> */}
            <Link to="/#sell" className={link}>Sell a card</Link>
            <Link to="/grading-scale" className={link}>Grading scale</Link>
            <a href={phoneHref} className={link}>{PHONE}</a>
            <a href={emailHref} className={link}>{EMAIL}</a>
          </nav>
        </div>
        <p className="t-body text-sm mt-10 max-w-[80ch]">
          © {new Date().getFullYear()} BAS Grading. BAS Grading is independent and is not affiliated with PSA, CGC or any card maker.
        </p>
      </div>
    </footer>
  )
}
