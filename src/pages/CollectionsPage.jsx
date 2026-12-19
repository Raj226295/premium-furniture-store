import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { products } from '../data/products'
import { getProductCollection } from '../data/productCollections'
import { facetKeys, getProductFacets } from '../data/productFacets'
import { ProductCard } from '../components/product/ProductCard'
import { CatalogFilters } from '../components/shop/CatalogFilters'
import './CollectionsPage.css'

const catalog = products.map((product) => ({ product, facets: getProductFacets(product) }))

export function CollectionsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [sort, setSort] = useState('featured')
  const [visibleCount, setVisibleCount] = useState(12)
  const updateParams = (change) => setSearchParams((current) => {
    const next = new URLSearchParams(current)
    change(next)
    return next
  })

  const filtered = useMemo(() => {
    const category = searchParams.get('category')
    const collection = searchParams.get('collection')
    const min = searchParams.get('min')
    const max = searchParams.get('max')
    const selectedFacets = Object.fromEntries(facetKeys.map((key) => [key, searchParams.getAll(key)]))
    const list = catalog.filter(({ product, facets }) => {
      if (query && !`${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase())) return false
      if (category && product.category !== category) return false
      if (collection && getProductCollection(product)?.id !== collection) return false
      if (min !== null && product.price < Number(min)) return false
      if (max !== null && product.price > Number(max)) return false
      if (searchParams.get('sale') === '1' && !facets.sale) return false
      if (searchParams.get('storage') === '1' && !facets.storage) return false
      return facetKeys.every((key) => !selectedFacets[key].length || selectedFacets[key].some((value) => facets[key].includes(value)))
    }).map(({ product }) => product)
    if (sort === 'price-low') list.sort((a, b) => a.price - b.price)
    if (sort === 'price-high') list.sort((a, b) => b.price - a.price)
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating)
    if (sort === 'newest') list.reverse()
    return list
  }, [searchParams, query, sort])

  useEffect(() => setVisibleCount(12), [searchParams])

  return <section className="shop-content catalog-page">
    <div className="shop-layout">
      <CatalogFilters params={searchParams} updateParams={updateParams} sort={sort} onSortChange={setSort} />
      <div className="shop-results">
        <div className="catalog-result-count">{filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}</div>
        {filtered.length ? <>
          <div className="product-grid shop-grid">{filtered.slice(0, visibleCount).map((product, index) =>
            <ProductCard product={product} index={index} key={product.id} />)}</div>
          {filtered.length > visibleCount && <button className="shop-view-more" type="button" onClick={() => setVisibleCount(filtered.length)}>View more <ChevronDown size={17} /></button>}
        </> : <div className="empty-results"><h2>No matching products</h2>
          <button className="button button-dark" type="button" onClick={() => setSearchParams({})}>Clear filters <ArrowRight size={15} /></button>
        </div>}
      </div>
    </div>
  </section>
}
