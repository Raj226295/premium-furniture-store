import { motion, useReducedMotion, useAnimationControls } from 'framer-motion'
import { useRef } from 'react'
import { Heart, ShoppingCart, Star } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { formatPrice } from '../../data/products'
import { useShop } from '../../hooks/useShop'

export function ProductCard({ product, index = 0, liftOnHover = false }) {
  const reduceMotion = useReducedMotion()
  const { addToCart, toggleWishlist, isWishlisted, profile } = useShop()
  const navigate = useNavigate()
  const location = useLocation()
  const heartControls = useAnimationControls()
  const clickLock = useRef(false)
  const saved = isWishlisted(product.id)
  const discountPercent = product.oldPrice > product.price
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0
  const buyNow = () => {
    const checkoutState = {
      buyNowItem: { id: product.id, quantity: 1, unitPrice: product.price },
      backTo: location.pathname + location.search,
      backLabel: 'Back to shopping',
    }
    if (!profile) {
      navigate('/login', { state: { returnTo: '/checkout', returnState: checkoutState } })
      return
    }
    navigate('/checkout', { state: checkoutState })
  }
  const handleWishlist = async () => {
    if (clickLock.current) return
    clickLock.current = true
    toggleWishlist(product)
    if (!reduceMotion) {
      await heartControls.start({ scale: [1, 1.55, 0.82, 1.2, 1], rotate: [0, -12, 8, -4, 0], transition: { duration: 0.58, ease: 'easeOut' } })
    }
    clickLock.current = false
  }
  return <motion.article className="product-card" initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.975, filter: 'blur(10px)' }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }} whileHover={reduceMotion ? undefined : { y: liftOnHover ? -10 : -3, scale: liftOnHover ? 1 : 1.015, boxShadow: liftOnHover ? '0 20px 36px rgba(39,49,42,.22)' : '0 14px 30px rgba(39,49,42,.16)', transition: { duration: 0.3, ease: 'easeOut' } }} whileTap={reduceMotion ? undefined : { scale: 0.99 }} viewport={{ once: true, amount: 0.12, margin: '0px 0px -8% 0px' }} transition={{ opacity: { duration: 0.65, delay: Math.min(index % 4 * 0.11, 0.33), ease: 'easeOut' }, y: { duration: 0.65, delay: Math.min(index % 4 * 0.11, 0.33), ease: [0.22, 0.8, 0.24, 1] }, scale: { duration: 0.65, delay: Math.min(index % 4 * 0.11, 0.33), ease: [0.22, 0.8, 0.24, 1] }, filter: { duration: 0.7, delay: Math.min(index % 4 * 0.11, 0.33), ease: 'easeOut' } }}>
    <div className="product-photo"><Link to={`/product/${product.id}`} aria-label={`View ${product.name}`}><img src={product.image} alt={product.name} loading="lazy" /></Link>{discountPercent > 0 ? <span className="sale-badge" aria-label={`Sale, ${discountPercent}% off`}><span>SALE</span><small>-{discountPercent}%</small></span> : product.tag && <span className="product-tag">{product.tag}</span>}<motion.button type="button" className={`save-button ${saved ? 'is-saved' : ''}`} aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} aria-pressed={saved} onClick={handleWishlist} whileHover={reduceMotion ? undefined : { scale: 1.1 }} whileTap={reduceMotion ? undefined : { scale: 0.88 }} animate={heartControls}><motion.span className="heart-pulse" key={saved ? 'saved' : 'unsaved'} initial={{ scale: 0.45, opacity: 0 }} animate={{ scale: [0.45, 1.9], opacity: [0.5, 0] }} transition={{ duration: 0.5 }} /><Heart size={17} fill={saved ? 'currentColor' : 'none'} className={saved ? 'heart-glow' : ''} /></motion.button></div>
    <div className="product-info"><div><Link className="product-name" to={`/product/${product.id}`}>{product.name}</Link><span className="product-category">{product.category}</span></div><div className="product-price">{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}<span>{formatPrice(product.price)}</span></div><p className="product-description">{product.detail}</p><div className="rating"><Star size={12} fill="currentColor" /> {product.rating} <span>· demo rating</span></div><div className="product-actions"><button className="product-buy-now" onClick={buyNow}>Buy Now</button><button className="product-add" onClick={() => addToCart(product)}><ShoppingCart size={14} aria-hidden="true" /> Add to bag</button></div></div>
  </motion.article>
}
