import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import BackToTop from './components/BackToTop'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import GradingScalePage from './pages/GradingScalePage'
import HomePage from './pages/HomePage'
import { PickedCardProvider } from './theme/PickedCard'

// A link to "/#sell" scrolls there, also from another page. Any other link starts at the top.
function ScrollOnNavigate(): null {
  const { pathname, hash, key } = useLocation()
  useEffect((): void => {
    const target: HTMLElement | null = hash ? document.getElementById(hash.slice(1)) : null
    if (target) target.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash, key])
  return null
}

export default function App(): JSX.Element {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <PickedCardProvider>
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/grading-scale" element={<GradingScalePage />} />
            {/* Old addresses, such as /submit, go home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
        <BackToTop />
        <ScrollOnNavigate />
      </PickedCardProvider>
    </BrowserRouter>
  )
}
