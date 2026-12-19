import { Link } from 'react-router-dom'
import { ArrowRight, FileText, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import { PolicyNavigation } from '../components/policies/PolicyNavigation'

const sections = [
  ['Using this website', 'These terms explain how you may browse and use the Sajawat Niketan furniture storefront. By using the site, you agree to use it lawfully and respectfully. If you do not agree, please stop using the site.'],
  ['Demo storefront status', 'This website is a frontend demonstration. Creating an account, adding products to a bag, submitting checkout, viewing order tracking, or using payment options does not create a real purchase, dispatch, payment, refund, or customer account with a live store. Do not enter real payment credentials.'],
  ['Eligibility and account information', 'You must be legally able to use the site or use it with a parent or guardian’s permission. When using demo account features, provide accurate details and keep your password private. The prototype does not authenticate credentials against a live customer-account service.'],
  ['Product information', 'We aim to present product names, images, descriptions, dimensions, finishes, and prices clearly. Screen settings and lighting can affect how colours appear; natural materials may vary in grain or texture; measurements may be approximate. Product images may include décor that is not part of the listed item. Check the relevant product page for its stated specifications.'],
  ['Availability, prices, and offers', 'Products, prices, offers, and availability shown are illustrative storefront content and may change. Prices are displayed in Indian Rupees. In a live purchase flow, the full payable amount and any applicable taxes, delivery, handling, or installation charges should be shown before purchase confirmation. Promotional offers may have separate stated conditions.'],
  ['Orders and payment', 'The prototype checkout demonstrates order selection and confirmation screens only. No payment gateway is connected and no payment is collected. UPI PINs, OTPs, card PINs, and banking passwords should never be shared with customer support.'],
  ['Shipping and delivery', 'The site does not arrange real shipments. Delivery information shown is illustrative.'],
  ['Cancellations, returns, exchanges, and refunds', 'No live order can be cancelled or returned through this demo. Nothing on this page is intended to limit rights that applicable law does not allow a business to exclude.'],
  ['Product warranty', 'Any warranty information shown in the prototype is illustrative. For an actual product, warranty coverage and duration would need to be confirmed on its product page or accompanying documentation.'],
  ['Your responsibilities', 'Do not provide false or misleading information, misuse another person’s account, attempt unauthorized access, interfere with site security, upload harmful code, manipulate demo prices or order records, or use the site for unlawful activity.'],
  ['Website content and intellectual property', 'Branding, written content, design, graphics, and product imagery are owned by or licensed to their respective rights holders. Do not reproduce, redistribute, modify, or commercially use them without permission.'],
  ['Third-party services', 'The site may link to or display third-party services. Those providers operate under their own terms and privacy practices. This prototype does not connect a live payment gateway or delivery carrier.'],
  ['Privacy and browser storage', 'This prototype stores some demo preferences in your browser, such as bag and wishlist contents. Demo profile and order information may be kept in browser session storage. No live order or payment is submitted to a store backend. You can clear site data in your browser settings; doing so may remove saved demo information.'],
  ['Website availability', 'We may update, pause, or remove parts of the demo at any time. Temporary interruptions may occur because of maintenance, technical issues, or network availability.'],
  ['Legal rights and liability', 'These terms do not exclude liability or consumer rights that cannot be excluded under applicable law. Nothing here limits protections relating to fraud, negligence where it cannot be excluded, unsafe or defective products, or mandatory statutory obligations.'],
  ['Applicable law and disputes', 'These terms are intended to be read consistently with the laws of India. Any dispute is subject to applicable Indian law and the jurisdiction and consumer remedies provided by that law.'],
  ['Changes to these terms', 'We may revise these terms as the prototype or store information changes. The current version will appear on this page. For a live service, any changes and their application to existing transactions would be handled in accordance with applicable law.'],
]

export function TermsPage() {
  return <main className="policy-page terms-page">
    <header className="policy-hero">
      <span className="policy-hero-icon"><FileText size={23}/></span>
      <p className="policy-eyebrow">SAJAWAT NIKETAN · WEBSITE INFORMATION</p>
      <h1>Terms &amp; Conditions</h1>
      <p className="policy-lede">A straightforward guide to using our furniture storefront and its features.</p>
      <div className="policy-facts"><span><ShieldCheck size={16}/> Clear and responsible use</span><span><FileText size={16}/> Policies in one place</span></div>
    </header>

    <PolicyNavigation />
    <div className="policy-content">
      <aside className="policy-demo-note"><strong>Demo website notice</strong><span>Sajawat Niketan is currently presented here as a frontend demo. The checkout, account, payment, order, and delivery flows are illustrative and do not process real transactions.</span></aside>
      <div className="policy-section-list terms-section-list">
        {sections.map(([title, copy], index) => <section className="policy-section" key={title}>
          <span className="policy-section-index">{String(index + 1).padStart(2, '0')}</span>
          <div><h2>{title}</h2><p>{title === 'Shipping and delivery' ? <>The site does not arrange real shipments. Delivery information shown is illustrative. For the intended delivery details, see <Link className="policy-inline-link" to="/shipping">Shipping &amp; Delivery</Link>.</> : title === 'Cancellations, returns, exchanges, and refunds' ? <>No live order can be cancelled or returned through this demo. See <Link className="policy-inline-link" to="/returns">Returns &amp; Exchanges</Link> for the intended store process. Nothing here limits rights that applicable law does not allow a business to exclude.</> : title === 'Privacy and browser storage' ? <>This prototype stores limited demo information in browser storage as described in our <Link className="policy-inline-link" to="/privacy">Privacy Policy</Link>.</> : copy}</p></div>
        </section>)}
      </div>

      <section className="policy-contact terms-contact">
        <div className="policy-contact-copy"><span className="policy-contact-icon"><FileText size={21}/></span><div><h2>Questions about these terms?</h2><p>Contact Sajawat Niketan for help with the website or its information.</p></div></div>
        <div className="policy-contact-links"><a href="tel:9934622433"><Phone size={17}/><span>99346 22433</span><ArrowRight size={15}/></a><a href="mailto:vardhansingh38@gmail.com"><Mail size={17}/><span>vardhansingh38@gmail.com</span><ArrowRight size={15}/></a><span><MapPin size={17}/> Purnia, Bihar</span></div>
      </section>
      <p className="policy-rights-note">If any part of these terms conflicts with a mandatory legal protection, the applicable legal protection will prevail.</p>
    </div>
  </main>
}
