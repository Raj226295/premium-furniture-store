import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Heart, Minus, PackageCheck, Plus, Truck } from 'lucide-react'
import { products, formatPrice } from '../data/products'
import { useShop } from '../hooks/useShop'
import { ProductCard } from '../components/product/ProductCard'
import { SectionHeading } from '../components/common/SectionHeading'
import { NotFoundPage } from './NotFoundPage'

export function ProductPage() {
  const { id } = useParams()
  const product = products.find((item) => item.id === id)
  const { addToCart, toggleWishlist, isWishlisted } = useShop()
  const [quantity, setQuantity] = useState(1)
  if (!product) return <NotFoundPage />
  return <div className="detail-page"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span>{product.name}</span></div><div className="detail-grid"><div className="detail-image"><img src={product.image} alt={product.name} /><span className="product-tag">{product.tag || 'CONSIDERED DESIGN'}</span></div><div className="detail-copy"><span className="small-label">{product.category.toUpperCase()} · HEARTH & FORM</span><h1>{product.name}</h1><div className="detail-rating"><span>★★★★★</span> {product.rating} <small>illustrative rating</small></div><div className="detail-price">{formatPrice(product.price)} {product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div><p className="detail-description">{product.detail}</p><p className="detail-description muted">Natural textures, considered proportions, and a finish that fits right in. Made to be used, and enjoyed, every day.</p><div className="quantity-row"><span>Quantity</span><div className="quantity-control"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity"><Minus size={14} /></button><span>{quantity}</span><button onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity"><Plus size={14} /></button></div></div><button className="button button-dark detail-add" onClick={() => addToCart(product, quantity)}>Add to bag · {formatPrice(product.price * quantity)} <ArrowRight size={16} /></button><button className="wishlist-action" onClick={() => toggleWishlist(product)}><Heart size={16} fill={isWishlisted(product.id) ? 'currentColor' : 'none'} /> {isWishlisted(product.id) ? 'Saved to your wishlist' : 'Save to wishlist'}</button><div className="detail-perks"><p><Truck size={16} /> Delivery details are illustrative for this demo</p><p><PackageCheck size={16} /> Easy returns · demo policy</p></div><p className="demo-caption">Product details, price, rating, and delivery are sample storefront content.</p></div></div><section className="content-section you-may-like"><SectionHeading title="Make yourself at home" copy="A few other pieces we think you'll like." /><div className="product-grid">{products.filter((item) => item.id !== id).slice(0, 4).map((item, i) => <ProductCard product={item} key={item.id} index={i} />)}</div></section></div>
}
