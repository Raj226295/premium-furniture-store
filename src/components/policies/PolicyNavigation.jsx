import { NavLink } from 'react-router-dom'
import { FileText, PackageSearch, RotateCcw, ShieldCheck, Truck } from 'lucide-react'

const links = [
  { to: '/shipping', label: 'Shipping', Icon: Truck },
  { to: '/returns', label: 'Returns', Icon: RotateCcw },
  { to: '/terms', label: 'Terms', Icon: FileText },
  { to: '/privacy', label: 'Privacy', Icon: ShieldCheck },
  { to: '/track-order', label: 'Track order', Icon: PackageSearch },
]

export function PolicyNavigation() {
  return <nav className="policy-navigation" aria-label="Policies and order tracking">
    {links.map(({ to, label, Icon }) => <NavLink key={to} to={to} end className={({ isActive }) => `policy-navigation-link${isActive ? ' is-active' : ''}`}>
      <Icon size={15} aria-hidden="true"/><span>{label}</span>
    </NavLink>)}
  </nav>
}
