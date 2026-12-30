import { Mail, Phone } from 'lucide-react'
import { emailHref, phoneHref } from '../data/contact'

export default function ContactButtons({ className = '', call = 'Call to book' }: { className?: string; call?: string }): JSX.Element {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <a href={phoneHref} className="g-btn g-btn-primary">
        <Phone aria-hidden="true" className="w-[18px] h-[18px]" />
        {call}
      </a>
      <a href={emailHref} className="g-btn g-btn-ghost">
        <Mail aria-hidden="true" className="w-[18px] h-[18px]" />
        Email us
      </a>
    </div>
  )
}
