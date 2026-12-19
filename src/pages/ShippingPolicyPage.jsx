import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Check, Clock3, Mail, MapPin, PackageCheck, Phone, ShieldCheck, Truck } from 'lucide-react'
import { PolicyNavigation } from '../components/policies/PolicyNavigation'

const deliveryZones = [
  ['Purnia & nearby areas', '2–5 business days'],
  ['Across Bihar', '3–7 business days'],
  ['Major Indian cities', '5–10 business days'],
  ['Other serviceable locations', '7–15 business days'],
]

const sections = [
  {
    title: 'Order processing',
    icon: CalendarDays,
    copy: 'For a real order, standard items are generally prepared for dispatch within 1–3 business days after order and payment confirmation. Custom or made-to-order furniture can need more time. Orders placed on Sundays or public holidays are handled on the next business day. Processing time is separate from transit time.',
  },
  {
    title: 'Estimated delivery windows',
    icon: Truck,
    copy: 'Delivery depends on the destination, product availability, size, and transport arrangements. The estimates below are indicative, not guaranteed dates. Oversized, made-to-order, or specially handled furniture may take longer.',
    table: true,
  },
  {
    title: 'Shipping charges',
    icon: PackageCheck,
    copy: 'Any delivery, handling, or special transport charge should be shown before an order is confirmed. Charges may depend on delivery location, item size and weight, packaging, and handling needs. If free delivery applies, its conditions should be clear before checkout; no undisclosed delivery charge should be added after confirmation.',
  },
  {
    title: 'Tracking and delivery updates',
    icon: Clock3,
    copy: 'Where tracking is available, order details may show stages such as Order Placed, Payment Confirmed, Processing, Shipped, Out for Delivery, and Delivered. Tracking IDs or links may also be sent to the contact details provided with the order.',
  },
  {
    title: 'Address and large furniture delivery',
    icon: MapPin,
    copy: 'Please provide a complete address, city, state, PIN code, and active mobile number. Contact support promptly if an address needs correcting; changes may not be possible after dispatch. Large furniture may use specialist carriers. Placement beyond the building entrance, upper-floor delivery, and installation depend on access and the service agreed for that product. Any extra charge should be disclosed in advance.',
  },
  {
    title: 'Assembly and installation',
    icon: Check,
    copy: 'Check the product page for whether an item arrives assembled, needs basic assembly, or includes professional installation. Installation is included only when specifically listed or agreed at purchase. Any additional installation charge should be communicated before confirmation.',
  },
  {
    title: 'Delays and failed delivery',
    icon: Clock3,
    copy: 'Weather, public holidays, transport interruptions, high order volumes, remote locations, or carrier delays can affect estimated dates. If delivery is delayed, contact support for an update. If a delivery attempt fails because no one is available, access is restricted, contact details are incomplete, or the address is incorrect, the carrier may arrange another attempt. Any additional delivery or handling fee will be communicated transparently and handled as required by law.',
  },
  {
    title: 'Damage, missing items, or an order marked delivered',
    icon: ShieldCheck,
    copy: 'Please inspect your delivery. If an item is damaged, defective, incorrect, or missing, keep the packaging and delivery documents and contact us within 48 hours with your order ID and clear photos of the packaging and product. An unboxing video is not required to raise a genuine concern. If tracking says Delivered but you have not received the order, contact support promptly so it can be investigated. See our Returns & Exchanges policy for resolution steps.',
  },
  {
    title: 'Split shipments, cancellation, and exceptional events',
    icon: PackageCheck,
    copy: 'Orders with multiple items may arrive in separate shipments; an order is complete once all listed items have arrived. You may request cancellation before dispatch. After dispatch, our Returns & Exchanges policy applies. Events outside reasonable control may delay delivery; we will make reasonable efforts to share updates and resume delivery when practical. These terms do not remove rights provided by applicable law.',
  },
]

export function ShippingPolicyPage() {
  return <main className="policy-page shipping-policy-page">
    <header className="policy-hero">
      <span className="policy-hero-icon"><Truck size={24} /></span>
      <p className="policy-eyebrow">SAJAWAT NIKETAN · DELIVERY INFORMATION</p>
      <h1>Shipping &amp; Delivery</h1>
      <p className="policy-lede">What to expect from order preparation to delivery at your doorstep.</p>
      <div className="policy-facts"><span><Clock3 size={16}/> Clear estimated delivery windows</span><span><MapPin size={16}/> Delivery across serviceable areas</span><span><ShieldCheck size={16}/> Support if something goes wrong</span></div>
    </header>

    <PolicyNavigation />
    <div className="policy-content">
      <aside className="policy-demo-note"><strong>About this storefront</strong><span>This website is currently a frontend demo. Checkout does not create a live order, arrange a shipment, or process a payment. The information below describes the intended Sajawat Niketan delivery process.</span></aside>
      <div className="policy-section-list shipping-policy-sections">
        {sections.map(({ title, icon: Icon, copy, table }, index) => <section className="policy-section" key={title}>
          <span className="policy-section-index"><Icon size={19}/></span>
          <div><h2>{title}</h2><p>{copy}</p>{table && <div className="shipping-zone-table" role="table" aria-label="Estimated delivery by destination"><div className="shipping-zone-row shipping-zone-heading" role="row"><strong role="columnheader">Delivery area</strong><strong role="columnheader">Estimated time</strong></div>{deliveryZones.map(([zone, time]) => <div className="shipping-zone-row" role="row" key={zone}><span role="cell">{zone}</span><strong role="cell">{time}</strong></div>)}</div>}</div>
        </section>)}
      </div>

      <section className="policy-contact">
        <div className="policy-contact-copy"><span className="policy-contact-icon"><Truck size={21}/></span><div><h2>Need a delivery update?</h2><p>Have your order ID ready and tell us where you need help. We’ll point you to the right next step.</p></div></div>
        <div className="policy-contact-links"><a href="tel:9934622433"><Phone size={17}/><span>99346 22433</span><ArrowRight size={15}/></a><a href="mailto:vardhansingh38@gmail.com"><Mail size={17}/><span>vardhansingh38@gmail.com</span><ArrowRight size={15}/></a></div>
        <Link className="policy-help-link" to="/track-order">Track an order <ArrowRight size={16}/></Link>
      </section>
      <p className="policy-rights-note">Delivery estimates are indicative. This policy is subject to applicable consumer protection laws and does not limit mandatory customer rights.</p>
    </div>
  </main>
}
