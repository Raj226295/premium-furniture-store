import { useState } from 'react'
import { ArrowRight, Check, Mail, MapPin, Phone } from 'lucide-react'
import { FormField } from '../components/common/FormField'
import { api } from '../lib/api'

const showroomAddress = '85 P, Barauni - Purnea Hwy, Maranga, Purnia, Bihar 854303'
const mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(showroomAddress)}&z=14&output=embed`

export function HelpPage() {
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function submitSupportMessage(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    setSending(true)
    setError('')
    const form = new FormData(formElement)
    const name = [form.get('firstName'), form.get('lastName')].map((part) => String(part || '').trim()).filter(Boolean).join(' ')
    try {
      await api('/messages', { method: 'POST', body: { name, email: String(form.get('email') || '').trim(), subject: 'Support page enquiry', message: String(form.get('message') || '').trim() } })
      setSent(true)
      formElement.reset()
    } catch (requestError) {
      setError(requestError.message || 'Could not send your message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return <div className="support-page">
    <section className="support-contact-intro">
      <div className="support-section-heading">
        <span>LET'S CONNECT</span>
        <h1>GET IN TOUCH</h1>
        <i aria-hidden="true" />
      </div>
      <div className="support-contact-cards gsap-stagger">
        <a className="support-contact-card" href="tel:9934622433">
          <span className="support-contact-icon"><Phone size={28} /></span>
          <h2>PHONE NUMBER</h2>
          <p>9934622433</p>
          <small>Mon - Sat: 9AM to 6PM</small>
        </a>
        <a className="support-contact-card" href="mailto:vardhansingh38@gmail.com">
          <span className="support-contact-icon"><Mail size={28} /></span>
          <h2>EMAIL</h2>
          <p>vardhansingh38@gmail.com</p>
          <small>We reply within 24hrs</small>
        </a>
        <a className="support-contact-card" href={`https://maps.google.com/?q=${encodeURIComponent(showroomAddress)}`} target="_blank" rel="noreferrer">
          <span className="support-contact-icon"><MapPin size={28} /></span>
          <h2>ADDRESS</h2>
          <p>85 P, Barauni - Purnea Hwy</p>
          <small>Maranga, Purnia, Bihar 854303</small>
        </a>
      </div>
    </section>

    <section className="support-message-section">
      <div className="support-section-heading">
        <span>MESSAGE US</span>
        <h2>GET IN TOUCH</h2>
        <i aria-hidden="true" />
      </div>
      {sent ? <div className="support-form-success"><span><Check size={24} /></span><h3>Thanks for reaching out.</h3><p>Your message was sent and saved for our support team.</p><button className="support-send-button" onClick={() => { setSent(false); setError('') }}>Send another message <ArrowRight size={16} /></button></div> : <form className="support-form" onSubmit={submitSupportMessage}>
        <div className="support-form-name-row"><FormField label="First Name" name="firstName" autoComplete="given-name" placeholder="First Name" required /><FormField label="Last Name" name="lastName" autoComplete="family-name" placeholder="Last Name" required /></div>
        <FormField label="Email" name="email" autoComplete="email" placeholder="Your Email" type="email" required />
        <FormField label="Message" name="message" placeholder="Write your message here..." as="textarea" required />
        {error && <p className="support-form-error" role="alert">{error}</p>}
        <button className="support-send-button" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send Message'} {!sending && <ArrowRight size={16} />}</button>
      </form>}
    </section>

    <section className="support-map-section" aria-label="Find our location">
      <iframe title="Map showing the Purnia showroom location" src={mapUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
    </section>
  </div>
}
