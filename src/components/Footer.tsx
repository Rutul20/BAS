import { Link } from 'react-router-dom'
import { Mail, ArrowUpRight } from 'lucide-react'
import BrandLogo from './BrandLogo'

interface FooterProps {
  // "glass" (the default) is the black footer; "light" is the old white one.
  tone?: 'light' | 'glass'
}

export default function Footer({ tone = 'glass' }: FooterProps): JSX.Element {
  const dark: boolean = tone === 'glass'
  const currentYear: number = new Date().getFullYear()

  return (
    <footer
      data-bg={dark ? '#000000' : undefined}
      data-tone={dark ? 'dark' : undefined}
      className={`py-16 relative ${
        dark
          ? 'text-white'
          : 'border-t-2 border-black bg-white text-[#14213D]'
      }`}
    >

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b-2 ${dark ? '!border-b border-white/20' : 'border-black'}`}>
          {/* Brand Info */}
          <div className="space-y-3">
            <Link
              to="/"
              aria-label="BAS Grading Authority Home"
              className={dark ? 'inline-block bg-white rounded-2xl px-4 py-3' : undefined}
            >
              <BrandLogo />
            </Link>
            <p className={`text-xs sm:text-sm max-w-md font-medium ${dark ? 'text-white/80' : 'text-black/60'}`}>
              Independent collectible card authentication, rigorous 10-point condition evaluation, and museum-grade archival protection.
            </p>
          </div>

          {/* Direct Navigation Links */}
          <div className={`flex flex-wrap items-center gap-6 text-xs sm:text-sm font-black uppercase tracking-wider ${dark ? 'text-white' : 'text-[#14213D]'}`}>
            <Link to="/" className="hover:text-[#FCA311] transition-colors">
              Home
            </Link>
            <Link to="/grading-scale" className="hover:text-[#FCA311] transition-colors">
              Grading Scale
            </Link>
            <Link to="/submit" className="hover:text-[#FCA311] transition-colors">
              Submit Your Card
            </Link>
            <a
              href="mailto:submissions@basgrading.com"
              className={`inline-flex items-center gap-1.5 hover:text-[#FCA311] transition-colors lowercase ${dark ? 'text-white' : 'text-[#14213D]'}`}
            >
              <Mail className="w-4 h-4 text-[#FCA311]" />
              <span>submissions@basgrading.com</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#FCA311]" />
            </a>
          </div>
        </div>

        {/* Bottom copyright & disclaimer */}
        <div className={`pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs ${dark ? 'text-white/80' : 'text-black/60'}`}>
          <p className="font-bold">© {currentYear} BAS Grading Authority. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Independent authentication authority. Not affiliated with CGC, PSA, or third-party card manufacturers.
          </p>
        </div>
      </div>
    </footer>
  )
}
