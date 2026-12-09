import { useState, useEffect } from 'react'
import { ArrowUp } from 'lucide-react'

interface BackToTopProps {
  // "glass" matches the home page; the default is the square yellow button used elsewhere.
  tone?: 'default' | 'glass'
}

export default function BackToTop({ tone = 'glass' }: BackToTopProps): JSX.Element | null {
  const [visible, setVisible] = useState<boolean>(false)

  useEffect((): (() => void) => {
    const handleScroll = (): void => {
      if (window.scrollY > 400) {
        setVisible(true)
      } else {
        setVisible(false)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return (): void => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = (): void => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll back to top"
      className={`fixed bottom-6 right-6 z-40 w-11 h-11 flex items-center justify-center cursor-pointer group ${
        tone === 'glass'
          ? 'rounded-full bg-white text-[#14213D] border border-[#003566]/20 shadow-[0_12px_24px_-14px_rgba(0,0,0,0.6)]'
          : 'bg-[#FCA311] border-2 border-black text-[#14213D] shadow-sm'
      }`}
    >
      <ArrowUp className="w-5 h-5 stroke-[2.5] transition-transform duration-150 group-hover:-translate-y-0.5" />
    </button>
  )
}
