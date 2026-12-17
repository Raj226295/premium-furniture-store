import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Heart, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { useShop } from '../../hooks/useShop'
import brandLogo from '../../assets/hearth-form-logo.png'

const navItems = [['Home', '/'], ['Collections', '/shop'], ['Our Story', '/about'], ['Support', '/help']]

export function StoreLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const { cartCount, wishlist } = useShop()
  const location = useLocation()
  const navigate = useNavigate()
  return <>
    {location.pathname !== '/' && <div className="announcement"><span>A softer way to live, made for real life.</span><Link to="/shop">Explore the collection <ArrowRight size={13} /></Link></div>}
    <header className={`site-header ${location.pathname === '/' ? 'site-header-over-hero' : ''}`}>
      <Link className="brand-logo-link" to="/" aria-label="Hearth & Form home"><img className="brand-logo" src={brandLogo} alt="Hearth & Form" /></Link>
      <nav id="primary-navigation" className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        {navItems.map(([label, href]) => <NavLink key={label} to={href} end={href === '/'} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}
        <div className="mobile-nav-extra"><NavLink to="/track-order" onClick={() => setMenuOpen(false)}>Track order</NavLink><NavLink to="/contact" onClick={() => setMenuOpen(false)}>Contact</NavLink></div>
      </nav>
      <div className="header-right"><form className="header-search" role="search" onSubmit={(event) => { event.preventDefault(); navigate(`/shop${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ''}`) }}><Search size={19} /><input aria-label="Search the collection" placeholder="Search..." value={search} onChange={(event) => setSearch(event.target.value)} /></form><div className="header-actions"><Link className="icon-button" to="/login" aria-label="Account"><UserRound size={21} /></Link><Link className="icon-button" to="/wishlist" aria-label={`Wishlist, ${wishlist.length} items`}><Heart size={21} /><span className="count-badge">{wishlist.length}</span></Link><Link className="icon-button bag-link" to="/cart" aria-label={`Shopping bag, ${cartCount} items`}><ShoppingBag size={21} /><span className="count-badge">{cartCount}</span></Link></div><button className="icon-button menu-trigger" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button></div>
    </header>
    <main><Outlet /></main>
    <footer className="site-footer">
      <div className="footer-top"><div className="footer-brand"><Link className="brand-logo-link" to="/" aria-label="Hearth & Form home"><img className="brand-logo" src={brandLogo} alt="Hearth & Form" /></Link><p>Pieces for the way you really live.<br />Considered design, made to stay.</p></div>
        <div className="footer-column"><h3>Explore</h3><Link to="/shop">Shop all</Link><Link to="/about">Our story</Link><Link to="/help">Frequently asked</Link></div>
        <div className="footer-column"><h3>Here to help</h3><Link to="/contact">Contact us</Link><Link to="/track-order">Track an order</Link><Link to="/login">Your account</Link></div>
        <div className="footer-note"><span className="small-label">A NOTE ABOUT THIS STORE</span><p>Hearth & Form is a fictional storefront created for a frontend demonstration. Products, reviews, promotions and delivery details are illustrative.</p></div>
      </div><div className="footer-bottom"><span>© 2026 Hearth & Form · Demo store</span><span>Made for living well, every day.</span><Link to="/shop">Shop the collection <ArrowRight size={13} /></Link></div>
    </footer>
  </>
}
