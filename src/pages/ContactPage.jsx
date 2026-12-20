import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Mail, MapPin, Phone, Clock } from 'lucide-react'
import { FormField } from '../components/common/FormField'
import './ContactPage.css'

const email = 'vardhansingh38@gmail.com'

export function ContactPage() {
  const [draft, setDraft] = useState('')

  function prepareMessage(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const subject = String(form.get('topic') || 'Website enquiry')
    const body = `Name: ${form.get('name')}\nEmail: ${form.get('email')}\n\n${form.get('message')}`
    try {
      const inbox = JSON.parse(localStorage.getItem('sajawat-admin-messages') || '[]')
      localStorage.setItem('sajawat-admin-messages', JSON.stringify([{ id: Date.now(), name: String(form.get('name')), email: String(form.get('email')), subject, message: String(form.get('message')), createdAt: Date.now(), folder: 'inbox', isRead: false, starred: false }, ...inbox]))
    } catch { /* Keep the email draft available when browser storage is unavailable. */ }
    const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setDraft(url)
    window.location.href = url
  }

  return <section className="contact-section contact-page">
    <div className="contact-aside">
      <h1>Contact Us</h1>
      <p>Get in touch with Sajawat Niketan for furniture enquiries, orders and support.</p>
      <div className="contact-info-list">
        <a href="tel:9934622433"><Phone /><span><strong>Phone</strong>9934622433</span></a>
        <a href={`mailto:${email}`}><Mail /><span><strong>Email</strong>{email}</span></a>
        <div><MapPin /><span><strong>Visit us</strong>85 P, Barauni - Purnea Hwy, Maranga, Purnia, Bihar 854303</span></div>
        <div><Clock /><span><strong>Opening hours</strong>Mon – Sat, 9 AM – 6 PM</span></div>
      </div>
      <Link className="contact-track-link" to="/track-order">Track an order <ArrowRight size={16} /></Link>
    </div>
    <div className="contact-form-card">
      <h2>Send us a message</h2>
      {draft ? <div className="contact-draft-status" role="status">
        <p>Your email draft is ready. Send it from your email app to complete your enquiry.</p>
        <a className="button button-dark" href={draft}>Open email draft <ArrowRight size={15} /></a>
        <button className="contact-track-link" type="button" onClick={() => setDraft('')}>Write another message</button>
      </div> : <form onSubmit={prepareMessage}>
        <div className="form-row">
          <FormField label="Your name" name="name" placeholder="Full name" autoComplete="name" required />
          <FormField label="Email address" name="email" placeholder="you@example.com" type="email" autoComplete="email" required />
        </div>
        <FormField label="What can we help with?" name="topic" as="select" options={['Product enquiry', 'Order enquiry', 'Delivery or returns', 'Other']} required />
        <FormField label="Your message" name="message" placeholder="Tell us how we can help" as="textarea" required />
        <button className="button button-dark" type="submit">Prepare email <ArrowRight size={15} /></button>
      </form>}
    </div>
  </section>
}
