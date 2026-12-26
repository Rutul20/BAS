// The phone number and email on every "Call" and "Email" button.
// PLACEHOLDER values: replace both, then delete the word PLACEHOLDER from this file.
// The live deploy refuses to build while that word is here (see vite.config.js).
export const PHONE = '+00 00000 00000'
export const EMAIL = 'hello@example.com'

export const phoneHref: string = `tel:${PHONE.replace(/[^+\d]/g, '')}`

const body = [
  'Hi BAS,',
  '',
  'I would like a quote for:',
  'Card name and set:',
  'Anything you have noticed (scratches, soft corners):',
  'Do you want it graded, sold, or both?',
  '',
  'I have attached photos of the front and back.'
].join('\r\n')

export const emailHref: string = `mailto:${EMAIL}?subject=${encodeURIComponent('Quote for my card')}&body=${encodeURIComponent(body)}`
