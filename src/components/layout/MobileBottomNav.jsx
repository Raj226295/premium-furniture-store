import { NavLink, useLocation } from 'react-router-dom'
import { Heart, House, LayoutGrid, ShoppingBag, UserRound } from 'lucide-react'
import { useShop } from '../../hooks/useShop'
import './MobileBottomNav.css'

const items = [
  { label: 'Home', to: '/', Icon: House, end: true },
  { label: 'Collections', to: '/shop', Icon: LayoutGrid },
  { label: 'Wishlist', to: '/wishlist', Icon: Heart },
  { label: 'Bag', to: '/cart', Icon: ShoppingBag },
  { label: 'Profile', to: '/profile', Icon: UserRound },
]

export function MobileBottomNav() {
  const { wishlist, cartCount } = useShop()
  const location = useLocation()
  const profileRoute = ['/profile', '/login', '/register', '/orders'].includes(location.pathname)

  return <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
    {items.map(({ label, to, Icon, end }) => <NavLink
      key={to}
      to={to}
      end={end}
      className={({ isActive }) => `mobile-bottom-nav-link${isActive || (to === '/profile' && profileRoute) ? ' is-active' : ''}`}
      aria-label={label === 'Wishlist' ? `Wishlist, ${wishlist.length} saved items` : label === 'Bag' ? `Shopping bag, ${cartCount} items` : label}
    >
      <span className="mobile-bottom-nav-icon"><Icon size={20} strokeWidth={1.8} fill="currentColor" />{label === 'Wishlist' && wishlist.length > 0 && <span className="mobile-bottom-nav-badge">{wishlist.length > 9 ? '9+' : wishlist.length}</span>}{label === 'Bag' && cartCount > 0 && <span className="mobile-bottom-nav-badge">{cartCount > 9 ? '9+' : cartCount}</span>}</span>
      <span className="mobile-bottom-nav-label">{label}</span>
    </NavLink>)}
  </nav>
}
