import { Link } from 'react-router-dom'
import { ArrowRight, Heart } from 'lucide-react'
import { products } from '../data/products'
import { useShop } from '../hooks/useShop'
import { ProductCard } from '../components/product/ProductCard'
import { EmptyState } from '../components/common/EmptyState'
import './WishlistPage.css'

export function WishlistPage() {
  const { wishlist } = useShop()
  const saved = wishlist.map((item) => products.find((product) => product.id === item.id)).filter(Boolean)

  return <section className="wishlist-content wishlist-page">
    <header className="wishlist-heading">
      <div>
        <h1>Wishlist</h1>
        <p>Your saved furniture and décor.</p>
      </div>
      <span className="wishlist-count"><Heart size={16} aria-hidden="true" /> {saved.length} {saved.length === 1 ? 'item' : 'items'}</span>
    </header>
    {saved.length ? <div className="product-grid">
      {saved.map((product, index) => <ProductCard product={product} index={index} key={product.id} />)}
    </div> : <EmptyState icon={<Heart aria-hidden="true" />} title="Your wishlist is empty"
      copy="Save your favorite pieces using the heart on any product."
      action={<Link className="button button-dark" to="/shop">Browse the collection <ArrowRight size={15} /></Link>} />}
  </section>
}
