import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, Phone, X } from 'lucide-react'
import { phoneHref } from '../data/contact'

const links: { name: string; to: string }[] = [
  { name: 'Get a card graded', to: '/#how-it-works' },
  // { name: 'Pricing', to: '/#pricing' }, // hidden with the price board (home/HowItWorks.tsx)
  { name: 'Sell a card', to: '/#sell' },
  { name: 'Grading scale', to: '/grading-scale' }
]

export default function Navbar(): JSX.Element {
  const [open, setOpen] = useState<boolean>(false)
  const { pathname, key } = useLocation()

  useEffect((): void => setOpen(false), [key])

  return (
    <header
      className="tone-paper relative md:sticky top-0 z-50"
      onKeyDown={(e): void => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <div className="wrap flex items-center gap-7 md:gap-5 lg:gap-7 py-3">
        <Link to="/" aria-label="BAS Grading, home" className="num text-[clamp(21px,6.2vw,30px)] leading-none mr-auto py-2 whitespace-nowrap">
          BAS Grading
        </Link>
        <nav aria-label="Main" className="hidden md:flex gap-4 lg:gap-7 text-[15px] lg:text-base whitespace-nowrap">
          {links.map((l) => (
            <Link
              key={l.name}
              to={l.to}
              aria-current={pathname === l.to ? 'page' : undefined}
              className="py-3 font-semibold underline-offset-[6px] decoration-2 hover:underline aria-[current]:underline"
            >
              {l.name}
            </Link>
          ))}
        </nav>
        <a href={phoneHref} className="g-btn g-btn-primary !min-h-[46px] !px-5 whitespace-nowrap">
          <Phone aria-hidden="true" className="w-4 h-4" />
          Call us
        </a>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={(): void => setOpen(!open)}
          className="md:hidden w-11 h-11 -ml-3 -mr-2 flex items-center justify-center"
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className="md:hidden wrap pb-5 flex flex-col absolute inset-x-0 top-full tone-paper shadow-[0_24px_24px_-16px_rgba(0,0,0,0.35)]">
          {links.map((l) => (
            <Link key={l.name} to={l.to} onClick={(): void => setOpen(false)} className="py-3 text-lg font-semibold border-t border-current">
              {l.name}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
