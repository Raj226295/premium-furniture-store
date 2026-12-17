import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import { FormField } from '../components/common/FormField'
import { PageIntro } from '../components/common/PageIntro'

export function ContactPage() {
  const [sent, setSent] = useState(false)
  return <><PageIntro eyebrow="WE'RE HERE TO HELP" title={<>Let's talk<br /><em>things through.</em></>} copy="Questions about an order or a piece? Send us a note in this demo contact form." /><section className="contact-section"><div className="contact-aside"><span className="small-label">A QUICK NOTE</span><h2>Good conversations<br /><em>start simply.</em></h2><p>This fictional storefront does not send messages to a real support team. Submitting this form shows a local demo confirmation.</p><div className="contact-detail"><span>DEMO RESPONSE TIME</span><strong>Whenever the frontend says so</strong></div><div className="contact-detail"><span>LOOKING FOR AN ORDER?</span><Link to="/track-order">Try the demo order tracker <ArrowRight size={14} /></Link></div></div>{sent ? <div className="form-success"><div><Check /></div><h2>Thanks for reaching out.</h2><p>Your demo message has been received in this page. No email was sent.</p><button className="text-link" onClick={() => setSent(false)}>Send another note <ArrowRight size={14} /></button></div> : <form className="form-panel" onSubmit={(e) => { e.preventDefault(); setSent(true) }}><div className="form-row"><FormField label="Your name" placeholder="Name" required /><FormField label="Email address" placeholder="you@example.com" type="email" required /></div><FormField label="What can we help with?" as="select" options={['A product question', 'An order question', 'Something else']} /><FormField label="Your message" placeholder="A little detail helps us understand…" as="textarea" required /><button className="button button-dark">Send demo message <ArrowRight size={15} /></button></form>}</section></>
}
