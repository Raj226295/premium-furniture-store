import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Banknote, CalendarDays, Check, CircleCheck, Clipboard, CreditCard, Landmark, LockKeyhole, MapPin, PackageCheck, ShoppingBag, Smartphone, Truck, UserRound, WalletCards, X, Zap } from 'lucide-react'
import { products, formatPrice } from '../data/products'
import { useShop } from '../hooks/useShop'
import { FormField } from '../components/common/FormField'
import { EmptyState } from '../components/common/EmptyState'
import { PaymentDetails } from '../components/forms/PaymentDetails'
import { saveOrder } from '../data/orderHistory'
import { api } from '../lib/api'

const formatAddress = ({ street, landmark, city, postalCode, state }) => [street, landmark && `Near ${landmark}`, [city, postalCode].filter(Boolean).join(' - '), state].filter(Boolean).join(', ')
const guestAddressKey = 'sajawat-guest-addresses'
const readGuestAddresses = () => {
  try { return JSON.parse(localStorage.getItem(guestAddressKey) || '[]') } catch { return [] }
}
const starterAddresses = [
  { id: 'home', label: 'Home', recipient: 'Customer', street: 'Gulabbagh', landmark: 'Sanoli Chowk', city: 'Purnia', state: 'Bihar', postalCode: '854301', address: 'Gulabbagh, Near Sanoli Chowk, Purnia - 854301, Bihar' },
  { id: 'work', label: 'Work', recipient: 'Customer', street: 'Bhatta Bazar', landmark: '', city: 'Purnia', state: 'Bihar', postalCode: '854301', address: 'Bhatta Bazar, Purnia - 854301, Bihar' },
]

export function CheckoutPage() {
  const { cart, clearCart, profile, updateProfile } = useShop()
  const location = useLocation()
  const navigate = useNavigate()
  const [complete, setComplete] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')
  const [placedOrder, setPlacedOrder] = useState(null)
  const [copiedOrderId, setCopiedOrderId] = useState(false)
  const [addressType, setAddressType] = useState(() => profile ? profile.defaultAddressId || profile.addresses?.[0]?.id || '' : 'home')
  const [editingAddress, setEditingAddress] = useState(null)
  const [savedAddresses, setSavedAddresses] = useState(() => profile
    ? profile.addresses || []
    : (readGuestAddresses().length ? readGuestAddresses() : starterAddresses))
  const [delivery, setDelivery] = useState('standard')
  const [payment, setPayment] = useState('upi')
  const buyNowItem = location.state?.buyNowItem
  const checkoutLines = buyNowItem ? [buyNowItem] : cart
  const items = checkoutLines.map((item) => ({ ...item, lineKey: item.cartKey || item.id, product: products.find((product) => product.id === item.id) })).filter((item) => item.product)
  const subtotal = items.reduce((sum, item) => sum + (item.unitPrice ?? item.product.price) * item.quantity, 0)
  const deliveryFee = delivery === 'express' ? 999 : 0
  const handlingFee = payment === 'cod' ? 49 : 0
  const payableTotal = subtotal + deliveryFee + handlingFee
  const openAddressEditor = (id) => setEditingAddress(id)
  const saveAddress = () => {
    const modal = document.querySelector('.checkout-address-modal')
    const invalidField = modal?.querySelector('input[required]:invalid')
    if (invalidField) { invalidField.reportValidity(); return }
    const values = Object.fromEntries([...modal.querySelectorAll('input[name]')].map((input) => [input.name, input.value]))
    const id = editingAddress === 'new' ? `address-${Date.now()}` : editingAddress
    const updated = { ...savedAddresses.find((entry) => entry.id === id), id, ...values, address: formatAddress(values) }
    const addresses = editingAddress === 'new' ? [...savedAddresses, updated] : savedAddresses.map((entry) => entry.id === id ? updated : entry)
    setSavedAddresses(addresses)
    if (profile) updateProfile({ addresses })
    else { try { localStorage.setItem(guestAddressKey, JSON.stringify(addresses)) } catch { /* Keep address available for this checkout. */ } }
    setAddressType(id)
    setEditingAddress(null)
  }
  if (complete) {
    const codOrder = placedOrder?.paymentMethod === 'Cash on Delivery'
    const PaymentIcon = payment === 'cod' ? Banknote : payment === 'card' ? CreditCard : payment === 'netbanking' ? Landmark : payment === 'wallet' ? WalletCards : Smartphone
    const paymentTitle = { upi: 'UPI', card: 'Credit / Debit Card', netbanking: 'Net Banking', wallet: 'Wallet', cod: 'Cash on Delivery' }[payment]
    return <section className="order-confirmation">
      <section className="order-confirmation-card">
        <span className="confirmation-success-mark"><Check size={29} strokeWidth={2.5}/></span>
        <span className="small-label">{codOrder ? 'ORDER CONFIRMED' : 'PAYMENT SUCCESSFUL'}</span>
        <h1>{codOrder ? 'Your order is confirmed' : 'Payment successful!'}</h1>
        <p className="confirmation-thanks">Thank you for shopping with Sajawat Niketan.</p>
        <strong className="confirmation-amount">{formatPrice(placedOrder?.total ?? payableTotal)}</strong>
        <button className="confirmation-order-id" type="button" onClick={async () => {
          if (!orderNumber) return
          try { await navigator.clipboard.writeText(orderNumber); setCopiedOrderId(true); window.setTimeout(() => setCopiedOrderId(false), 1800) } catch { setCopiedOrderId(false) }
        }} aria-label={copiedOrderId ? 'Order number copied' : 'Copy order number'}>
          <PackageCheck size={17}/><span>Order ID: <strong>{orderNumber || 'Unavailable'}</strong></span>{copiedOrderId ? <Check size={16}/> : <Clipboard size={15}/>}
        </button>
        <div className="confirmation-meta">
          <div><PaymentIcon/><span><small>Payment method</small><strong>{paymentTitle}</strong></span></div>
          <div><CircleCheck/><span><small>Payment status</small><strong>{codOrder ? 'Pay on delivery' : 'Paid'}</strong></span></div>
          <div><CalendarDays/><span><small>Order date</small><strong>{placedOrder ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(placedOrder.createdAt) : 'Today'}</strong></span></div>
        </div>
        <div className="confirmation-actions">
          <Link to="/shop" className="button button-dark"><ShoppingBag size={17}/> Continue shopping <ArrowRight size={17}/></Link>
          <Link to="/orders" state={{ orderId: orderNumber }} className="button button-outline"><PackageCheck size={17}/> View details</Link>
        </div>
      </section>
    </section>
  }

  return <main className="checkout-page">
    {!items.length ? <><header className="checkout-page-heading"><ShoppingBag /><h1>Checkout</h1></header><div className="checkout-empty"><EmptyState icon={<div className="empty-icon"><PackageCheck /></div>} title="Your bag is empty" copy="Choose a piece to start checkout." action={<Link className="button button-dark" to="/shop">Browse pieces <ArrowRight size={15} /></Link>} /></div></> : <>
      <div className="checkout-back-row"><button type="button" aria-label={location.state?.backLabel || 'Back to bag'} title={location.state?.backLabel || 'Back to bag'} onClick={() => navigate(location.state?.backTo || '/cart')}><ArrowLeft size={19}/></button></div>
      <header className="checkout-page-heading"><LockKeyhole /><h1>Checkout</h1></header>
      <div className="checkout-page-grid">
        <form className="checkout-form checkout-form-card" onSubmit={async (event) => { event.preventDefault(); const formData = new FormData(event.currentTarget); const address = savedAddresses.find((entry) => entry.id === addressType); const order = saveOrder(profile, items, payableTotal, { deliveryFee, handlingFee }, payment, { customer: { name: String(formData.get('customerName') || '').trim(), phone: String(formData.get('customerPhone') || '').trim(), email: String(formData.get('customerEmail') || '').trim() }, deliveryAddress: address?.address || (address ? formatAddress(address) : ''), deliveryPreference: delivery }); if (!order) return; try { await api('/orders', { method: 'POST', body: { ...order, subtotal, deliveryFee, handlingFee } }) } catch (error) { window.alert(`Order could not be saved to the database: ${error.message}`); return } setPlacedOrder(order); setOrderNumber(order.id); setComplete(true); if (!buyNowItem) clearCart() }}>
          <section className="checkout-block">
            <h2><span><UserRound /></span> Contact Details</h2>
            <div className="form-row"><FormField name="customerName" label="Full name" placeholder="Full name" required autoComplete="name" defaultValue={profile?.name || ''} /><FormField name="customerPhone" label="Mobile number" placeholder="Mobile number" type="tel" required autoComplete="tel" defaultValue={profile?.phone || ''} /></div>
            <FormField name="customerEmail" label="Email address" placeholder="you@example.com" type="email" required autoComplete="email" defaultValue={profile?.email || ''} />
          </section>
          <section className="checkout-block">
            <h2><span><MapPin /></span> Delivery Address</h2>
            <div className="checkout-saved-addresses" role="radiogroup" aria-label="Saved delivery addresses">
              {savedAddresses.map((address) => <div key={address.id} className={`checkout-saved-address ${addressType === address.id ? 'is-selected' : ''}`}><label><input type="radio" name="addressType" value={address.id} checked={addressType === address.id} onChange={() => setAddressType(address.id)} /><span className="checkout-radio-dot" /><strong>{address.label}</strong><span>{address.address}</span></label><button type="button" onClick={() => openAddressEditor(address.id)} aria-label={`Edit ${address.label} address`}>↗ <u>Edit</u></button></div>)}
            </div>
            <button type="button" className="checkout-add-address" onClick={() => openAddressEditor('new')}>＋ Add New Address</button>
          </section>
          <section className="checkout-block checkout-delivery-block">
            <h2><span><Truck /></span> Delivery Preferences</h2>
            <div className="checkout-choice-list">{[{value:'standard',title:'Standard Delivery',detail:'5–7 business days',cost:'Free',Icon:Truck},{value:'express',title:'Express Delivery',detail:'2–3 business days',cost:'₹999',Icon:Zap},{value:'scheduled',title:'Schedule Delivery',detail:'Choose a preferred delivery date',cost:'Free',Icon:CalendarDays}].map(({value,title,detail,cost,Icon})=><label key={value} className={`checkout-delivery-option ${delivery===value?'is-selected':''}`}><input type="radio" name="deliveryPreference" value={value} checked={delivery===value} onChange={()=>setDelivery(value)} /><span className="checkout-radio-dot" /><span className="checkout-delivery-icon"><Icon size={20} /></span><span className="checkout-delivery-copy"><strong>{title}</strong><small>{detail}</small>{delivery===value&&value==='scheduled'&&<input aria-label="Preferred delivery date" type="date" required className="checkout-date" />}</span><b>{cost}</b></label>)}</div>
          </section>
          <section className="checkout-block checkout-payment-block">
            <PaymentDetails value={payment} onChange={setPayment} payableTotal={payableTotal} handlingFee={handlingFee}/>
          </section>
          <div className="checkout-form-actions"><button className="checkout-submit" type="submit"><LockKeyhole size={17} /> Place Order <ArrowRight size={17} /></button></div>
        </form>

        <aside className="checkout-summary checkout-summary-card">
          <span className="checkout-summary-kicker">YOUR ORDER</span><h2>Order Summary</h2>
          <div className="checkout-items-list">{items.map(({ id, lineKey, product, quantity, unitPrice, selectedStyle, selectedFinish }) => <div className="checkout-item" key={lineKey}><Link className="checkout-item-image" to={`/product/${id}`}><img src={product.image} alt={product.name} /></Link><span className="checkout-item-copy"><Link to={`/product/${id}`}>{product.name}</Link><small>{[product.category, selectedStyle, selectedFinish, `Qty: ${quantity}`].filter(Boolean).join(' · ')}</small></span><strong>{formatPrice((unitPrice ?? product.price) * quantity)}</strong></div>)}</div>
          <div className="checkout-total-row"><span>Subtotal ({items.reduce((count, item) => count + item.quantity, 0)} items)</span><strong>{formatPrice(subtotal)}</strong></div>
          <div className="checkout-total-row"><span>Delivery</span><strong>{deliveryFee ? formatPrice(deliveryFee) : 'Free'}</strong></div>
          {handlingFee > 0 && <div className="checkout-total-row"><span>COD handling fee</span><strong>{formatPrice(handlingFee)}</strong></div>}
          <div className="checkout-grand-total"><span>Total</span><strong>{formatPrice(payableTotal)}</strong></div>
          <p className="checkout-summary-note">Delivery preference: {delivery==='standard'?'Standard (5–7 days)':delivery==='express'?'Express (2–3 days)':'Scheduled'}. Payment processing is not connected yet.</p>
          <div className="checkout-secure-note"><LockKeyhole size={17} /> Secure checkout</div>
        </aside>
      </div>
      {editingAddress && (() => {
        const address = savedAddresses.find((entry) => entry.id === editingAddress)
        return <div className="checkout-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditingAddress(null) }}><section className="checkout-address-modal" role="dialog" aria-modal="true" aria-labelledby="address-modal-title"><header><div><span className="small-label">DELIVERY ADDRESS</span><h2 id="address-modal-title">{editingAddress === 'new' ? 'Add New Address' : `Edit ${address?.label || 'Address'}`}</h2></div><button type="button" aria-label="Close" onClick={() => setEditingAddress(null)}><X size={20}/></button></header><div className="checkout-address-fields"><div className="form-row"><FormField label="Address label" name="label" placeholder="Home, Work, etc." required defaultValue={address?.label || ''} /><FormField label="Recipient name" name="recipient" placeholder="Full name" required defaultValue={address?.recipient || ''} /></div><FormField label="Street address" name="street" placeholder="House number and street" required autoComplete="street-address" defaultValue={address?.street || ''} /><div className="form-row"><FormField label="City" name="city" placeholder="City" required autoComplete="address-level2" defaultValue={address?.city || ''} /><FormField label="State" name="state" placeholder="State" required autoComplete="address-level1" defaultValue={address?.state || ''} /></div><div className="form-row"><FormField label="Postal code" name="postalCode" placeholder="Postal code" required autoComplete="postal-code" defaultValue={address?.postalCode || ''} /><FormField label="Landmark (optional)" name="landmark" placeholder="Nearby landmark" defaultValue={address?.landmark || ''} /></div><footer><button type="button" onClick={() => setEditingAddress(null)}>Cancel</button><button type="button" className="button button-dark" onClick={saveAddress}>Save Address</button></footer></div></section></div>
      })()}
    </>}
  </main>
}
