import { BadgeCheck, CreditCard, MapPin, PackageCheck, Sparkles } from 'lucide-react'
import './AnnouncementTicker.css'

const messages = [
  { text: 'Free delivery in Purnia & nearby areas', Icon: MapPin },
  { text: 'Easy EMI available', Icon: CreditCard },
  { text: 'Custom fabric & finish options', Icon: Sparkles },
  { text: 'Premium furniture, thoughtfully made', Icon: BadgeCheck },
  { text: 'Track your order anytime', Icon: PackageCheck },
]

function MessageGroup() {
  return <div className="announcement-group">
    {messages.map(({ text, Icon }) => <span className="announcement-item" key={text}>
      <Icon size={14} strokeWidth={1.8} />{text}
    </span>)}
  </div>
}

export function AnnouncementTicker() {
  return <div className="announcement">
    <p className="announcement-sr-only">{messages.map(({ text }) => text).join('. ')}</p>
    <div className="announcement-marquee" aria-hidden="true">
      <div className="announcement-track"><MessageGroup /><MessageGroup /></div>
    </div>
  </div>
}
