import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Heart, Layers3, LockKeyhole, Minus, PackageCheck, Plus, Share2, ShieldCheck, ShoppingCart, Truck, X } from 'lucide-react'
import { products, formatPrice } from '../data/products'
import { useShop } from '../hooks/useShop'
import { ProductCard } from '../components/product/ProductCard'
import { NotFoundPage } from './NotFoundPage'

const finishes = [
  { name: 'Forest Green', color: '#1c5145' },
  { name: 'Natural Linen', color: '#d6d0c0' },
  { name: 'Pebble Grey', color: '#999b98' },
  { name: 'Midnight Blue', color: '#243746' },
  { name: 'Oxblood', color: '#702c32' },
  { name: 'Ochre', color: '#c88b28' },
]

const productTabs = ['Details', 'Specifications', 'Dimensions', 'Care & Maintenance', 'Reviews & Ratings', 'FAQs']

export function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const product = products.find((item) => item.id === id)
  const { addToCart, toggleWishlist, isWishlisted } = useShop()
  const [quantity, setQuantity] = useState(1)
  const [finish, setFinish] = useState(finishes[0])
  const [style, setStyle] = useState('')
  const [activeTab, setActiveTab] = useState('Details')
  const [zoomOpen, setZoomOpen] = useState(false)
  const [fabricModalOpen, setFabricModalOpen] = useState(false)
  const [added, setAdded] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const touchStartX = useRef(null)
  const gallery = product?.gallery?.length ? product.gallery : [product?.image].filter(Boolean)

  useEffect(() => {
    setActiveImage(0)
    setStyle(product?.variants?.find((variant) => variant.id === '3-seater')?.id || product?.variants?.[0]?.id || '')
    setFinish(finishes[0])
    setZoomOpen(false)
  }, [id])

  useEffect(() => {
    if (!zoomOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setZoomOpen(false)
      if (event.key === 'ArrowRight') setActiveImage((index) => (index + 1) % gallery.length)
      if (event.key === 'ArrowLeft') setActiveImage((index) => (index - 1 + gallery.length) % gallery.length)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [zoomOpen, gallery.length])

  useEffect(() => {
    if (!fabricModalOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setFabricModalOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [fabricModalOpen])

  if (!product) return <NotFoundPage />

  const related = products.filter((item) => item.id !== id)
  const selectedVariant = product.variants?.find((variant) => variant.id === style)
  const selectedPrice = selectedVariant?.price ?? product.price
  const selectedOldPrice = selectedVariant?.oldPrice
  const salePercent = selectedOldPrice ? Math.round((1 - selectedPrice / selectedOldPrice) * 100) : 0
  const wishlisted = isWishlisted(product.id)
  const changeImage = (direction) => setActiveImage((index) => (index + direction + gallery.length) % gallery.length)
  const addProduct = () => {
    addToCart({ ...product, price: selectedPrice, selectedFinish: product.finishOptions?.length ? finish.name : '', selectedStyle: selectedVariant?.label || '' }, quantity)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1800)
  }
  const buyNow = () => {
    addToCart({ ...product, price: selectedPrice, selectedFinish: product.finishOptions?.length ? finish.name : '', selectedStyle: selectedVariant?.label || '' }, quantity)
    navigate('/checkout', { state: { backTo: `/product/${product.id}`, backLabel: 'Back to product' } })
  }
  const returnToPreviousPage = () => window.history.state?.idx > 0 ? navigate(-1) : navigate('/shop')
  const shareProduct = () => {
    if (navigator.share) {
      navigator.share({ title: product.name, url: window.location.href }).catch(() => {})
      return
    }
    navigator.clipboard?.writeText(window.location.href)
  }

  return <div className="detail-page product-detail-page">
    <div className="product-back-row"><button type="button" aria-label={`Back to ${product.category}`} title={`Back to ${product.category}`} onClick={returnToPreviousPage}><ArrowLeft size={19}/></button></div>

    <section className="detail-grid product-detail-grid" aria-label={`${product.name} purchase details`}>
      <div className="product-gallery">
        <div className="product-gallery-thumbs" aria-label="Product images">
          {gallery.map((src, index) => <button key={src} className={`gallery-thumb ${activeImage === index ? 'is-active' : ''}`} type="button" aria-label={`View product image ${index + 1}`} aria-pressed={activeImage === index} onClick={() => setActiveImage(index)}><img src={src} alt="" /></button>)}
        </div>
        <div className="detail-image product-main-image" onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX }} onTouchEnd={(event) => { if (touchStartX.current === null) return; const delta = event.changedTouches[0].clientX - touchStartX.current; if (Math.abs(delta) > 45) changeImage(delta < 0 ? 1 : -1); touchStartX.current = null }}>
          <button className="product-main-image-button" type="button" aria-label={`Open large view of ${product.name}`} onClick={() => setZoomOpen(true)}><img key={gallery[activeImage]} src={gallery[activeImage]} alt={`${product.name}, image ${activeImage + 1}`} /></button>
          <button className={`gallery-wishlist ${wishlisted ? 'is-saved' : ''}`} type="button" aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} aria-pressed={wishlisted} onClick={() => toggleWishlist(product)}><Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} /></button>
          {gallery.length > 1 && <><button className="gallery-arrow gallery-arrow-left" type="button" aria-label="Previous product image" onClick={() => changeImage(-1)}><ChevronLeft size={21}/></button><button className="gallery-arrow gallery-arrow-right" type="button" aria-label="Next product image" onClick={() => changeImage(1)}><ChevronRight size={21}/></button></>}
          <span className="gallery-counter">{String(activeImage + 1).padStart(2, '0')}/{String(gallery.length).padStart(2, '0')}</span>
        </div>
        <div className="gallery-pagination" aria-label={`Image ${activeImage + 1} of ${gallery.length}`}>{gallery.map((src, index) => <i key={src} className={activeImage === index ? 'is-active' : ''}/>)}</div>
      </div>

      <div className="detail-copy product-detail-copy">
        <div className="detail-badges"><span><Check size={11}/> Made to order</span></div>
        <div className="product-title-row"><h1>{product.name}</h1><button type="button" className="product-share-button" onClick={shareProduct} aria-label={`Share ${product.name}`} title="Share product"><Share2 size={17}/></button></div>
        <div className="detail-rating"><span aria-label={`${product.rating} out of 5 stars`}>★★★★★</span><strong>{product.rating}</strong><button type="button" onClick={() => { setActiveTab('Reviews & Ratings'); document.querySelector('.product-information')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>View rating details</button></div>
        <p className="detail-description product-lead">{product.detail}</p>

        <div className="product-price-row"><strong key={selectedPrice}>{formatPrice(selectedPrice)}</strong>{selectedOldPrice && <><del>{formatPrice(selectedOldPrice)}</del><span className="discount-badge">{salePercent}% OFF</span></>}</div>
        <div className="product-price-note">EMI options may be available <span>·</span> Taxes included</div>

        {product.variants?.length > 0 && <fieldset className="product-choice-group"><legend>Choose a size</legend><div className="product-variant-grid">{product.variants.map((variant) => <button key={variant.id} type="button" aria-pressed={style === variant.id} className={`product-variant ${style === variant.id ? 'is-selected' : ''}`} onClick={() => setStyle(variant.id)}><strong>{variant.label}</strong><small>{formatPrice(variant.price)}</small>{style === variant.id && <span className="variant-check" aria-hidden="true"><Check size={11}/></span>}</button>)}</div></fieldset>}

        {product.finishOptions?.length > 0 && <><div className="product-finish-heading"><div><strong>Finish &amp; colour</strong><span> — {finish.name}</span></div><button className="fabric-details-button" type="button" onClick={() => setFabricModalOpen(true)}><span className="fabric-button-icon"><Layers3 size={17}/></span><span>View Fabric Details</span></button></div>
        <div className="product-finish-options" role="group" aria-label="Choose a finish">{finishes.filter((option) => product.finishOptions.includes(option.name)).map((option) => <button key={option.name} type="button" title={option.name} className={`finish-swatch ${finish.name === option.name ? 'is-selected' : ''}`} style={{ '--swatch': option.color }} aria-label={option.name} aria-pressed={finish.name === option.name} onClick={() => { setFinish(option); const matchingImage = product.finishImages?.[option.name]; const matchingIndex = gallery.indexOf(matchingImage); if (matchingIndex >= 0) setActiveImage(matchingIndex) }}><span/><Check size={12}/></button>)}</div></>}

        <div className="product-quantity-stock"><div><strong>Quantity</strong><div className="quantity-control"><button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity"><Minus size={14}/></button><span>{quantity}</span><button type="button" onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity"><Plus size={14}/></button></div></div><span className="stock-status"><i/> Ready to order</span></div>

        <div className="product-purchase-actions"><button type="button" className={`button button-dark detail-add ${added ? 'is-added' : ''}`} onClick={addProduct}><ShoppingCart size={17}/>{added ? 'Added to bag' : 'Add to bag'}<ArrowRight size={16}/></button><button type="button" className="button button-outline product-buy-button" onClick={buyNow}>Buy now</button></div>
        <div className="detail-perks product-service-strip"><p><Truck size={18}/><span><strong>Free delivery</strong><small>Check area availability</small></span></p><p><PackageCheck size={18}/><span><strong>Easy returns</strong><small>Simple return support</small></span></p><p><LockKeyhole size={18}/><span><strong>Secure payment</strong><small>Protected checkout</small></span></p><p><ShieldCheck size={18}/><span><strong>1 year warranty</strong><small>On frame and structure</small></span></p></div>
      </div>
    </section>

    <section className="product-information" aria-label="Product information">
      <div className="product-tab-list" role="tablist" aria-label="Product information sections">{productTabs.map((tab) => <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} className={activeTab === tab ? 'is-active' : ''} onClick={() => setActiveTab(tab)}>{tab}{tab === 'Reviews & Ratings' && <span> ({product.rating})</span>}</button>)}</div>
      <ProductTabContent tab={activeTab} product={product} />
    </section>

    <section className="product-reviews-summary"><div><span className="small-label">RATING</span><h2>{product.rating}<span> ★</span></h2><p>Illustrative rating from the current product catalogue.</p></div><div className="reviews-empty-state"><strong>Written customer reviews are not available yet.</strong><p>We’ll show verified feedback here when it has been added to the product listing.</p></div></section>

    <section className="content-section you-may-like product-recommendations"><div className="section-heading"><div><span className="small-label">CURATED FOR YOUR HOME</span><h2>You may also like</h2><p>Explore a few more pieces for your space.</p></div><Link className="text-link" to="/shop">View collection <ArrowRight size={14}/></Link></div><div className="product-grid">{related.slice(0, 4).map((item, index) => <ProductCard product={item} key={item.id} index={index}/>)}</div></section>

    {zoomOpen && <div className="product-image-modal" role="dialog" aria-modal="true" aria-label={`Large image of ${product.name}`} onClick={() => setZoomOpen(false)}><button className="modal-close" type="button" aria-label="Close image" onClick={() => setZoomOpen(false)}><X size={22}/></button>{gallery.length > 1 && <button className="modal-arrow modal-arrow-left" type="button" aria-label="Previous product image" onClick={(event) => { event.stopPropagation(); changeImage(-1) }}><ArrowLeft size={20}/></button>}<img key={gallery[activeImage]} src={gallery[activeImage]} alt={`${product.name}, image ${activeImage + 1}`} onClick={(event) => event.stopPropagation()}/>{gallery.length > 1 && <button className="modal-arrow modal-arrow-right" type="button" aria-label="Next product image" onClick={(event) => { event.stopPropagation(); changeImage(1) }}><ArrowRight size={20}/></button>}<span className="modal-counter">{String(activeImage + 1).padStart(2, '0')}/{String(gallery.length).padStart(2, '0')}</span></div>}
    {fabricModalOpen && <div className="fabric-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFabricModalOpen(false) }}><section className="fabric-details-modal" role="dialog" aria-modal="true" aria-labelledby="fabric-modal-title"><button className="fabric-modal-close" type="button" aria-label="Close fabric details" onClick={() => setFabricModalOpen(false)}><X size={19}/></button><span className="fabric-modal-icon"><Layers3 size={20}/></span><span className="small-label">MATERIAL &amp; FINISH</span><h2 id="fabric-modal-title">Fabric details</h2><p className="fabric-modal-intro">A closer look at the selected upholstery and available colour finishes.</p><div className="fabric-selected-card">{product.finishImages?.[finish.name] ? <img src={product.finishImages[finish.name]} alt={`${product.name} in ${finish.name}`}/> : <span className="fabric-finish-swatch" style={{ '--swatch': finish.color }} aria-hidden="true"/>}<div><span>SELECTED FINISH</span><strong>{finish.name}</strong><small>Linen upholstery</small></div></div><dl className="fabric-modal-specs"><div><dt>Fabric</dt><dd>Linen upholstery</dd></div><div><dt>Selected colour</dt><dd>{finish.name}</dd></div><div><dt>Available colour options</dt><dd>{product.finishOptions.join(', ')}</dd></div><div><dt>Care</dt><dd>Refer to the product care label for fabric-specific cleaning instructions.</dd></div><div><dt>Composition</dt><dd>For exact fibre composition, please contact our team.</dd></div></dl><Link className="fabric-contact-link" to="/contact" onClick={() => setFabricModalOpen(false)}>Ask us about this fabric <ArrowRight size={14}/></Link></section></div>}
  </div>
}
function ProductTabContent({ tab, product }) {
  if (tab === 'Details') return <div className="product-tab-content product-details-panel"><div><h2>Product Details</h2><p>{product.detail} Thoughtfully proportioned and crafted for everyday living, with a tactile finish that brings warmth to your room.</p><ul><li><Check size={14}/> Comfortable, considered design</li><li><Check size={14}/> Carefully selected materials</li><li><Check size={14}/> Made for daily use</li><li><Check size={14}/> A versatile fit for your home</li></ul></div><div className="dimension-card"><span>Designed for everyday living</span><img src={product.image} alt={`${product.name}, product view`}/><small>Product appearance may vary slightly by finish.</small></div><div className="specification-card"><h3>Product Specifications</h3><dl><div><dt>Collection</dt><dd>{product.category}</dd></div>{product.variants?.length > 0 && <div><dt>Available sizes</dt><dd>{product.variants.map((variant) => variant.label).join(', ')}</dd></div>}{product.finishOptions?.length > 0 && <div><dt>Finish options</dt><dd>{product.finishOptions.length} colours</dd></div>}</dl></div></div>
  if (tab === 'Specifications') return <div className="product-tab-content product-specs-panel"><h2>Specifications</h2><p>Product options for {product.name}.</p><dl><div><dt>Category</dt><dd>{product.category}</dd></div>{product.variants?.length > 0 && <div><dt>Available sizes</dt><dd>{product.variants.map((variant) => `${variant.label} (${formatPrice(variant.price)})`).join(', ')}</dd></div>}</dl></div>
  if (tab === 'Dimensions') return <div className="product-tab-content product-specs-panel"><h2>Dimensions</h2><p>Dimensions vary by product configuration. Contact our team before ordering if you need a room-fit check.</p><Link to="/contact" className="text-link">Ask about dimensions <ArrowRight size={14}/></Link></div>
  if (tab === 'Care & Maintenance') return <div className="product-tab-content product-specs-panel"><h2>Care &amp; Maintenance</h2><p>Use a soft dry cloth for regular dusting. Avoid harsh cleaners, excess moisture, and prolonged direct sunlight. For fabric upholstery, follow the care label and use a professional cleaner when needed.</p></div>
  if (tab === 'Reviews & Ratings') return <div className="product-tab-content product-specs-panel"><h2>Reviews &amp; Ratings</h2><p>The catalogue includes an illustrative {product.rating} rating, but no written customer reviews are available for this product yet.</p></div>
  return <div className="product-tab-content product-specs-panel"><h2>Frequently asked questions</h2><details><summary>How can I confirm the product will fit my room?<ChevronDown size={15}/></summary><p>Contact our team with your room measurements and we can help you check the fit before ordering.</p></details><details><summary>How do I care for the finish?<ChevronDown size={15}/></summary><p>Dust with a soft cloth and avoid abrasive or solvent-based cleaners.</p></details><details><summary>Can I ask about delivery before ordering?<ChevronDown size={15}/></summary><p>Yes. Please reach out through the contact page for delivery availability and timing.</p></details></div>
}
