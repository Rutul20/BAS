import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

export default function BackToTop(): JSX.Element | null {
  const [visible, setVisible] = useState<boolean>(false)

  useEffect((): (() => void) => {
    const onScroll = (): void => setVisible(window.scrollY > 900)
    window.addEventListener('scroll', onScroll, { passive: true })
    return (): void => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null
  return (
    <button
      type="button"
      onClick={(): void => window.scrollTo({ top: 0 })}
      aria-label="Back to top"
      className="hidden md:flex fixed bottom-6 right-6 z-40 w-12 h-12 items-center justify-center bg-white text-[var(--ink)] border-2 border-[var(--ink)]"
    >
      <ArrowUp aria-hidden="true" className="w-5 h-5" />
    </button>
  )
}
