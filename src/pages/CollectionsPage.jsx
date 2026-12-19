import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, ChevronDown, Search, X } from 'lucide-react'
import { products } from '../data/products'
import { getProductCollection, productCollections } from '../data/productCollections'
import { ProductCard } from '../components/product/ProductCard'

export function CollectionsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const category = searchParams.get('category') || 'All pieces'
  const collectionId = searchParams.get('collection') || ''
  const selectedCollection = productCollections.find((collection) => collection.id === collectionId)
  const [sort, setSort] = useState('featured')
  const [visibleCount, setVisibleCount] = useState(9)
  const filtered = useMemo(() => {
    let list = products.filter((product) => {
      const matchesSearch = `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase())
      const matchesCategory = category === 'All pieces' || product.category === category
      const matchesCollection = !collectionId || getProductCollection(product)?.id === collectionId
      return matchesSearch && matchesCategory && matchesCollection
    })
    if (sort === 'price-low') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-high') list = [...list].sort((a, b) => b.price - a.price)
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating)
    if (sort === 'newest') list = [...list].reverse()
    return list
  }, [query, category, collectionId, sort])
  useEffect(() => setVisibleCount(9), [query, category, collectionId])
  const selectCategory = (name) => setSearchParams((current) => {
    if (name === 'All pieces') current.delete('category')
    else current.set('category', name)
    current.delete('collection')
    return current
  })
  const clearCollection = () => setSearchParams((current) => { current.delete('collection'); return current })
  return <section className="shop-content">
    {selectedCollection && <div className="shop-collection-notice"><span>Browsing <strong>{selectedCollection.name}</strong></span><button type="button" onClick={clearCollection}>Clear collection <X size={14}/></button></div>}
    <div className="shop-toolbar"><div className="shop-search"><Search size={17}/><input value={query} onChange={(event) => setSearchParams((current) => { if (event.target.value) current.set('q', event.target.value); else current.delete('q'); return current }, { replace: true })} placeholder="Find something lovely" aria-label="Search products"/>{query && <button onClick={() => setSearchParams((current) => { current.delete('q'); return current }, { replace: true })} aria-label="Clear search">×</button>}</div><div className="shop-sort"><label htmlFor="sort-products">Sort by</label><select id="sort-products" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured</option><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select><ChevronDown size={14}/></div></div>
    <div className="shop-layout"><aside className="shop-filters"><span className="filter-title">Browse by</span>{['All pieces', ...new Set(products.map((product) => product.category))].map((name) => <button className={!collectionId && category === name ? 'active' : ''} key={name} onClick={() => selectCategory(name)}>{name}<span>{name === 'All pieces' ? products.length : products.filter((product) => product.category === name).length}</span></button>)}<div className="filter-note">A thoughtful collection, added to slowly.</div></aside>
      <div className="shop-results">{filtered.length ? <><div className="product-grid shop-grid">{filtered.slice(0, visibleCount).map((product, index) => <ProductCard product={product} index={index} key={product.id}/>)}</div>{filtered.length > visibleCount && <button className="shop-view-more" type="button" onClick={() => setVisibleCount(filtered.length)}>View More <ChevronDown size={17}/></button>}</> : <div className="empty-results"><div className="empty-icon"><Search/></div><h2>Nothing quite like that yet.</h2><p>Try a different word or browse all of our pieces.</p><button className="button button-dark" onClick={() => { setSearchParams({}); }}>See all pieces <ArrowRight size={15}/></button></div>}</div>
    </div>
  </section>
}
