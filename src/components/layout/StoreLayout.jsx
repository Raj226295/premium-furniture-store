import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Award, ChevronDown, Heart, Mail, MapPin, Menu, Phone, Search, ShieldCheck, ShoppingBag, Truck, UserRound, X } from 'lucide-react'
import { useShop } from '../../hooks/useShop'
import { categories } from '../../data/products'
import { ButtonRipple } from '../common/ButtonRipple'
import brandLogo from '../../assets/hearth-form-logo.png'
import { useScrollReveal } from '../../hooks/useScrollReveal'

const navItems = [['Home', '/'], ['Collections', '/shop'], ['Our Story', '/about'], ['Support', '/help']]

export function StoreLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [collectionsOpen, setCollectionsOpen] = useState(false)
  const collectionCloseTimer = useRef(null)
  const [search, setSearch] = useState('')
  const { cartCount, wishlist } = useShop()
  const location = useLocation()
  const revealRef = useScrollReveal(location.pathname)
  const navigate = useNavigate()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])
  const openCollections = () => {
    window.clearTimeout(collectionCloseTimer.current)
    setCollectionsOpen(true)
  }
  const openCollectionsOnHover = () => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) openCollections()
  }
  const scheduleCollectionsClose = () => {
    window.clearTimeout(collectionCloseTimer.current)
    collectionCloseTimer.current = window.setTimeout(() => setCollectionsOpen(false), 140)
  }
  const closeCollections = () => {
    window.clearTimeout(collectionCloseTimer.current)
    setCollectionsOpen(false)
    setMenuOpen(false)
  }
  return <div className="storefront" ref={revealRef}>
    <ButtonRipple />
    <div className="announcement"><span>A softer way to live, made for real life.</span><Link to="/shop">Explore the collection <ArrowRight size={13} /></Link></div>
    <header className={`site-header ${location.pathname === '/' ? 'site-header-over-hero' : ''}`}>
      <Link className="brand-logo-link" to="/" aria-label="Hearth & Form home"><img className="brand-logo" src={brandLogo} alt="Hearth & Form" /></Link>
      <nav id="primary-navigation" className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        {navItems.map(([label, href]) => label === 'Collections' ? <div className={`nav-collection ${collectionsOpen ? 'is-open' : ''}`} key={label} onMouseEnter={openCollectionsOnHover} onMouseLeave={scheduleCollectionsClose} onFocus={(event) => { if (event.target.matches(':focus-visible')) openCollections() }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) scheduleCollectionsClose() }}>
          <div className="nav-collection-trigger"><NavLink to={href} onClick={closeCollections}>{label}</NavLink><button className="collection-toggle" type="button" aria-label="Show collections" aria-expanded={collectionsOpen} onClick={() => { window.clearTimeout(collectionCloseTimer.current); setCollectionsOpen((open) => !open) }}><ChevronDown size={14} /></button></div>
          <div className="collection-mega-menu collection-mega-menu-mobile" aria-label="Shop by collection" aria-hidden={!collectionsOpen} onMouseEnter={openCollectionsOnHover} onMouseLeave={scheduleCollectionsClose}><CollectionMenu onNavigate={closeCollections} /></div>
        </div> : <NavLink key={label} to={href} end={href === '/'} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}
        <div className="mobile-nav-extra"><NavLink to="/track-order" onClick={() => setMenuOpen(false)}>Track order</NavLink><NavLink to="/contact" onClick={() => setMenuOpen(false)}>Contact</NavLink></div>
      </nav>
      <div className="header-right"><form className="header-search" role="search" onSubmit={(event) => { event.preventDefault(); navigate(`/shop${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ''}`) }}><Search size={19} /><input aria-label="Search the collection" placeholder="Search..." value={search} onChange={(event) => setSearch(event.target.value)} /></form><div className="header-actions"><Link className="icon-button" to="/login" aria-label="Account"><UserRound size={21} /></Link><Link className="icon-button" to="/wishlist" aria-label={`Wishlist, ${wishlist.length} items`}><Heart size={21} /><span className="count-badge">{wishlist.length}</span></Link><Link className="icon-button bag-link" to="/cart" aria-label={`Shopping bag, ${cartCount} items`}><ShoppingBag size={21} /><span className="count-badge">{cartCount}</span></Link></div><button className="icon-button menu-trigger" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button></div>
      <div className={`collection-mega-menu collection-mega-menu-desktop ${collectionsOpen ? 'is-visible' : ''}`} aria-label="Shop by collection" aria-hidden={!collectionsOpen} onMouseEnter={openCollectionsOnHover} onMouseLeave={scheduleCollectionsClose} onFocus={openCollections} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) scheduleCollectionsClose() }}><CollectionMenu onNavigate={closeCollections} /></div>
    </header>
    <main><Outlet /></main>
    <footer className="site-footer">
      <div className="footer-top gsap-stagger">
        <div className="footer-brand"><Link className="brand-logo-link" to="/" aria-label="Sajawat Niketan home"><img className="brand-logo" src={brandLogo} alt="Sajawat Niketan" /></Link><div className="footer-brand-name"><strong>Sajawat Niketan</strong><span>Furniture &amp; Home Décor</span></div><p>Thoughtful furniture and home décor, made for the way you live.</p><div className="footer-socials" role="group" aria-label="Social media"><span className="footer-social-icon" aria-label="WhatsApp"><WhatsAppIcon /></span><span className="footer-social-icon" aria-label="Instagram"><InstagramIcon /></span><span className="footer-social-icon" aria-label="Facebook"><FacebookIcon /></span></div></div>
        <div className="footer-column"><h3>Quick Links</h3><Link to="/">Home</Link><Link to="/about">Our Story</Link><Link to="/shop">Collections</Link><Link to="/contact">Contact Us</Link></div>
        <div className="footer-column"><h3>Help &amp; Support</h3><Link to="/help">Shipping &amp; Delivery</Link><Link to="/help">Returns &amp; Exchanges</Link><Link to="/help">Frequently Asked Questions</Link><Link to="/track-order">Track an Order</Link></div>
        <div className="footer-note footer-contact-panel"><h3>CONTACT US</h3><span className="footer-note-rule" /><div className="footer-contact-list">
          <div className="footer-contact-item"><span className="footer-contact-icon"><Phone size={19} /></span><div><a href="tel:9934622433">9934622433</a><small>Mon - Sat: 9AM to 6PM</small></div></div>
          <div className="footer-contact-item"><span className="footer-contact-icon"><Mail size={19} /></span><div><a href="mailto:vardhansingh38@gmail.com">vardhansingh38@gmail.com</a><small>We reply within 24hrs</small></div></div>
          <div className="footer-contact-item"><span className="footer-contact-icon"><MapPin size={19} /></span><div><a href="https://maps.google.com/?q=85+P+Barauni+Purnea+Hwy+Maranga+Purnia+Bihar+854303" target="_blank" rel="noreferrer">85 P, Barauni - Purnea Hwy</a><small>Maranga, Purnia, Maranga, Bihar 854303</small></div></div>
        </div></div>
      </div>
      <div className="footer-assurances"><span className="footer-copyright"><span>© 2026 Sajawat Niketan. All Rights Reserved.</span><span>Powered by <a href="https://pkbusinesssolution.in/" target="_blank" rel="noreferrer">P.K Business Solution</a></span></span><Link to="/help"><ShieldCheck /><span>Secure demo checkout</span></Link><Link to="/help"><Truck /><span>Delivery information</span></Link><Link to="/help"><Award /><span>Returns &amp; support</span></Link></div>
    </footer>
  </div>
}

function CollectionMenu({ onNavigate }) {
  return <>
    <div className="collection-mega-heading"><span className="small-label">FIND YOUR ROOM</span><Link to="/shop" onClick={onNavigate}>View all pieces <ArrowRight size={14} /></Link></div>
    <div className="collection-mega-grid">{categories.map((category) => <Link className="collection-mega-item" to={`/shop?category=${encodeURIComponent(category.name)}`} key={category.name} onClick={onNavigate}><img src={category.image} alt="" /><span><strong>{category.name}</strong><small>{category.note}</small></span><ArrowRight className="collection-mega-arrow" size={14} /></Link>)}</div>
  </>
}

function WhatsAppIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.2 11.8a8.2 8.2 0 0 1-12.1 7.2L4 20l1.1-4A8.2 8.2 0 1 1 20.2 11.8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="M9 8.3c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.8 1.8c.1.3.1.5-.1.7l-.6.7c-.2.2-.2.4 0 .7.5.8 1.2 1.5 2 2 .3.2.5.2.7 0l.8-.9c.2-.2.4-.3.7-.2l1.8.9c.3.1.4.3.4.5 0 .4-.2 1.1-.6 1.5-.5.5-1.2.8-2 .7-1.1-.1-2.5-.8-3.9-2-1.7-1.5-2.7-3.3-2.8-4.4-.1-.7.2-1.4.6-1.9.2-.2.4-.3.5-.4Z" fill="currentColor" /></svg>
}

function InstagramIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.6" cy="6.6" r="1" fill="currentColor" /></svg>
}

function FacebookIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.2 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H8v3h2.8v8h3.4Z" fill="currentColor" /></svg>
}
