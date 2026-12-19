import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, PackageCheck } from 'lucide-react'
import { useShop } from '../hooks/useShop'
import { readOrders } from '../data/orderHistory'

export function TrackOrderPage() {
  const { profile } = useShop()
  const [number, setNumber] = useState('')
  const [result, setResult] = useState(null)

  function track(event) {
    event.preventDefault()
    const match = readOrders(profile).find((order) => order.id.toLowerCase() === number.trim().toLowerCase())
    setResult(match || false)
  }

  return <section className="track-section">
    <div className="track-panel">
      <div className="track-icon"><PackageCheck /></div>
      <h1>Track an order</h1>
      <p>Enter the order number from your saved demo checkout.</p>
      <form onSubmit={track}>
        <label className="sr-only" htmlFor="order-number">Order number</label>
        <input id="order-number" value={number} onChange={(event) => { setNumber(event.target.value); setResult(null) }} required placeholder="Order number" />
        <button className="button button-dark">Track order <ArrowRight size={15} /></button>
      </form>
      {result !== null && <div className="tracking-result" role="status"><div>
        <h3>{result ? result.status : 'Order not found'}</h3>
        <p>{result ? `${result.id} · Saved on this device` : 'Check the number and try again on the device used for checkout.'}</p>
      </div></div>}
      <Link className="button button-outline" to="/orders">Open My Orders <ArrowRight size={15} /></Link>
    </div>
  </section>
}
