import { Link } from 'react-router-dom'
import { ArrowRight, Check, Clock3, Mail, MapPin, PackageCheck, Phone, RotateCcw, ShieldCheck, Truck } from 'lucide-react'
import { PolicyNavigation } from '../components/policies/PolicyNavigation'

const sections = [
  {
    title: 'When you can request help',
    intro: 'Contact us if your furniture arrives damaged, has a manufacturing defect, is the wrong item, differs materially from its listed description, or is missing supplied parts. We will review the details and discuss an appropriate resolution.',
    bullets: ['Visible transit damage or missing items: please contact us within 48 hours of delivery.', 'Other defects or incorrect items: please contact us within 7 calendar days of delivery.'],
    note: 'These suggested reporting windows help us investigate promptly. They do not limit rights or remedies available under applicable law.',
  },
  {
    title: 'Preparing a request',
    intro: 'Please have your order ID and proof of purchase ready. Photos or a short video can help us understand the issue; we may also arrange a reasonable inspection or collection.',
    bullets: ['Keep the product available for inspection and retain its accessories and packaging where reasonably possible.', 'Please do not alter or repair the item before contacting us.', 'Missing original packaging alone will not remove any remedy available by law for a defective, damaged, or incorrectly supplied item.'],
  },
  {
    title: 'Return and exchange conditions',
    intro: 'Approved requests may be resolved with repair, replacement, exchange, or refund, depending on the issue and applicable requirements. Exchanges depend on stock availability. If the same item is unavailable, we will discuss an appropriate alternative or refund. Any price difference will be shared before you decide.',
    bullets: ['Custom-made, personalized, or made-to-measure furniture may not qualify for a change-of-mind return.', 'Damage caused by misuse, negligence, unauthorized alteration, or improper installation may not qualify for a voluntary return.', 'These conditions do not exclude remedies available under applicable law for defective, deficient, misdescribed, or incorrectly supplied products.'],
  },
  {
    title: 'Refunds and return shipping',
    intro: 'Where a refund is the agreed resolution, it will generally be sent to the original payment method where possible. After approval, we aim to initiate it within 5–7 business days; your bank or payment provider may need additional time to show the credit.',
    bullets: ['Delivery charges are handled as required by applicable law and the circumstances of the request.', 'For a damaged, defective, or incorrectly supplied item, reasonable return logistics will be arranged or covered as applicable.', 'Any return pickup charge for an eligible change-of-mind request will be explained before approval and will not be applied where prohibited by law.'],
  },
  {
    title: 'Order cancellations',
    intro: 'You may contact us to request cancellation before dispatch. Once an order has shipped, the return process may apply instead. Any cancellation charge, if applicable, will be communicated transparently and handled in accordance with applicable law.',
  },
  {
    title: 'Damage noticed at delivery',
    intro: 'If you see visible damage, take photos of the packaging and item, keep the delivery documents, and contact us within the reporting window above. An unboxing video is not a mandatory condition for considering a valid request.',
  },
  {
    title: 'Warranty and inspection',
    intro: 'Warranty coverage varies by product. Check the product page or the documents supplied with your furniture for the applicable duration and terms. Normal wear, accidental damage after delivery, misuse, and unauthorized modifications may be outside warranty coverage. We review each request using the available information and applicable consumer rights.',
  },
]

export function ReturnsPolicyPage() {
  return <main className="policy-page returns-policy-page">
    <header className="policy-hero">
      <span className="policy-hero-icon"><RotateCcw size={23} /></span>
      <p className="policy-eyebrow">SAJAWAT NIKETAN · CUSTOMER CARE</p>
      <h1>Returns &amp; Exchanges</h1>
      <p className="policy-lede">Clear guidance for damaged, incorrect, or faulty furniture, with support at every step.</p>
      <div className="policy-facts"><span><Clock3 size={16}/> Report damage within 48 hours</span><span><PackageCheck size={16}/> Keep your order ID handy</span><span><ShieldCheck size={16}/> Your legal rights remain protected</span></div>
    </header>

    <PolicyNavigation />
    <div className="policy-content">
      <aside className="policy-demo-note"><strong>About this storefront</strong><span>This website is currently a frontend demo. Checkout does not create a live order or process a real payment, return, or refund. The policy below describes the intended Sajawat Niketan support process.</span></aside>
      <div className="policy-section-list">
        {sections.map(({ title, intro, bullets, note }, index) => <section className="policy-section" key={title}>
          <span className="policy-section-index">{String(index + 1).padStart(2, '0')}</span>
          <div><h2>{title}</h2><p>{intro}</p>{bullets && <ul>{bullets.map((bullet) => <li key={bullet}><Check size={15}/><span>{bullet}</span></li>)}</ul>}{note && <p className="policy-inline-note">{note}</p>}</div>
        </section>)}
      </div>

      <section className="policy-contact">
        <div className="policy-contact-copy"><span className="policy-contact-icon"><Truck size={21}/></span><div><h2>Need help with an order?</h2><p>Share the order ID, product name, and a short description of the issue. Our support team can guide you through the next step.</p></div></div>
        <div className="policy-contact-links"><a href="tel:9934622433"><Phone size={17}/><span>99346 22433</span><ArrowRight size={15}/></a><a href="mailto:vardhansingh38@gmail.com"><Mail size={17}/><span>vardhansingh38@gmail.com</span><ArrowRight size={15}/></a><span><MapPin size={17}/> Purnia, Bihar</span></div>
        <Link className="policy-help-link" to="/help">Visit Help &amp; Support <ArrowRight size={16}/></Link>
      </section>
      <p className="policy-rights-note">This policy is subject to applicable consumer protection laws. If any part conflicts with a right that cannot be limited by law, that right will continue to apply.</p>
    </div>
  </main>
}
