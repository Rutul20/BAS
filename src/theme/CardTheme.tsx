// The picked card, shared by every page. Its four colors become CSS variables on the root element.
import { createContext, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { cards, type ShowcaseCard } from '../data/cards'

interface CardThemeValue {
  card: ShowcaseCard
  pick: (id: string) => void
}

const CardTheme = createContext<CardThemeValue>({ card: cards[0], pick: (): void => undefined })

export const useCardTheme = (): CardThemeValue => useContext(CardTheme)

// A different card greets each visit, and never the same one twice in a row
let chosen: string | null = null // React may ask twice; the answer must not change
function firstCard(): string {
  if (chosen) return chosen
  let last: string | null = null
  try {
    last = window.localStorage.getItem('bas-card')
  } catch {
    // Storage can be blocked. The pick is then simply random.
  }
  const choices: ShowcaseCard[] = cards.filter((c) => c.id !== last)
  const id: string = choices[Math.floor(Math.random() * choices.length)].id
  chosen = id
  try {
    window.localStorage.setItem('bas-card', id)
  } catch {
    // See above
  }
  return id
}

export function CardThemeProvider({ children }: { children: ReactNode }): JSX.Element {
  const [id, setId] = useState<string>(firstCard)
  const card: ShowcaseCard = cards.find((c) => c.id === id) ?? cards[0]

  useLayoutEffect((): void => {
    const root: CSSStyleDeclaration = document.documentElement.style
    root.setProperty('--c1', card.theme.main)
    root.setProperty('--c2', card.theme.second)
    root.setProperty('--c3', card.theme.ink)
    root.setProperty('--c4', card.theme.onSecond)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', card.theme.main)
    // Colors fade between cards, but the first card's colors appear at once
    requestAnimationFrame((): void => document.documentElement.classList.add('ready'))
  }, [card])

  const value = useMemo((): CardThemeValue => ({ card, pick: setId }), [card])
  return <CardTheme.Provider value={value}>{children}</CardTheme.Provider>
}
