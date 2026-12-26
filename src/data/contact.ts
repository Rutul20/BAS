// The phone number and email on every "Call" and "Email" button.
// The phone number is still a PLACEHOLDER: replace it with the real one.
export const PHONE = '+00 00000 00000'
export const EMAIL = 'support@basgrading.com'

export const phoneHref: string = `tel:${PHONE.replace(/[^+\d]/g, '')}`

// Opens a blank email to us: no subject or message is filled in
export const emailHref: string = `mailto:${EMAIL}`
