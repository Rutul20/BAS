// The phone number and email on every "Call" and "Email" button.
export const PHONE = '+91 98206 16261'
export const EMAIL = 'support@basgrading.com'

export const phoneHref: string = `tel:${PHONE.replace(/[^+\d]/g, '')}`

// Opens a blank email to us: no subject or message is filled in
export const emailHref: string = `mailto:${EMAIL}`
