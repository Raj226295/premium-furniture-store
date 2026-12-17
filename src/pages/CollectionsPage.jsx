import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, ChevronDown, Search } from 'lucide-react'
import { products } from '../data/products'
import { ProductCard } from '../components/product/ProductCard'

export function CollectionsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [category, setCategory] = useState(searchParams.get('category') || 'All pieces')
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured')
  const [visibleCount, setVisibleCount] = useState(9)
  const filtered = useMemo(() => {
    let list = products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase()) && (category === 'All pieces' || product.category === category))
    if (sort === 'price-low') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-high') list = [...list].sort((a, b) => b.price - a.price)
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating)
    if (sort === 'newest') list = [...list].reverse()
    return list
  }, [query, category, sort])
  useEffect(() => setVisibleCount(9), [query, category])
  const visibleProducts = filtered.slice(0, visibleCount)
  return <section className="shop-content"><div className="shop-toolbar"><div className="shop-search"><Search size={17} /><input value={query} onChange={(e) => setSearchParams((current) => { if (e.target.value) current.set('q', e.target.value); else current.delete('q'); return current }, { replace: true })} placeholder="Find something lovely" aria-label="Search products" />{query && <button onClick={() => setSearchParams((current) => { current.delete('q'); return current }, { replace: true })} aria-label="Clear search">×</button>}</div><div className="shop-sort"><label htmlFor="sort-products">Sort by</label><select id="sort-products" value={sort} onChange={(e) => setSort(e.target.value)}><option value="featured">Featured</option><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select><ChevronDown size={14} /></div></div><div className="shop-layout"><aside className="shop-filters"><span className="filter-title">Browse by</span>{['All pieces', ...new Set(products.map((p) => p.category))].map((name) => <button className={category === name ? 'active' : ''} key={name} onClick={() => setCategory(name)}>{name}<span>{name === 'All pieces' ? products.length : products.filter((p) => p.category === name).length}</span></button>)}<div className="filter-note">A thoughtful collection, added to slowly.</div></aside><div className="shop-results">{filtered.length ? <><div className="product-grid shop-grid">{visibleProducts.map((product, i) => <ProductCard product={product} index={i} key={product.id} />)}</div>{filtered.length > visibleCount && <button className="shop-view-more" type="button" onClick={() => setVisibleCount(filtered.length)}>View More <ChevronDown size={17} /></button>}</> : <div className="empty-results"><div className="empty-icon"><Search /></div><h2>Nothing quite like that yet.</h2><p>Try a different word or browse all of our pieces.</p><button className="button button-dark" onClick={() => { setSearchParams((current) => { current.delete('q'); return current }, { replace: true }); setCategory('All pieces') }}>See all pieces <ArrowRight size={15} /></button></div>}</div></div></section>
}

