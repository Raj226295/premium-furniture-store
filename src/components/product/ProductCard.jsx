import { motion } from 'framer-motion'
import { Heart, ShoppingCart, Star } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { formatPrice } from '../../data/products'
import { useShop } from '../../hooks/useShop'

export function ProductCard({ product, index = 0 }) {
  const { addToCart, toggleWishlist, isWishlisted } = useShop()
  const navigate = useNavigate()
  const saved = isWishlisted(product.id)
  const discountPercent = product.oldPrice > product.price
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0
  const buyNow = () => {
    addToCart(product)
    navigate('/checkout')
  }
  return <motion.article className="product-card" initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.24) }}>
    <div className="product-photo"><Link to={`/product/${product.id}`} aria-label={`View ${product.name}`}><img src={product.image} alt={product.name} loading="lazy" /></Link>{discountPercent > 0 ? <span className="sale-badge" aria-label={`Sale, ${discountPercent}% off`}><span>SALE</span><small>-{discountPercent}%</small></span> : product.tag && <span className="product-tag">{product.tag}</span>}<button className={`save-button ${saved ? 'is-saved' : ''}`} aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} onClick={() => toggleWishlist(product)}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button></div>
    <div className="product-info"><div><Link className="product-name" to={`/product/${product.id}`}>{product.name}</Link><span className="product-category">{product.category}</span></div><div className="product-price">{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}<span>{formatPrice(product.price)}</span></div><p className="product-description">{product.detail}</p><div className="rating"><Star size={12} fill="currentColor" /> {product.rating} <span>· demo rating</span></div><div className="product-actions"><button className="product-buy-now" onClick={buyNow}>Buy Now</button><button className="product-add" onClick={() => addToCart(product)}><ShoppingCart size={14} aria-hidden="true" /> Add to bag</button></div></div>
  </motion.article>
}
