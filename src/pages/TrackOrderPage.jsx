import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CircleCheck, PackageCheck, Search, SearchX } from 'lucide-react'
import { useShop } from '../hooks/useShop'
import { readOrders } from '../data/orderHistory'
import { PolicyNavigation } from '../components/policies/PolicyNavigation'

export function TrackOrderPage() {
  const { profile } = useShop()
  const [number, setNumber] = useState('')
  const [result, setResult] = useState(null)

  function track(event) {
    event.preventDefault()
    const match = readOrders(profile).find((order) => order.id.toLowerCase() === number.trim().toLowerCase())
    setResult(match || false)
  }

  return <main className="policy-page track-order-page">
    <header className="policy-hero">
      <span className="policy-hero-icon"><PackageCheck size={23}/></span>
      <p className="policy-eyebrow">SAJAWAT NIKETAN · ORDER SUPPORT</p>
      <h1>Track an Order</h1>
      <p className="policy-lede">Find the latest status saved for your order in this browser.</p>
      <div className="policy-facts"><span><CircleCheck size={16}/> Status at a glance</span><span><Search size={16}/> Search by order ID</span></div>
    </header>
    <PolicyNavigation />
    <section className="track-order-content">
      <div className="track-order-card">
        <div className="track-order-card-heading"><div className="track-icon"><PackageCheck size={22}/></div><div><span className="small-label">ORDER LOOKUP</span><h2>Where is your order?</h2></div></div>
        <p className="track-order-copy">Enter the order ID shown after checkout. Demo orders are saved in this browser and account.</p>
        <form className="track-order-form" onSubmit={track}>
          <label htmlFor="order-number">Order ID</label>
          <div><Search size={18} aria-hidden="true"/><input id="order-number" value={number} onChange={(event) => { setNumber(event.target.value); setResult(null) }} required placeholder="e.g. SN-MXUF6WC6" autoComplete="off" /><button className="button button-dark" type="submit">Track order <ArrowRight size={16} /></button></div>
        </form>
        {result !== null && <div className={`tracking-result ${result ? 'is-found' : 'is-missing'}`} role="status"><span className="tracking-result-icon">{result ? <PackageCheck size={21}/> : <SearchX size={21}/>}</span><div>
          <span>{result ? 'ORDER FOUND' : 'NO MATCH FOUND'}</span><h3>{result ? result.status : 'We couldn’t find that order'}</h3>
          <p>{result ? `${result.id} · Demo order saved on this device` : 'Check the order ID and try again on the device and account used at checkout.'}</p>
        </div></div>}
        <div className="track-order-card-footer"><span>Orders on another device?</span><Link to="/orders">Open My Orders <ArrowRight size={15}/></Link></div>
      </div>
      <p className="track-order-demo-note">This is a storefront demo. It does not connect to a live courier or provide real-time shipment tracking.</p>
    </section>
  </main>
}
