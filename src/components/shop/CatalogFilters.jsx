import { useState } from 'react'
import { ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { facetKeys, facetOptions } from '../../data/productFacets'
import { productCollections } from '../../data/productCollections'
import { formatPrice, products } from '../../data/products'
import './CatalogFilters.css'

const categories = [...new Set(products.map((product) => product.category))]
const labels = { material: 'Material', size: 'Size', finish: 'Finish', storageType: 'Storage type', style: 'Style' }
const filterKeys = ['category', 'collection', 'min', 'max', 'sale', 'storage', ...facetKeys]

function FilterGroup({ title, initiallyOpen = false, children }) {
  const [open, setOpen] = useState(initiallyOpen)
  return <div className={`catalog-filter-group ${open ? 'is-open' : ''}`}>
    <button className="catalog-filter-group-heading" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
      {title}<ChevronDown size={17} />
    </button>
    <div className="catalog-filter-group-panel" inert={!open}>
      <div className="catalog-filter-group-inner">{children}</div>
    </div>
  </div>
}

function PriceSlider({ params, updateParams }) {
  const selectedCategory = params.get('category')
  const selectedCollection = params.get('collection')
  const collection = productCollections.find((item) => item.id === selectedCollection)
  const relevant = products.filter((product) =>
    (!selectedCategory || product.category === selectedCategory) &&
    (!selectedCollection || collection?.productIds.includes(product.id)))
  const prices = (relevant.length ? relevant : products).map((product) => product.price)
  const low = Math.floor(Math.min(...prices) / 1000) * 1000
  const high = Math.max(low + 1000, Math.ceil(Math.max(...prices) / 1000) * 1000)
  const [minimum, setMinimum] = useState(Math.max(low, Math.min(high, Number(params.get('min') ?? low))))
  const [maximum, setMaximum] = useState(Math.max(low, Math.min(high, Number(params.get('max') ?? high))))
  const percent = (value) => (value - low) / (high - low) * 100
  const apply = () => updateParams((next) => {
    if (minimum > low) next.set('min', String(minimum)); else next.delete('min')
    if (maximum < high) next.set('max', String(maximum)); else next.delete('max')
  })
  const reset = () => {
    setMinimum(low)
    setMaximum(high)
    updateParams((next) => { next.delete('min'); next.delete('max') })
  }
  return <div className="catalog-price-slider">
    <div className="catalog-price-values"><span>{formatPrice(minimum)}</span><span>{formatPrice(maximum)}</span></div>
    <div className="catalog-range" style={{ '--range-start': `${percent(minimum)}%`, '--range-end': `${percent(maximum)}%` }}>
      <div className="catalog-range-track" />
      <input type="range" min={low} max={high} step={1000} value={minimum} aria-label="Minimum price"
        onChange={(event) => setMinimum(Math.min(Number(event.target.value), maximum))} />
      <input type="range" min={low} max={high} step={1000} value={maximum} aria-label="Maximum price"
        onChange={(event) => setMaximum(Math.max(Number(event.target.value), minimum))} />
    </div>
    <div className="catalog-price-actions">
      <button type="button" onClick={apply}>Apply</button>
      {(minimum !== low || maximum !== high || params.has('min') || params.has('max')) &&
        <button type="button" onClick={reset}>Reset</button>}
    </div>
  </div>
}

export function CatalogFilters({ params, updateParams, sort, onSortChange }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const activeCount = filterKeys.reduce((count, key) => count + params.getAll(key).length, 0)
  const setSingle = (key, value) => updateParams((next) => {
    if (value) next.set(key, value)
    else next.delete(key)
    if (key === 'category') next.delete('collection')
    if (key === 'collection') next.delete('category')
    if (key === 'category' || key === 'collection') { next.delete('min'); next.delete('max') }
  })
  const toggleFacet = (key, value) => updateParams((next) => {
    const values = next.getAll(key)
    next.delete(key)
    const updated = values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
    updated.forEach((item) => next.append(key, item))
  })
  const clear = () => updateParams((next) => filterKeys.forEach((key) => next.delete(key)))

  return <aside className="catalog-filters">
    <button className="catalog-filter-mobile-toggle" type="button" aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>
      <SlidersHorizontal size={17} /> Filters {activeCount > 0 && `(${activeCount})`} <ChevronDown size={16} />
    </button>
    <div className={`catalog-filter-panel ${mobileOpen ? 'is-open' : ''}`}>
      <div className="catalog-filter-heading"><h2><SlidersHorizontal size={18} /> Filters</h2>
        {activeCount > 0 && <button type="button" onClick={clear}><RotateCcw size={13} /> Clear</button>}
      </div>
      <FilterGroup title="Sort by">
        <label className="catalog-sort-control" htmlFor="sort-products">Sort products
          <select id="sort-products" value={sort} onChange={(event) => onSortChange(event.target.value)}>
            <option value="featured">Featured</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="rating">Top rated</option>
            <option value="newest">Newest</option>
          </select>
        </label>
      </FilterGroup>
      <FilterGroup title="Price range" initiallyOpen>
        <PriceSlider key={`${params.get('category')}-${params.get('collection')}-${params.get('min')}-${params.get('max')}`}
          params={params} updateParams={updateParams} />
      </FilterGroup>
      <FilterGroup title="Room & category" initiallyOpen>
        <div className="catalog-filter-options">
          {['All pieces', ...categories].map((name) => <label key={name}>
            <input type="radio" name="catalog-category" checked={!params.get('collection') && (params.get('category') || 'All pieces') === name}
              onChange={() => setSingle('category', name === 'All pieces' ? '' : name)} />{name}
          </label>)}
        </div>
      </FilterGroup>
      <FilterGroup title="Furniture type">
        <div className="catalog-filter-options">
          <label><input type="radio" name="catalog-type" checked={!params.get('collection')} onChange={() => setSingle('collection', '')} />All types</label>
          {productCollections.map((item) => <label key={item.id}><input type="radio" name="catalog-type"
            checked={params.get('collection') === item.id} onChange={() => setSingle('collection', item.id)} />{item.name}</label>)}
        </div>
      </FilterGroup>
      {facetKeys.filter((key) => facetOptions[key].length).map((key) => <FilterGroup title={labels[key]} key={key}>
        <div className="catalog-filter-options">
          {facetOptions[key].map((value) => <label key={value}><input type="checkbox" checked={params.getAll(key).includes(value)}
            onChange={() => toggleFacet(key, value)} />{value}</label>)}
        </div>
      </FilterGroup>)}
    </div>
  </aside>
}
