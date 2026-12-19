import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ChevronRight, Heart, Package, Search, SlidersHorizontal, Star, X } from 'lucide-react'
import { useShop } from '../hooks/useShop'
import { readOrders } from '../data/orderHistory'
import { formatPrice } from '../data/products'
import { ProfilePage } from './ProfilePage'
import { HomePage } from './HomePage'
import './OrdersPage.css'

const dateLabel = (date) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)

export function OrdersPage() {
  const { profile } = useShop()
  const navigate = useNavigate()
  const dialog = useRef(null)
  const [orders] = useState(() => readOrders(profile))
  const [query, setQuery] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [sort, setSort] = useState('newest')
  const [selectedId, setSelectedId] = useState(null)
  const selected = orders.find((order) => order.id === selectedId)
  const close = () => navigate(profile ? '/profile' : '/', { replace: true })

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
          <div className="orders-detail-meta"><span className="orders-status">Demo confirmed</span><span>{dateLabel(selected.createdAt)}</span></div>
          {selected.items.map((item, index) => <div className="orders-detail-item" key={index}>
            <Link to={`/product/${item.id}`}><img src={item.image} alt={item.name} /></Link>
            <div><Link to={`/product/${item.id}`}>{item.name}</Link>
              <p>{[item.selectedStyle, item.selectedFinish, `Qty: ${item.quantity}`].filter(Boolean).join(' · ')}</p></div>
            <strong>{formatPrice(item.unitPrice * item.quantity)}</strong>
          </div>)}
          <div className="orders-total"><span>Total</span><strong>{formatPrice(selected.total)}</strong></div>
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
              <div className="orders-card-footer"><span className="orders-status">{order.status}</span>
                <Link to={`/product/${order.items[0].id}?review=1`}><Star size={15} /> Write a review</Link></div>
            </article>) : <div className="orders-empty">
              <Package size={32} /><h2>{query ? 'No matching orders' : 'No orders yet'}</h2>
              <p>{query ? 'Try a different order number or product name.' : 'Your completed demo checkouts will appear here.'}</p>
              {query ? <button type="button" onClick={() => setQuery('')}>Clear search</button> : <Link to="/shop">Explore collections <ArrowRight size={16} /></Link>}
            </div>}
          </div>
        </>}
        <footer className="orders-footer"><Link to="/wishlist"><Heart size={16} /> Wishlist</Link><Link to="/contact">Get support <ArrowRight size={15} /></Link></footer>
      </div>
    </dialog>
  </>
}
