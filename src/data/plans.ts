// The grading plans on the price board. Change a price, time or limit here and it changes everywhere.
// Amounts are in rupees, per card, with GST and return shipping included. They started as PSA's US prices at about 93.75 rupees to the dollar
// (30 December 2026), rounded. The insured amounts are rounded down.
export interface Plan {
  name: string
  price: number
  days: string // estimated, in business days
  insured: number // the most a card on this plan is insured for
  extras: string[] // shown as one line, so only the first starts with a capital
}

export const plans: Plan[] = [
  { name: 'Standard', price: 5600, days: '60 to 70', insured: 90000, extras: ['Front and back photos'] },
  { name: 'Priority', price: 7500, days: '40 to 50', insured: 140000, extras: ['Front and back photos', 'fitted sleeve'] },
  { name: 'Express', price: 18700, days: '20 to 30', insured: 230000, extras: ['Front and back photos', 'fitted sleeve', 'grader notes'] },
  { name: 'Premier', price: 56200, days: '7 to 10', insured: 930000, extras: ['High-resolution photos', 'fitted sleeve', 'grader notes'] }
]

// Indian grouping: 140000 becomes ₹1,40,000
export const rupees = (amount: number): string => `₹${amount.toLocaleString('en-IN')}`

export const highestInsured: number = Math.max(...plans.map((p) => p.insured))
