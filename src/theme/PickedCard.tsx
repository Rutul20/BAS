// The picked card, shared by every page. It decides which slab the site shows.
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { cards, type ShowcaseCard } from '../data/cards'

interface PickedCardValue {
  card: ShowcaseCard
  pick: (id: string) => void
}

const PickedCard = createContext<PickedCardValue>({ card: cards[0], pick: (): void => undefined })

export const usePickedCard = (): PickedCardValue => useContext(PickedCard)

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

export function PickedCardProvider({ children }: { children: ReactNode }): JSX.Element {
  const [id, setId] = useState<string>(firstCard)
  const card: ShowcaseCard = cards.find((c) => c.id === id) ?? cards[0]

  const value = useMemo((): PickedCardValue => ({ card, pick: setId }), [card])
  return <PickedCard.Provider value={value}>{children}</PickedCard.Provider>
}
