import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Plus } from 'lucide-react'
import { PageIntro } from '../components/common/PageIntro'

const faqs = [
  ['Are the products available to buy?', 'No. Hearth & Form is a fictional storefront for a frontend demo. Product information and prices are illustrative.'],
  ['How does delivery work?', 'The delivery information shown is demo copy only. No products are shipped and no fulfillment service is connected.'],
  ['Can I change or cancel an order?', 'Checkout is a frontend flow only. It does not create an order, charge a payment method, or connect to a store.'],
  ['How do I return an item?', 'The return details are illustrative. This demo does not accept real returns.'],
  ['Will my cart or wishlist be saved?', 'Yes, your demo cart and wishlist are stored in this browser using localStorage.'],
  ['How can I contact the team?', 'Use the contact form to see the demo confirmation state. It does not send a message to a real team.'],
]
export function HelpPage() { const [open, setOpen] = useState(0); return <><PageIntro eyebrow="A FEW USEFUL ANSWERS" title={<>Good to<br /><em>know.</em></>} copy="A little help for finding your way around this demo shop." /><section className="faq-section"><div className="faq-aside"><span className="small-label">QUESTIONS, ANSWERED</span><h2>Still wondering<br /><em>about something?</em></h2><p>Take a look through the notes here, or leave us a demo message.</p><Link className="text-link" to="/contact">Get in touch <ArrowRight size={14} /></Link></div><div className="faq-list">{faqs.map(([q, a], i) => <div className={`faq-item ${open === i ? 'is-open' : ''}`} key={q}><button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}><span>{q}</span><Plus size={17} /></button>{open === i && <p>{a}</p>}</div>)}</div></section></> }
