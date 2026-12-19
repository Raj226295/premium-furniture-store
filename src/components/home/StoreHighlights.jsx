import { Armchair, PencilRuler, Truck, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import './StoreHighlights.css'

const highlights = [
  {
    title: 'Find furniture',
    accent: 'you love',
    emphasis: 'For every room',
    action: 'Shop now',
    to: '/shop',
    Icon: Armchair,
    theme: 'forest',
  },
  {
    title: 'Get custom',
    accent: 'design',
    emphasis: 'For your space',
    action: 'Talk to us',
    to: '/contact',
    Icon: PencilRuler,
    theme: 'clay',
  },
  {
    title: 'Enjoy careful',
    accent: 'delivery',
    emphasis: 'To your doorstep',
    action: 'Get support',
    to: '/help',
    Icon: Truck,
    theme: 'umber',
  },
]

export function StoreHighlights() {
  return <section className="store-highlights" aria-label="Explore Sajawat Niketan services">
    <div className="store-highlights-grid">
      {highlights.map(({ title, accent, emphasis, action, to, Icon, theme }) => <article
        className={`store-highlight store-highlight-${theme}`} key={title}>
        <div className="store-highlight-copy">
          <span>{title} <em>{accent}</em></span>
          <h2>{emphasis}</h2>
        </div>
        <div className="store-highlight-action">
          <span className="store-highlight-icon"><Icon aria-hidden="true" size={22} strokeWidth={1.7} /></span>
          <Link to={to}>{action} <ArrowUpRight size={15} aria-hidden="true" /></Link>
        </div>
      </article>)}
    </div>
  </section>
}
