import { Link } from 'react-router-dom'
import { ArrowRight, Database, Eye, LockKeyhole, Mail, MapPin, Phone, ShieldCheck, Trash2 } from 'lucide-react'
import { PolicyNavigation } from '../components/policies/PolicyNavigation'

const sections = [
  {
    title: 'What this demo stores',
    icon: Database,
    copy: 'The storefront runs in your browser and has no connected customer, order, or payment backend. To make the demo work, it saves some information on your device:',
    bullets: [
      'Bag contents and wishlist items in local browser storage.',
      'Demo order summaries and product reviews in local browser storage. Reviews can include the name, email, rating, title, and text you submit.',
      'Guest checkout addresses in local browser storage.',
      'Demo profile details in session storage for the current browser session, including your name, email, phone number, and saved addresses.',
    ],
    note: 'The site does not store your password. Do not enter real payment credentials; checkout is a demonstration and does not send payment details to a payment provider.',
  },
  {
    title: 'How this information is used',
    icon: Eye,
    copy: 'Browser-stored details are used to show your bag, wishlist, demo order history, reviews, profile, and saved checkout information on this device. The demo does not send order forms, account details, review details, or payment details to a Sajawat Niketan server.',
  },
  {
    title: 'Cookies, analytics, and technical data',
    icon: ShieldCheck,
    copy: 'The storefront code uses browser storage rather than advertising cookies to remember demo data. It does not include an analytics or advertising-tracking integration. The hosting or network provider may process technical request information needed to deliver the website, under that provider’s own terms.',
  },
  {
    title: 'Sharing and third-party links',
    icon: LockKeyhole,
    copy: 'This demo does not sell or transmit the browser-stored details above to payment gateways, couriers, analytics providers, or customer-support platforms. If you follow an external link, the destination website will handle your visit under its own privacy policy. Review that policy before sharing information there.',
  },
  {
    title: 'Keeping or clearing your information',
    icon: Trash2,
    copy: 'Local browser data remains on this device until you clear the website’s stored data or your browser removes it. Session profile data is available during the browser session. You can clear site data through your browser’s privacy or storage settings; this may also remove your bag, wishlist, demo orders, reviews, and saved addresses.',
  },
  {
    title: 'Your choices and privacy requests',
    icon: ShieldCheck,
    copy: 'You can choose not to enter personal details in the demo and can clear browser-stored data using your browser settings. For questions or a request about information associated with Sajawat Niketan, contact us using the details below. We may ask for enough information to understand and respond to your request, subject to applicable law.',
  },
  {
    title: 'Children’s privacy',
    icon: ShieldCheck,
    copy: 'This storefront is for a general audience and is not designed to collect children’s information. Please do not submit a child’s personal information through the demo.',
  },
  {
    title: 'Changes to this policy',
    icon: Database,
    copy: 'We may update this page if the storefront or its data practices change. The revised policy will be published here. Please review it again after a material change.',
  },
]

export function PrivacyPolicyPage() {
  return <main className="policy-page privacy-policy-page">
    <header className="policy-hero">
      <span className="policy-hero-icon"><ShieldCheck size={23}/></span>
      <p className="policy-eyebrow">SAJAWAT NIKETAN · YOUR INFORMATION</p>
      <h1>Privacy Policy</h1>
      <p className="policy-lede">A clear view of what this storefront demo keeps in your browser and how you can remove it.</p>
      <div className="policy-facts"><span><Database size={16}/> Browser-stored demo data</span><span><LockKeyhole size={16}/> No live payment processing</span></div>
    </header>

    <PolicyNavigation />
    <div className="policy-content">
      <aside className="policy-demo-note"><strong>Demo website notice</strong><span>This is a frontend demo with no connected customer, order, or payment backend. Information entered here is used for on-screen demo features and saved in your browser as described below.</span></aside>
      <div className="policy-section-list privacy-section-list">
        {sections.map(({ title, icon: Icon, copy, bullets, note }, index) => <section className="policy-section" key={title}>
          <span className="policy-section-index"><Icon size={19}/></span>
          <div><h2>{title}</h2><p>{copy}</p>{bullets && <ul>{bullets.map((bullet) => <li key={bullet}><span className="privacy-policy-bullet"/><span>{bullet}</span></li>)}</ul>}{note && <p className="policy-inline-note">{note}</p>}{title === 'Your choices and privacy requests' && <p className="privacy-policy-related">For other website policies, see <Link className="policy-inline-link" to="/terms">Terms &amp; Conditions</Link>, <Link className="policy-inline-link" to="/shipping">Shipping &amp; Delivery</Link>, and <Link className="policy-inline-link" to="/returns">Returns &amp; Exchanges</Link>.</p>}</div>
        </section>)}
      </div>

      <section className="policy-contact privacy-contact">
        <div className="policy-contact-copy"><span className="policy-contact-icon"><ShieldCheck size={21}/></span><div><h2>Privacy question?</h2><p>Contact Sajawat Niketan using the details below. Please avoid including passwords, payment credentials, or other sensitive information in your message.</p></div></div>
        <div className="policy-contact-links"><a href="tel:9934622433"><Phone size={17}/><span>99346 22433</span><ArrowRight size={15}/></a><a href="mailto:vardhansingh38@gmail.com"><Mail size={17}/><span>vardhansingh38@gmail.com</span><ArrowRight size={15}/></a><span><MapPin size={17}/> Purnia, Bihar</span></div>
      </section>
      <p className="policy-rights-note">This page describes the current demo implementation. Any future live service should publish a policy that accurately reflects its data practices and applicable privacy laws.</p>
    </div>
  </main>
}
