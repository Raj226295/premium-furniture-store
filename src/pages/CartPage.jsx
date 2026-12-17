import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Heart, Home, LockKeyhole, Minus, PackageCheck, Plus, ShieldCheck, ShoppingBag, Trash2, Truck } from 'lucide-react'
import { products, formatPrice } from '../data/products'
import { useShop } from '../hooks/useShop'
import { EmptyState } from '../components/common/EmptyState'

export function CartPage() {
  const { cart, updateQuantity, removeFromCart, toggleWishlist, isWishlisted } = useShop()
  const lines = cart.map((line) => ({ ...line, product: products.find((product) => product.id === line.id) })).filter((line) => line.product)
  const [selected, setSelected] = useState(() => new Set(cart.map((line) => line.id)))
  useEffect(() => setSelected(new Set(cart.map((line) => line.id))), [cart])
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  const allSelected = lines.length > 0 && lines.every(({ id }) => selected.has(id))
  const toggleSelected = (id) => setSelected((current) => {
    const next = new Set(current)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  })
  const removeSelected = () => lines.filter(({ id }) => selected.has(id)).forEach(({ id }) => removeFromCart(id))
  const saveForLater = (product) => {
    if (!isWishlisted(product.id)) toggleWishlist(product)
    removeFromCart(product.id)
  }

  return <main className="bag-page">
    <div className="bag-breadcrumb"><Link to="/"><Home size={15} /> Home</Link><span>/</span><span>Shopping Bag</span></div>
    <header className="bag-heading"><ShoppingBag aria-hidden="true" /><h1>My Bag <span>({lines.length})</span></h1></header>
    {lines.length ? <>
      <div className="bag-layout">
        <section className="bag-items-panel" aria-label="Items in your bag">
          <div className="bag-item-list">
            {lines.map(({ id, product, quantity }) => <article className="bag-item" key={id}>
              <label className="bag-select"><input type="checkbox" checked={selected.has(id)} onChange={() => toggleSelected(id)} aria-label={`Select ${product.name}`} /><span><Check /></span></label>
              <Link className="bag-item-image" to={`/product/${product.id}`}><img src={product.image} alt={product.name} /></Link>
              <div className="bag-item-info"><Link className="bag-item-title" to={`/product/${product.id}`}>{product.name}</Link><span className="bag-item-category">{product.category}</span><span className="bag-item-stock"><i /> In stock</span></div>
              <div className="bag-item-quantity"><div className="bag-quantity-control"><button onClick={() => updateQuantity(id, quantity - 1)} aria-label={`Decrease ${product.name} quantity`}><Minus size={15} /></button><span>{quantity}</span><button onClick={() => updateQuantity(id, quantity + 1)} aria-label={`Increase ${product.name} quantity`}><Plus size={15} /></button></div><span className="bag-unit-price">{formatPrice(product.price)} each</span></div>
              <div className="bag-item-total"><strong>{formatPrice(product.price * quantity)}</strong><button className="bag-remove" onClick={() => removeFromCart(id)} aria-label={`Remove ${product.name}`}><Trash2 size={18} /></button><button className="bag-save" onClick={() => saveForLater(product)}><Heart size={15} fill={isWishlisted(id) ? 'currentColor' : 'none'} /> Save for later</button></div>
            </article>)}
          </div>
          <div className="bag-list-footer"><label className="bag-select-all"><input type="checkbox" checked={allSelected} onChange={(event) => setSelected(event.target.checked ? new Set(lines.map(({ id }) => id)) : new Set())} /><span><Check /></span>Select all</label><button className="bag-remove-selected" onClick={removeSelected} disabled={!selected.size}><Trash2 size={16} /> Remove selected</button><Link className="bag-continue" to="/shop"><ArrowLeft size={16} /> Continue shopping</Link></div>
        </section>

        <aside className="bag-summary">
          <span className="bag-summary-label">YOUR ORDER</span><h2>Order Summary</h2>
          <div className="bag-summary-row"><span>Subtotal ({lines.reduce((count, line) => count + line.quantity, 0)} items)</span><strong>{formatPrice(subtotal)}</strong></div>
          <div className="bag-summary-row bag-delivery-row"><span>Delivery</span><strong>Calculated at checkout</strong></div>
          <div className="bag-summary-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div>
          <p className="bag-summary-note">Shipping and any applicable taxes are confirmed at checkout.</p>
          <Link to="/checkout" className="bag-checkout"><LockKeyhole size={18} /> Proceed to Checkout <ArrowRight size={18} /></Link>
          <div className="bag-safe-note"><ShieldCheck size={19} /><span>Secure checkout</span></div>
        </aside>
      </div>
      <section className="bag-benefits" aria-label="Shopping benefits"><div><Truck /><p><strong>Free Delivery</strong><span>On eligible orders</span></p></div><div><ShieldCheck /><p><strong>Thoughtful Quality</strong><span>Considered furniture for home</span></p></div><div><PackageCheck /><p><strong>Easy Returns</strong><span>See our support page for details</span></p></div><div><Heart /><p><strong>Here to Help</strong><span>We’re happy to assist</span></p></div></section>
    </> : <div className="bag-empty"><EmptyState icon={<div className="empty-icon"><ShoppingBag /></div>} title="Your bag is empty" copy="Find a piece that feels right at home." action={<Link className="button button-dark" to="/shop">Explore the collection <ArrowRight size={15} /></Link>} /></div>}
  </main>
}
