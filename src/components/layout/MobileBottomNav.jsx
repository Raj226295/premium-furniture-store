import { NavLink, useLocation } from 'react-router-dom'
import { useShop } from '../../hooks/useShop'
import './MobileBottomNav.css'

const items = [
  { label: 'Home', to: '/', icon: 'home', end: true },
  { label: 'Collections', to: '/shop', icon: 'collections' },
  { label: 'Wishlist', to: '/wishlist', icon: 'wishlist' },
  { label: 'Bag', to: '/cart', icon: 'bag' },
  { label: 'Profile', to: '/profile', icon: 'profile' },
]

export function MobileBottomNav() {
  const { wishlist, cartCount } = useShop()
  const location = useLocation()
  const profileRoute = ['/profile', '/login', '/register', '/orders'].includes(location.pathname)

  return <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
    {items.map(({ label, to, icon, end }) => <NavLink
      key={to}
      to={to}
      end={end}
      className={({ isActive }) => `mobile-bottom-nav-link${isActive || (to === '/profile' && profileRoute) ? ' is-active' : ''}`}
      aria-label={label === 'Wishlist' ? `Wishlist, ${wishlist.length} saved items` : label === 'Bag' ? `Shopping bag, ${cartCount} items` : label}
    >
      <span className="mobile-bottom-nav-icon"><NavigationIcon name={icon} />{label === 'Wishlist' && wishlist.length > 0 && <span className="mobile-bottom-nav-badge">{wishlist.length > 9 ? '9+' : wishlist.length}</span>}{label === 'Bag' && cartCount > 0 && <span className="mobile-bottom-nav-badge">{cartCount > 9 ? '9+' : cartCount}</span>}</span>
      <span className="mobile-bottom-nav-label">{label}</span>
    </NavLink>)}
  </nav>
}

function NavigationIcon({ name }) {
  const common = { viewBox: '0 0 24 24', 'aria-hidden': true, focusable: false }
  if (name === 'home') return <svg {...common}><path d="M12 2.2 1.7 10.4a1 1 0 0 0 .6 1.8h1.5v8.1c0 .8.6 1.4 1.4 1.4h5.1v-7h3.4v7h5.1c.8 0 1.4-.6 1.4-1.4v-8.1h1.5a1 1 0 0 0 .6-1.8L12 2.2Z" /></svg>
  if (name === 'collections') return <svg {...common} className="is-grid-icon"><rect x="2.8" y="2.8" width="5.1" height="5.1" rx=".55" /><rect x="9.45" y="2.8" width="5.1" height="5.1" rx=".55" /><rect x="16.1" y="2.8" width="5.1" height="5.1" rx=".55" /><rect x="2.8" y="9.45" width="5.1" height="5.1" rx=".55" /><rect x="9.45" y="9.45" width="5.1" height="5.1" rx=".55" /><rect x="16.1" y="9.45" width="5.1" height="5.1" rx=".55" /><rect x="2.8" y="16.1" width="5.1" height="5.1" rx=".55" /><rect x="9.45" y="16.1" width="5.1" height="5.1" rx=".55" /><rect x="16.1" y="16.1" width="5.1" height="5.1" rx=".55" /></svg>
  if (name === 'wishlist') return <svg {...common}><path d="M20.8 4.7a5.35 5.35 0 0 0-7.58 0L12 5.92l-1.22-1.23A5.36 5.36 0 0 0 3.2 12.3l1.22 1.22L12 21l7.58-7.48 1.22-1.22a5.35 5.35 0 0 0 0-7.6Z" /></svg>
  if (name === 'bag') return <svg {...common}><path d="M5.15 8.25h13.7l1.6 12.1a1.45 1.45 0 0 1-1.44 1.65H4.99a1.45 1.45 0 0 1-1.44-1.65l1.6-12.1Z" /><path className="mobile-nav-icon-handle" d="M8.2 8.25V6a3.8 3.8 0 0 1 7.6 0v2.25" /></svg>
  return <svg {...common}><circle cx="12" cy="7.3" r="4.25" /><path d="M3.1 20.5c.42-4.15 4.18-7.1 8.9-7.1s8.48 2.95 8.9 7.1c.06.62-.42 1.16-1.04 1.16H4.14c-.62 0-1.1-.54-1.04-1.16Z" /></svg>
}
