import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import BrandLogo from './BrandLogo'

interface NavigationItem {
  name: string
  href: string
}

const navigationItems: NavigationItem[] = [
  { name: 'Home', href: '/' },
  { name: 'How It Works', href: '/#how-it-works' },
  { name: 'Grading Scale', href: '/grading-scale' }
]

interface NavbarProps {
  // "glass" is the frosted bar used on the home page; the default is the solid white bar.
  tone?: 'default' | 'glass'
}

export default function Navbar({ tone = 'glass' }: NavbarProps): JSX.Element {
  const glass: boolean = tone === 'glass'
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false)
  const [scrolled, setScrolled] = useState<boolean>(false)
  const location = useLocation()

  useEffect((): (() => void) => {
    const handleScroll = (): void => {
      setScrolled(window.scrollY > 15)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return (): void => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu whenever location changes
  useEffect((): void => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  const handleNavClick = (href: string): void => {
    if (href.startsWith('/#')) {
      const targetId: string = href.replace('/#', '')
      if (location.pathname === '/') {
        const element: HTMLElement | null = document.getElementById(targetId)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' })
        }
      }
    }
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        glass
          ? `bg-white border-b border-[#003566]/20 ${
              scrolled ? 'py-3 shadow-[0_14px_30px_-20px_rgba(0,0,0,0.6)]' : 'py-4 sm:py-5'
            }`
          : `bg-white ${
              scrolled ? 'border-b-2 border-black py-3 shadow-sm' : 'border-b border-[#003566]/20 py-4 sm:py-5'
            }`
      }`}
    >

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" aria-label="BAS Grading Authority Home">
            <BrandLogo />
          </Link>

          {/* Desktop Navigation Links & Single Action Button - Clean, Zero Duplication */}
          <div className="hidden md:flex items-center space-x-8">
            <nav className="flex items-center space-x-7">
              {navigationItems.map((item: NavigationItem) => {
                const isAnchor: boolean = item.href.startsWith('/#')
                const isActive: boolean = !isAnchor && location.pathname === item.href
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={(): void => handleNavClick(item.href)}
                    className={`py-1 text-sm font-bold transition-colors relative ${
                      isActive
                        ? 'text-[#14213D]'
                        : 'text-black/60 hover:text-[#14213D]'
                    }`}
                  >
                    {item.name}
                    {/* Active page underline indicator */}
                    {isActive && (
                      <span className="absolute -bottom-2 left-0 right-0 h-[3px] bg-black" />
                    )}
                  </Link>
                )
              })}
            </nav>

            {/* Single Primary Action Button - No Duplication */}
            <div className="flex items-center">
              <Link
                to="/submit"
                className={
                  glass
                    ? 'g-btn g-btn-primary !py-2.5 !px-6'
                    : `px-6 py-2.5 border-2 border-black text-xs font-black uppercase tracking-wider transition-all text-center shadow-sm ${
                        location.pathname === '/submit'
                          ? 'bg-black text-white'
                          : 'bg-[#FCA311] text-[#14213D] hover:bg-[#FCA311]'
                      }`
                }
              >
                Submit Card
              </Link>
            </div>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={(): void => setMobileMenuOpen(!mobileMenuOpen)}
            className={
              glass
                ? 'md:hidden p-2.5 rounded-full g-btn-ghost text-[#14213D]'
                : 'md:hidden p-2 text-[#14213D] border-2 border-black hover:bg-black hover:text-white transition-colors'
            }
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className={`md:hidden px-4 pt-4 pb-6 space-y-3 ${
            glass
              ? 'mt-3 bg-white border-t border-[#003566]/20'
              : 'bg-white border-b-2 border-black shadow-lg'
          }`}
        >
          {navigationItems.map((item: NavigationItem) => {
            const isAnchor: boolean = item.href.startsWith('/#')
            const isActive: boolean = !isAnchor && location.pathname === item.href
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={(): void => handleNavClick(item.href)}
                className={`block px-3 py-2 text-sm font-bold transition-colors ${
                  isActive
                    ? 'text-[#14213D] border-l-4 border-black pl-3'
                    : 'text-black/60 hover:text-[#14213D]'
                }`}
              >
                {item.name}
              </Link>
            )
          })}

          <div className="pt-3 border-t border-[#003566]/20">
            <Link
              to="/submit"
              className={
                glass
                  ? 'g-btn g-btn-primary w-full !py-3'
                  : `block w-full text-center py-2.5 border-2 border-black text-xs font-black uppercase tracking-wider transition-colors ${
                      location.pathname === '/submit'
                        ? 'bg-black text-white'
                        : 'bg-[#FCA311] text-[#14213D] hover:bg-[#FCA311]'
                    }`
              }
            >
              Submit Card
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
