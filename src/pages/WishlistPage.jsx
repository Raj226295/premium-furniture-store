import { Link } from 'react-router-dom'
import { ArrowRight, Heart } from 'lucide-react'
import { products } from '../data/products'
import { useShop } from '../hooks/useShop'
import { ProductCard } from '../components/product/ProductCard'
import { PageIntro } from '../components/common/PageIntro'
import { EmptyState } from '../components/common/EmptyState'

export function WishlistPage() { const { wishlist } = useShop(); const saved = wishlist.map((item) => products.find((product) => product.id === item.id)).filter(Boolean); return <><PageIntro eyebrow="SAVED FOR LATER" title={<>A few things<br /><em>you love.</em></>} copy="Keep the pieces you are still thinking about close by." /><section className="wishlist-content">{saved.length ? <div className="product-grid">{saved.map((product, i) => <ProductCard product={product} index={i} key={product.id} />)}</div> : <EmptyState icon={<Heart />} title="No favorites just yet." copy="Save the pieces you love and find them here whenever you like." action={<Link className="button button-dark" to="/shop">Browse the collection <ArrowRight size={15} /></Link>} />}</section></> }
