import { ChevronRight, PhoneCall } from 'lucide-react'
import './FloatingSupport.css'

const phone = '9934622433'
const whatsapp = '919934622433'

function WhatsAppMark() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
    <path d="M20.2 11.8a8.2 8.2 0 0 1-12.1 7.2L4 20l1.1-4A8.2 8.2 0 1 1 20.2 11.8Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
    <path d="M9 8.3c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.8 1.8c.1.3.1.5-.1.7l-.6.7c-.2.2-.2.4 0 .7.5.8 1.2 1.5 2 2 .3.2.5.2.7 0l.8-.9c.2-.2.4-.3.7-.2l1.8.9c.3.1.4.3.4.5 0 .4-.2 1.1-.6 1.5-.5.5-1.2.8-2 .7-1.1-.1-2.5-.8-3.9-2-1.7-1.5-2.7-3.3-2.8-4.4-.1-.7.2-1.4.6-1.9.2-.2.4-.3.5-.4Z" fill="currentColor"/>
  </svg>
}

export function FloatingSupport() {
  return <aside className="floating-support" aria-label="Contact support">
    <a className="floating-support-link is-call" href={`tel:${phone}`} aria-label="Call Sajawat Niketan support">
      <PhoneCall size={19} aria-hidden="true"/><span>Call Support</span><i><ChevronRight size={18}/></i>
    </a>
    <a className="floating-support-link is-whatsapp" href={`https://wa.me/${whatsapp}?text=Hello%20Sajawat%20Niketan%2C%20I%20need%20support.`} target="_blank" rel="noreferrer" aria-label="Chat with Sajawat Niketan support on WhatsApp">
      <WhatsAppMark/><span>WhatsApp</span><i><ChevronRight size={18}/></i>
    </a>
  </aside>
}
