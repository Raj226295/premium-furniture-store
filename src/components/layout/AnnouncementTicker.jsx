import { useEffect, useState } from 'react'
import { BadgeCheck, CreditCard, MapPin, PackageCheck, Sparkles, Truck, ShieldCheck, Clock3 } from 'lucide-react'
import { announcementDefaults, readSiteContent } from '../../data/siteContent'
import './AnnouncementTicker.css'

const icons = { MapPin, CreditCard, Sparkles, BadgeCheck, PackageCheck, Truck, ShieldCheck, Clock3 }

function MessageGroup({ items }) {
  return <div className="announcement-group">
    {items.map(({ text, Icon, iconImage }) => <span className="announcement-item" key={text}>
      {iconImage ? <img className="announcement-custom-icon" src={iconImage} alt=""/> : <Icon size={14} strokeWidth={1.8} />}{text}
    </span>)}
  </div>
}

export function AnnouncementTicker() {
  const [content, setContent] = useState(readSiteContent)
  useEffect(() => {
    const refresh = () => setContent(readSiteContent())
    window.addEventListener('storage', refresh)
    window.addEventListener('sajawat-site-content-updated', refresh)
    return () => { window.removeEventListener('storage', refresh); window.removeEventListener('sajawat-site-content-updated', refresh) }
  }, [])
  const configured = Array.isArray(content.announcementItems) ? content.announcementItems : [
    ...(content.announcement ? [{ text: content.announcement, icon: 'BadgeCheck', visible: true }] : []),
    ...announcementDefaults,
  ]
  const ribbonMessages = configured.filter((item) => item.visible !== false && item.text?.trim()).map((item) => ({ text: item.text.trim(), Icon: icons[item.icon] || BadgeCheck, iconImage: item.iconImage || '' }))
  if (!ribbonMessages.length) return null
  return <div className="announcement">
    <p className="announcement-sr-only">{ribbonMessages.map(({ text }) => text).join('. ')}</p>
    <div className="announcement-marquee" aria-hidden="true">
      <div className="announcement-track"><MessageGroup items={ribbonMessages} /><MessageGroup items={ribbonMessages} /></div>
    </div>
  </div>
}
