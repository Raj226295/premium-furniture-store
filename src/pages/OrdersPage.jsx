import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronRight, CircleCheck, Heart, Package, PackageCheck, Search, ShieldCheck, SlidersHorizontal, Star, Truck, X } from 'lucide-react'
import { useShop } from '../hooks/useShop'
import { readOrders } from '../data/orderHistory'
import { formatPrice } from '../data/products'
import { ProfilePage } from './ProfilePage'
import { HomePage } from './HomePage'
import { api } from '../lib/api'
import './OrdersPage.css'

const dateLabel = (date) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
const formatTotal = (items) => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

function orderProgress(order) {
  const steps = [
    { label: 'Order placed', Icon: Check, at: order.createdAt },
    { label: 'Packed', Icon: PackageCheck, at: order.createdAt + 86_400_000 },
    { label: 'Shipped', Icon: Truck, at: order.createdAt + 2 * 86_400_000 },
    { label: 'Delivered', Icon: CircleCheck, at: order.createdAt + 4 * 86_400_000 },
  ]
  const current = ({ 'order placed': 0, packed: 1, shipped: 2, delivered: 3 })[String(order.status || '').trim().toLowerCase()] ?? 0
  return { current, steps }
}

export function OrdersPage() {
  const { profile } = useShop()
  const navigate = useNavigate()
  const location = useLocation()
  const dialog = useRef(null)
  const [orders, setOrders] = useState(() => readOrders(profile))
  const [query, setQuery] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [sort, setSort] = useState('newest')
  const [selectedId, setSelectedId] = useState(() => location.state?.orderId || null)
  const selected = orders.find((order) => order.id === selectedId)
  const close = () => navigate(profile ? '/profile' : '/', { replace: true })
  const [actionNotice, setActionNotice] = useState('')
  const [actionBusy, setActionBusy] = useState(false)

  useEffect(() => {
    if (!profile?.email) return
    let active = true
    const refresh = async () => {
      try { const result = await api(`/orders/mine?email=${encodeURIComponent(profile.email)}`); if (active) setOrders(result.orders) } catch { /* Keep local orders visible if the API is offline. */ }
    }
    refresh()
    const timer = setInterval(refresh, 5000)
    return () => { active = false; clearInterval(timer) }
  }, [profile?.email])

  useEffect(() => {
    const localOrder = readOrders(profile).find((order) => order.id === selectedId)
    const email = localOrder?.customer?.email || profile?.email
    if (!selectedId || !email) return
    let active = true
    const refresh = () => api(`/orders/lookup?number=${encodeURIComponent(selectedId)}&email=${encodeURIComponent(email)}`)
      .then(({ order }) => { if (active) setOrders((current) => current.map((item) => item.id === order.id ? { ...item, ...order } : item)) })
      .catch(() => {})
    refresh()
    const timer = setInterval(refresh, 3000)
    return () => { active = false; clearInterval(timer) }
  }, [profile, selectedId])

  useEffect(() => {
    const element = dialog.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    element.showModal()
    return () => {
      element.close()
      document.body.style.overflow = previousOverflow
    }
  }, [])

  const visible = orders.filter((order) =>
    [order.id, ...order.items.map((item) => item.name)].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  ).sort((a, b) => sort === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt)

  return <>
    {profile ? <ProfilePage /> : <HomePage />}
    <dialog ref={dialog} className="orders-dialog" aria-labelledby="orders-title"
      onCancel={(event) => { event.preventDefault(); close() }}
      onClick={(event) => { if (event.target === event.currentTarget) close() }}>
      <div className="orders-dialog-inner">
        <header className="orders-header">
          <div className="orders-title"><span className="orders-title-icon"><Package size={22} /></span>
            <div><h1 id="orders-title">{selected ? 'Order details' : 'My Orders'}</h1>
              <p>{selected ? selected.id : 'Your orders in one place'}</p></div>
          </div>
          <button type="button" className="orders-icon-button" aria-label="Close orders" onClick={close}><X size={21} /></button>
        </header>
        {selected ? <div className="orders-details">
          <button className="orders-back" type="button" onClick={() => setSelectedId(null)}><ArrowLeft size={17} /> All orders</button>
          <div className="orders-detail-grid">
            <div className="orders-detail-main">
              <section className="orders-panel orders-product-panel" aria-label="Ordered products">
                {selected.items.map((item, index) => <div className="orders-detail-item" key={index}>
                  <Link to={`/product/${item.id}`}><img src={item.image} alt={item.name} /></Link>
                  <div><Link to={`/product/${item.id}`}>{item.name}</Link>
                    <p>{[item.selectedStyle, item.selectedFinish, `Qty: ${item.quantity}`].filter(Boolean).join(' · ')}</p></div>
                  <strong>{formatPrice(item.unitPrice * item.quantity)}</strong>
                </div>)}
                <div className="orders-detail-meta"><CalendarDays size={16} /><span>Placed on {dateLabel(selected.createdAt)}</span></div>
              </section>
              <section className="orders-panel orders-timeline-panel" aria-label="Order timeline">
                {(() => {
                  const { current, steps } = orderProgress(selected)
                  return <>
                    <div className="orders-timeline-heading"><span className="orders-timeline-check"><Check size={21} /></span><div><h2>{steps[current].label}</h2><p>{current === 3 ? 'Your order has arrived.' : 'We’re taking care of your order.'}</p></div></div>
                    <ol className="orders-timeline">{steps.map(({ label, Icon, at }, index) => <li className={index <= current ? 'is-complete' : ''} key={label}>
                      <span className="orders-timeline-node"><Icon size={16} /></span>
                      <strong>{label}</strong><time dateTime={new Date(at).toISOString()}>{dateLabel(at)}</time>
                    </li>)}</ol>
                  </>
                })()}
              </section>
              <div className="orders-actions">
                {!['packed','shipped','delivered','cancelled'].includes(String(selected.status || '').trim().toLowerCase()) && <button type="button" disabled={actionBusy} onClick={async () => {
                  if (!window.confirm('Cancel this order? Your order history will remain available.')) return
                  setActionBusy(true); setActionNotice('')
                  try { await api(`/orders/${encodeURIComponent(selected.id)}/cancel`, { method: 'POST', body: {} }); setOrders((current) => current.map((item) => item.id === selected.id ? { ...item, status: 'Cancelled' } : item)); setActionNotice('Order cancelled.') }
                  catch (error) { setActionNotice(error.message) } finally { setActionBusy(false) }
                }}>Cancel order</button>}
                {String(selected.status || '').trim().toLowerCase() === 'delivered' && <Link to={`/orders/${encodeURIComponent(selected.id)}/return`}>Return order</Link>}
                <Link to="/contact"><ShieldCheck size={18} /> Contact support</Link>
                <Link to={`/product/${selected.items[0].id}?review=1`}><Star size={18} /> Write a review</Link>
              </div>
              {actionNotice && <p role="status">{actionNotice}</p>}
            </div>
            <aside className="orders-panel orders-price-panel"><h2>Price details</h2>
              <div><span>Payment method</span><strong>{selected.paymentMethod || 'UPI'}</strong></div>
              <div><span>Product price</span><strong>{formatPrice(formatTotal(selected.items))}</strong></div>
              <div><span>Delivery</span><strong>{selected.deliveryFee ? formatPrice(selected.deliveryFee) : 'Free'}</strong></div>
              {selected.handlingFee > 0 && <div><span>Handling</span><strong>{formatPrice(selected.handlingFee)}</strong></div>}
              <div className="orders-grand-total"><span>Total paid</span><strong>{formatPrice(selected.total)}</strong></div>
            </aside>
          </div>
        </div> : <>
          <div className="orders-tools">
            <label className="orders-search"><Search size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order or product" aria-label="Search orders" /></label>
            <button type="button" className="orders-filter" aria-expanded={filterOpen} onClick={() => setFilterOpen(!filterOpen)}><SlidersHorizontal size={17} /> Filter</button>
          </div>
          {filterOpen && <div className="orders-filter-panel"><label>Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
          </select></label></div>}
          <div className="orders-list">
            {visible.length ? visible.map((order) => <article className="orders-card" key={order.id}>
              <button className="orders-card-main" type="button" onClick={() => setSelectedId(order.id)}>
                <img src={order.items[0].image} alt="" />
                <span className="orders-card-copy"><strong>{order.items[0].name}{order.items.length > 1 ? ` +${order.items.length - 1} more` : ''}</strong>
                  <small>{order.id} · {dateLabel(order.createdAt)}</small>
                  <b>{formatPrice(order.total)}</b></span>
                <ChevronRight size={20} />
              </button>
              <div className="orders-card-footer"><span className="orders-status">{orderProgress(order).steps[orderProgress(order).current].label}</span>
                <Link to={`/product/${order.items[0].id}?review=1`}><Star size={15} /> Write a review</Link></div>
            </article>) : <div className="orders-empty">
              <Package size={32} /><h2>{query ? 'No matching orders' : 'No orders yet'}</h2>
              <p>{query ? 'Try a different order number or product name.' : 'Your orders will appear here.'}</p>
              {query ? <button type="button" onClick={() => setQuery('')}>Clear search</button> : <Link to="/shop">Explore collections <ArrowRight size={16} /></Link>}
            </div>}
          </div>
        </>}
        <footer className="orders-footer"><Link to="/wishlist"><Heart size={16} /> Wishlist</Link><Link to="/contact">Get support <ArrowRight size={15} /></Link></footer>
      </div>
    </dialog>
  </>
}
