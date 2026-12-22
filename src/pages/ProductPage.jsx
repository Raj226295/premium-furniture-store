import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Heart, Layers3, LockKeyhole, Minus, PackageCheck, Plus, Share2, ShieldCheck, ShoppingCart, Truck, Upload, X, ZoomIn, ZoomOut } from 'lucide-react'
import { products, formatPrice } from '../data/products'
import { getProductCollection } from '../data/productCollections'
import { useShop } from '../hooks/useShop'
import { ProductCard } from '../components/product/ProductCard'
import { furnitureFinishes, getProductFinishes, ProductRichText } from '../components/product/ProductRichText'
import { NotFoundPage } from './NotFoundPage'
import { api } from '../lib/api'

const productTabs = ['Details', 'Dimensions']

export function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const product = products.find((item) => item.id === id)
  const finishes = product ? getProductFinishes(product) : []
  const { addToCart, toggleWishlist, isWishlisted, profile } = useShop()
  const [quantity, setQuantity] = useState(1)
  const [finish, setFinish] = useState(finishes[0] || furnitureFinishes[0])
  const [style, setStyle] = useState('')
  const [activeTab, setActiveTab] = useState('Details')
  const [zoomOpen, setZoomOpen] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [zoomOffset, setZoomOffset] = useState({ x: 0, y: 0 })
  const [fabricModalOpen, setFabricModalOpen] = useState(false)
  const [added, setAdded] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const touchStartX = useRef(null)
  const viewerPointers = useRef(new Map())
  const viewerGesture = useRef(null)
  const lastViewerTap = useRef(0)
  const gallery = product?.gallery?.length ? product.gallery : [product?.image].filter(Boolean)

  useEffect(() => {
    setActiveImage(0)
    setStyle(product?.variants?.find((variant) => variant.id === '3-seater')?.id || product?.variants?.[0]?.id || '')
    setFinish(finishes[0] || furnitureFinishes[0])
    setZoomOpen(false)
  }, [id])

  useEffect(() => {
    if (!zoomOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setZoomOpen(false)
      if (event.key === 'ArrowRight') changeImage(1)
      if (event.key === 'ArrowLeft') changeImage(-1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown) }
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

  const collection = getProductCollection(product)
  const related = collection ? products.filter((item) => item.id !== id && getProductCollection(item)?.id === collection.id) : []
  const collectionPath = collection ? `/shop?collection=${encodeURIComponent(collection.id)}` : '/shop'
  const selectedVariant = product.variants?.find((variant) => variant.id === style)
  const selectedPrice = selectedVariant?.price ?? product.price
  const selectedOldPrice = selectedVariant ? selectedVariant.oldPrice : product.oldPrice
  const contentTabs = product.contentSections?.length ? [...product.contentSections.map((section, index) => ({ id: 'content-' + index, label: section.title, body: section.body })), { id: 'Dimensions', label: 'Specifications' }] : productTabs.map((tab) => ({ id: tab, label: tab }))
  const selectedTab = contentTabs.some((tab) => tab.id === activeTab) ? activeTab : contentTabs[0].id
  const availableStock = Math.max(0, Number(product.stock ?? 8))
  const imageAlt = (src, index) => src === product.image ? product.imageAlt || product.name : product.mediaGallery?.find((item) => item.src === src)?.alt || product.name + ', image ' + (index + 1)
  const salePercent = selectedOldPrice ? Math.round((1 - selectedPrice / selectedOldPrice) * 100) : 0
  const wishlisted = isWishlisted(product.id)
  const changeImage = (direction) => { setActiveImage((index) => (index + direction + gallery.length) % gallery.length); setZoomLevel(1); setZoomOffset({ x: 0, y: 0 }) }
  const updateZoom = (amount) => setZoomLevel((current) => { const next = Math.max(1, Math.min(2.5, current + amount)); if (next === 1) setZoomOffset({ x: 0, y: 0 }); return next })
  const toggleViewerZoom = () => { if (zoomLevel > 1) { setZoomLevel(1); setZoomOffset({ x: 0, y: 0 }) } else setZoomLevel(2) }
  const onViewerPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    viewerPointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY, pointerType: event.pointerType })
    if (viewerPointers.current.size === 2) {
      const points = [...viewerPointers.current.values()]
      viewerGesture.current = { type: 'pinch', startDistance: Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y), startZoom: zoomLevel }
    } else viewerGesture.current = { type: 'pan', pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, startOffset: zoomOffset, moved: false, pointerType: event.pointerType }
  }
  const onViewerPointerMove = (event) => {
    if (!viewerPointers.current.has(event.pointerId)) return
    viewerPointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY, pointerType: event.pointerType })
    if (viewerGesture.current?.type === 'pinch' && viewerPointers.current.size >= 2) {
      const points = [...viewerPointers.current.values()]
      const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y)
      const next = Math.max(1, Math.min(2.5, viewerGesture.current.startZoom * distance / viewerGesture.current.startDistance))
      setZoomLevel(next)
      if (next === 1) setZoomOffset({ x: 0, y: 0 })
      event.preventDefault()
      return
    }
    const gesture = viewerGesture.current
    if (gesture?.type !== 'pan' || gesture.pointerId !== event.pointerId) return
    const dx = event.clientX - gesture.startX
    const dy = event.clientY - gesture.startY
    if (Math.abs(dx) + Math.abs(dy) > 4) gesture.moved = true
    if (zoomLevel > 1) setZoomOffset({ x: gesture.startOffset.x + dx, y: gesture.startOffset.y + dy })
  }
  const onViewerPointerUp = (event) => {
    const gesture = viewerGesture.current
    viewerPointers.current.delete(event.pointerId)
    if (gesture?.type === 'pan' && gesture.pointerId === event.pointerId && gesture.pointerType === 'touch' && !gesture.moved && viewerPointers.current.size === 0) {
      const now = Date.now()
      if (now - lastViewerTap.current < 320) { toggleViewerZoom(); lastViewerTap.current = 0 } else lastViewerTap.current = now
    }
    if (viewerPointers.current.size === 1) {
      const [pointerId, point] = [...viewerPointers.current.entries()][0]
      viewerGesture.current = { type: 'pan', pointerId, startX: point.x, startY: point.y, startOffset: zoomOffset, moved: true, pointerType: point.pointerType }
    } else viewerGesture.current = null
  }
  const addProduct = () => {
    addToCart({ ...product, price: selectedPrice, selectedFinish: product.finishOptions?.length ? finish.name : '', selectedStyle: selectedVariant?.label || '' }, quantity)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1800)
  }
  const buyNow = () => {
    const checkoutState = {
      buyNowItem: { id: product.id, quantity, unitPrice: selectedPrice, selectedFinish: product.finishOptions?.length ? finish.name : '', selectedStyle: selectedVariant?.label || '' },
      backTo: `/product/${product.id}`,
      backLabel: 'Back to product',
    }
    if (!profile) {
      navigate('/login', { state: { returnTo: '/checkout', returnState: checkoutState } })
      return
    }
    navigate('/checkout', { state: checkoutState })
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
          <button className="product-main-image-button" type="button" aria-label={`Open large view of ${product.name}`} onClick={() => setZoomOpen(true)}><img key={gallery[activeImage]} src={gallery[activeImage]} alt={imageAlt(gallery[activeImage], activeImage)} /></button>
          <button className={`gallery-wishlist ${wishlisted ? 'is-saved' : ''}`} type="button" aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} aria-pressed={wishlisted} onClick={() => toggleWishlist(product)}><Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} /></button>
          {gallery.length > 1 && <><button className="gallery-arrow gallery-arrow-left" type="button" aria-label="Previous product image" onClick={() => changeImage(-1)}><ChevronLeft size={21}/></button><button className="gallery-arrow gallery-arrow-right" type="button" aria-label="Next product image" onClick={() => changeImage(1)}><ChevronRight size={21}/></button></>}
          <span className="gallery-counter">{String(activeImage + 1).padStart(2, '0')}/{String(gallery.length).padStart(2, '0')}</span>
        </div>
        <div className="gallery-pagination" aria-label={`Image ${activeImage + 1} of ${gallery.length}`}>{gallery.map((src, index) => <i key={src} className={activeImage === index ? 'is-active' : ''}/>)}</div>
      </div>

      <div className="detail-copy product-detail-copy">
        <div className="detail-badges"><span><Check size={11}/> {product.tag || product.brand || 'Sajawat Niketan'}</span></div>
        <div className="product-title-row"><h1>{product.name}</h1><button type="button" className="product-share-button" onClick={shareProduct} aria-label={`Share ${product.name}`} title="Share product"><Share2 size={17}/></button></div>
        {product.brand && <p className="product-brand-label">By {product.brand}</p>}
        <div className="detail-rating"><span aria-label={`${product.rating} out of 5 stars`}>★★★★★</span><strong>{product.rating}</strong><button type="button" onClick={() => document.querySelector('.product-review-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>View rating details</button></div>
        <p className="detail-description product-lead">{product.detail}</p>

        <div className="product-price-row"><strong key={selectedPrice}>{formatPrice(selectedPrice)}</strong>{selectedOldPrice && <><del>{formatPrice(selectedOldPrice)}</del><span className="discount-badge">{salePercent}% OFF</span></>}</div>
        <div className="product-price-note">EMI options may be available <span>·</span> Taxes included</div>

        {product.variants?.length > 0 && <fieldset className="product-choice-group"><legend>Choose a size</legend><div className="product-variant-grid">{product.variants.map((variant) => <button key={variant.id} type="button" aria-pressed={style === variant.id} className={`product-variant ${style === variant.id ? 'is-selected' : ''}`} onClick={() => setStyle(variant.id)}><strong>{variant.label}</strong><small>{formatPrice(variant.price)}</small>{style === variant.id && <span className="variant-check" aria-hidden="true"><Check size={11}/></span>}</button>)}</div></fieldset>}

        {product.finishOptions?.length > 0 && <><div className="product-finish-heading"><div><strong>Finish &amp; colour</strong><span> — {finish.name}</span></div><button className="fabric-details-button" type="button" onClick={() => setFabricModalOpen(true)}><span className="fabric-button-icon"><Layers3 size={17}/></span><span>View Fabric Details</span></button></div>
        <div className="product-finish-options" role="group" aria-label="Choose a finish">{finishes.filter((option) => product.finishOptions.includes(option.name)).map((option) => <button key={option.name} type="button" title={option.name} className={`finish-swatch ${finish.name === option.name ? 'is-selected' : ''}`} style={{ '--swatch': option.color }} aria-label={option.name} aria-pressed={finish.name === option.name} onClick={() => { setFinish(option); const matchingImage = product.finishImages?.[option.name]; const matchingIndex = gallery.indexOf(matchingImage); if (matchingIndex >= 0) setActiveImage(matchingIndex) }}><span/><Check size={12}/></button>)}</div></>}

        <div className="product-quantity-stock"><div><strong>Quantity</strong><div className="quantity-control"><button type="button" disabled={quantity <= 1} onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity"><Minus size={14}/></button><span>{quantity}</span><button type="button" disabled={quantity >= availableStock} onClick={() => setQuantity(Math.min(availableStock, quantity + 1))} aria-label="Increase quantity"><Plus size={14}/></button></div></div><span className="stock-status"><i/> {availableStock ? 'Ready to order' : 'Out of stock'}</span></div>

        <div className="product-purchase-actions"><button type="button" disabled={!availableStock} className={`button button-dark detail-add ${added ? 'is-added' : ''}`} onClick={addProduct}><ShoppingCart size={17}/>{added ? 'Added to bag' : 'Add to bag'}<ArrowRight size={16}/></button><button type="button" disabled={!availableStock} className="button button-outline product-buy-button" onClick={buyNow}>Buy now</button></div>
        <div className="detail-perks product-service-strip"><p><Truck size={18}/><span><strong>Free delivery</strong><small>Check area availability</small></span></p><p><PackageCheck size={18}/><span><strong>Easy returns</strong><small>Simple return support</small></span></p><p><LockKeyhole size={18}/><span><strong>Secure payment</strong><small>Protected checkout</small></span></p><p><ShieldCheck size={18}/><span><strong>1 year warranty</strong><small>On frame and structure</small></span></p></div>
        <section className="product-information" aria-label="Product information">
          <div className="product-tab-list" role="tablist" aria-label="Product information sections">{contentTabs.map((tab) => <button key={tab.id} type="button" role="tab" aria-selected={selectedTab === tab.id} className={selectedTab === tab.id ? 'is-active' : ''} onClick={() => setActiveTab(tab.id)}>{tab.label}</button>)}</div>
          {selectedTab.startsWith('content-') ? <div className="product-tab-content product-details-panel"><div><h2>{contentTabs.find((tab) => tab.id === selectedTab)?.label}</h2><ProductRichText value={contentTabs.find((tab) => tab.id === selectedTab)?.body || ''}/>{selectedTab === contentTabs[0].id && <ProductDetailImages product={product}/>}</div></div> : <ProductTabContent tab={selectedTab} product={product}/>}
        </section>
      </div>
    </section>

    <ProductReviews key={product.id} product={product}/>

    {collection && <section className="product-collection-banner" aria-labelledby="product-collection-title"><div className="product-collection-banner-image" aria-hidden="true"><img src={product.gallery?.[1] || product.image} alt=""/></div><div className="product-collection-banner-copy"><span>Explore our</span><h2 id="product-collection-title">{collection.singular} Collection</h2><p>Discover more pieces in our {collection.name.toLowerCase()} collection, thoughtfully selected for your home.</p><Link className="collection-banner-button" to={collectionPath}>Explore More <ArrowRight size={17}/></Link></div></section>}
    {related.length > 0 && <section className="content-section you-may-like product-recommendations"><div className="section-heading"><div><h2>More from this collection</h2><p>Explore similar {collection.name.toLowerCase()} from the same collection.</p></div><Link className="text-link" to={collectionPath}>View collection <ArrowRight size={15}/></Link></div><div className="product-grid">{related.slice(0, 4).map((item, index) => <ProductCard product={item} key={item.id} index={index}/>)}</div></section>}

    {zoomOpen && <div className="product-image-modal" role="dialog" aria-modal="true" aria-label={`Large image of ${product.name}`} onClick={() => setZoomOpen(false)}><header className="image-viewer-header"><span className="modal-counter">{String(activeImage + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')}</span><button className="modal-close" type="button" aria-label="Close image" onClick={() => setZoomOpen(false)}><X size={22}/></button></header><div className="image-viewer-stage" onClick={(event) => event.stopPropagation()} onWheel={(event) => { event.preventDefault(); updateZoom(event.deltaY < 0 ? .2 : -.2) }}><img key={gallery[activeImage]} src={gallery[activeImage]} alt={`${product.name}, image ${activeImage + 1}`} style={{ '--viewer-zoom': zoomLevel, '--viewer-x': `${zoomOffset.x}px`, '--viewer-y': `${zoomOffset.y}px`, cursor: zoomLevel > 1 ? 'grab' : 'zoom-in' }} onDoubleClick={toggleViewerZoom} onPointerDown={onViewerPointerDown} onPointerMove={onViewerPointerMove} onPointerUp={onViewerPointerUp} onPointerCancel={onViewerPointerUp}/></div><footer className="image-viewer-controls" onClick={(event) => event.stopPropagation()}><div className="image-viewer-control-buttons"><button type="button" aria-label="Previous product image" disabled={gallery.length < 2} onClick={() => changeImage(-1)}><ChevronLeft size={21}/></button><button type="button" aria-label="Zoom out" disabled={zoomLevel <= 1} onClick={() => updateZoom(-0.25)}><ZoomOut size={19}/></button><button type="button" aria-label="Zoom in" disabled={zoomLevel >= 2.5} onClick={() => updateZoom(0.25)}><ZoomIn size={19}/></button><button type="button" aria-label="Next product image" disabled={gallery.length < 2} onClick={() => changeImage(1)}><ChevronRight size={21}/></button></div></footer></div>}
    {fabricModalOpen && <div className="fabric-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFabricModalOpen(false) }}><section className="fabric-details-modal" role="dialog" aria-modal="true" aria-labelledby="fabric-modal-title"><button className="fabric-modal-close" type="button" aria-label="Close fabric details" onClick={() => setFabricModalOpen(false)}><X size={19}/></button><span className="fabric-modal-icon"><Layers3 size={20}/></span><span className="small-label">MATERIAL &amp; FINISH</span><h2 id="fabric-modal-title">Fabric details</h2><p className="fabric-modal-intro">A closer look at the selected upholstery and available colour finishes.</p><div className="fabric-selected-card">{product.finishImages?.[finish.name] ? <img src={product.finishImages[finish.name]} alt={`${product.name} in ${finish.name}`}/> : <span className="fabric-finish-swatch" style={{ '--swatch': finish.color }} aria-hidden="true"/>}<div><span>SELECTED FINISH</span><strong>{finish.name}</strong><small>Linen upholstery</small></div></div><dl className="fabric-modal-specs"><div><dt>Fabric</dt><dd>Linen upholstery</dd></div><div><dt>Selected colour</dt><dd>{finish.name}</dd></div><div><dt>Available colour options</dt><dd>{product.finishOptions.join(', ')}</dd></div><div><dt>Care</dt><dd>Refer to the product care label for fabric-specific cleaning instructions.</dd></div><div><dt>Composition</dt><dd>For exact fibre composition, please contact our team.</dd></div></dl><Link className="fabric-contact-link" to="/contact" onClick={() => setFabricModalOpen(false)}>Ask us about this fabric <ArrowRight size={14}/></Link></section></div>}
  </div>
}

function ProductReviews({ product }) {
  const storageKey = `sajawat-reviews-${product.id}`
  const [reviews, setReviews] = useState(() => {
    try { return JSON.parse(window.localStorage.getItem(storageKey) || '[]') } catch { return [] }
  })
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('recent')
  const [formOpen, setFormOpen] = useState(() => new URLSearchParams(window.location.search).get('review') === '1')
  const [discardConfirm, setDiscardConfirm] = useState(false)
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState({ name: '', email: '', rating: 0, title: '', body: '' })
  const [photos, setPhotos] = useState([])
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submissionNotice, setSubmissionNotice] = useState('')
  const photoUrls = useRef([])
  useEffect(() => {
    let active = true
    const refreshReviews = async () => {
      try {
        const result = await api(`/products/${encodeURIComponent(product.id)}/reviews`)
        if (active && Array.isArray(result.reviews)) setReviews(result.reviews)
      } catch {
        if (!active) return
        try {
          const saved = JSON.parse(window.localStorage.getItem(storageKey) || '[]')
          setReviews(Array.isArray(saved) ? saved : [])
        } catch { setReviews([]) }
      }
    }
    const onStorage = (event) => { if (event.key === storageKey || event.key === null) refreshReviews() }
    const onReviewUpdate = (event) => { if (event.detail?.storageKey === storageKey) refreshReviews() }
    refreshReviews()
    const timer = window.setInterval(refreshReviews, 5000)
    window.addEventListener('storage', onStorage)
    window.addEventListener('sajawat:reviews-updated', onReviewUpdate)
    return () => {
      active = false
      window.clearInterval(timer)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('sajawat:reviews-updated', onReviewUpdate)
    }
  }, [storageKey, product.id])
  useEffect(() => {
    if (!formOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => { if (event.key === 'Escape') setDiscardConfirm(true) }
    window.addEventListener('keydown', onKeyDown)
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown) }
  }, [formOpen])
  useEffect(() => () => photoUrls.current.forEach((url) => URL.revokeObjectURL(url)), [])
  const approvedReviews = reviews.filter((review) => (review.status || 'Approved') === 'Approved')
  const average = approvedReviews.length ? approvedReviews.reduce((total, review) => total + review.rating, 0) / approvedReviews.length : 0
  const visibleReviews = approvedReviews.filter((review) => filter === 'all' || review.rating === Number(filter)).sort((a, b) => sort === 'recent' ? b.createdAt - a.createdAt : sort === 'highest' ? b.rating - a.rating : a.rating - b.rating)
  const setDraftField = (field, value) => { setDraft((current) => ({ ...current, [field]: value })); setFormError('') }
  const continueReview = () => {
    if (step === 0 && !draft.rating) return setFormError('Please choose a star rating to continue.')
    if (step === 1 && (draft.body.trim().length < 10 || !draft.title.trim())) return setFormError('Add a review title and at least 10 characters about your experience.')
    if (step === 2 && (!draft.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email))) return setFormError('Enter your display name and a valid email address.')
    setFormError('')
    setStep((current) => Math.min(3, current + 1))
  }
  const acceptPhotos = (fileList) => {
    const nextFiles = Array.from(fileList)
    if (nextFiles.some((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) return setFormError('Please choose JPEG, PNG, or WebP images.')
    if (nextFiles.some((file) => file.size > 5 * 1024 * 1024)) return setFormError('Each photo must be 5 MB or smaller.')
    if (photos.length + nextFiles.length > 5) return setFormError('You can add up to 5 photos.')
    const added = nextFiles.map((file) => { const preview = URL.createObjectURL(file); photoUrls.current.push(preview); return { file, preview } })
    setPhotos((current) => [...current, ...added])
    setFormError('')
  }
  const submitReview = async () => {
    if (submitting) return
    setSubmitting(true)
    setFormError('')
    try {
      const uploadedPhotos = await Promise.all(photos.map(({ file }) => new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve({ name: file.name, data: reader.result })
        reader.onerror = () => reject(new Error(`Could not read ${file.name}.`))
        reader.readAsDataURL(file)
      })))
      await api(`/products/${encodeURIComponent(product.id)}/reviews`, { method: 'POST', body: { ...draft, rating: Number(draft.rating), photos: uploadedPhotos } })
      photos.forEach(({ preview }) => URL.revokeObjectURL(preview))
      photoUrls.current = []
      setPhotos([])
      setDraft({ name: '', email: '', rating: 0, title: '', body: '' })
      setStep(0)
      setFormOpen(false)
      setFormError('')
      setSubmissionNotice('Thanks for your review. Your photos and review will appear here after admin approval.')
      window.setTimeout(() => setSubmissionNotice(''), 6000)
    } catch (error) {
      setFormError(error.message || 'Could not submit your review. Please try again.')
    } finally { setSubmitting(false) }
  }
  const openReview = () => { setStep(0); setFormError(''); setFormOpen(true) }
  const requestCloseReview = () => setDiscardConfirm(true)
  const discardReview = () => { photos.forEach(({ preview }) => URL.revokeObjectURL(preview)); photoUrls.current = []; setFormOpen(false); setDiscardConfirm(false); setStep(0); setFormError(''); setPhotos([]); setDraft({ name: '', email: '', rating: 0, title: '', body: '' }) }
  const removePhoto = (index) => { const [removed] = photos.slice(index, index + 1); if (removed) { URL.revokeObjectURL(removed.preview); photoUrls.current = photoUrls.current.filter((url) => url !== removed.preview) }; setPhotos((current) => current.filter((_, itemIndex) => itemIndex !== index)) }
  return <section className="product-review-section" aria-labelledby="product-reviews-title">
    <div className="product-review-overview">
      <div className="product-review-score"><span className="small-label">CUSTOMER FEEDBACK</span><h2 id="product-reviews-title">Product Reviews</h2><strong>{average.toFixed(1)}</strong><span className="product-review-stars" aria-label={`${average.toFixed(1)} out of 5 stars`}>{'★★★★★'.split('').map((star, index) => <i key={index} className={index < Math.round(average) ? 'is-filled' : ''}>{star}</i>)}</span><p>Based on {approvedReviews.length} {approvedReviews.length === 1 ? 'review' : 'reviews'}</p></div>
      <div className="product-rating-breakdown" aria-label="Review rating breakdown">{[5, 4, 3, 2, 1].map((rating) => { const count = approvedReviews.filter((review) => review.rating === rating).length; const percentage = approvedReviews.length ? Math.round((count / approvedReviews.length) * 100) : 0; return <div className="product-rating-row" key={rating}><span>{rating} <i>★</i></span><span className="product-rating-track"><i style={{ width: `${percentage}%` }}/></span><span>{percentage}%</span></div> })}</div>
      <button className="product-write-review" type="button" onClick={openReview}>Write a Review</button>
    </div>
    {submissionNotice && <p className="review-submission-notice" role="status">{submissionNotice}</p>}
    {formOpen && <div className="review-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) requestCloseReview() }}><section className="review-modal" role="dialog" aria-modal="true" aria-labelledby="review-modal-title"><div className="review-modal-top"><div className="review-modal-progress" aria-label={`Step ${step + 1} of 4`}>{[0, 1, 2, 3].map((item) => <i key={item} className={item <= step ? 'is-active' : ''}/>)}</div><button className="review-modal-close" type="button" aria-label="Close review form" onClick={requestCloseReview}><X size={22}/></button></div>
      {step === 0 && <div className="review-modal-step review-rating-step"><h2 id="review-modal-title">How would you rate this product?</h2><p>We’d love to hear how this piece fits into your home.</p><div className="review-product-preview"><img src={product.image} alt=""/><strong>{product.name}</strong></div><div className="review-star-picker" role="radiogroup" aria-label="Choose a rating">{[1, 2, 3, 4, 5].map((rating) => <button type="button" key={rating} role="radio" aria-checked={draft.rating === rating} aria-label={`${rating} ${rating === 1 ? 'star' : 'stars'}`} className={draft.rating >= rating ? 'is-selected' : ''} onClick={() => setDraftField('rating', rating)}>★</button>)}</div><div className="review-rating-hints"><span>Not great</span><span>Excellent</span></div></div>}
      {step === 1 && <div className="review-modal-step review-writing-step"><h2 id="review-modal-title">Tell us about {product.name}</h2><div className="review-star-picker compact" role="radiogroup" aria-label="Your rating">{[1, 2, 3, 4, 5].map((rating) => <button type="button" key={rating} role="radio" aria-checked={draft.rating === rating} aria-label={`${rating} stars`} className={draft.rating >= rating ? 'is-selected' : ''} onClick={() => setDraftField('rating', rating)}>★</button>)}</div><label>Review content <span>(Required)</span><textarea autoFocus maxLength={2000} rows={5} value={draft.body} onChange={(event) => setDraftField('body', event.target.value)} placeholder="Share what you liked, how it feels, or how it works in your space…"/><small className="review-character-count">{draft.body.length}/2000</small></label><label>Review title <span>(Required)</span><input maxLength={100} value={draft.title} onChange={(event) => setDraftField('title', event.target.value)} placeholder="Give your review a title"/></label><p className="review-privacy-note">Please keep your feedback kind and relevant to the product.</p></div>}
      {step === 2 && <div className="review-modal-step review-about-step"><h2 id="review-modal-title">About you</h2><label>Email address <span>(Required)</span><input autoFocus type="email" autoComplete="email" value={draft.email} onChange={(event) => setDraftField('email', event.target.value)} placeholder="Your email address"/></label><label>Display name <span>(Required)</span><input autoComplete="name" maxLength={60} value={draft.name} onChange={(event) => setDraftField('name', event.target.value)} placeholder="Name shown with your review"/></label></div>}
      {step === 3 && <div className="review-modal-step review-photo-step"><h2 id="review-modal-title">Share a picture</h2><label className="review-upload-zone" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); acceptPhotos(event.dataTransfer.files) }}><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => { acceptPhotos(event.target.files); event.target.value = '' }}/><Upload size={34}/><strong>Choose photos or drag and drop</strong><span>Up to 5 JPEG, PNG or WebP photos · 5 MB each</span></label>{photos.length > 0 && <div className="review-photo-previews">{photos.map((photo, index) => <div key={photo.preview}><img src={photo.preview} alt={`Review upload ${index + 1}`}/><button type="button" aria-label={`Remove photo ${index + 1}`} onClick={() => removePhoto(index)}><X size={15}/></button></div>)}</div>}</div>}
      {formError && <p className="review-form-error" role="alert">{formError}</p>}<footer className="review-modal-actions">{step > 0 ? <button type="button" className="review-back-button" onClick={() => { setFormError(''); setStep((current) => current - 1) }}><ArrowLeft size={17}/> Back</button> : <span/>}{step < 3 ? <button type="button" className="review-next-button" onClick={continueReview}>Next <ArrowRight size={17}/></button> : <button type="button" className="review-next-button" disabled={submitting} onClick={submitReview}>{submitting ? 'Submitting…' : 'Submit Review'} {!submitting && <Check size={17}/>}</button>}</footer>
      {discardConfirm && <div className="review-discard-backdrop"><section className="review-discard-dialog" role="alertdialog" aria-modal="true" aria-labelledby="review-discard-title" aria-describedby="review-discard-description"><h3 id="review-discard-title">Discard your review?</h3><p id="review-discard-description">Your entered review information will be lost.</p><div><button type="button" className="review-keep-writing" onClick={() => setDiscardConfirm(false)}>Keep Writing</button><button type="button" className="review-discard-button" onClick={discardReview}>Discard</button></div></section></div>}
    </section></div>}
    <div className="product-review-tools"><label>Filter reviews<select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All ratings</option>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}</select></label><label>Sort reviews<select value={sort} onChange={(event) => setSort(event.target.value)}><option value="recent">Most recent</option><option value="highest">Highest rated</option><option value="lowest">Lowest rated</option></select></label></div>
    {visibleReviews.length ? <div className="product-review-list">{visibleReviews.map((review, index) => <article className="product-review-card" key={`${review.id || review.createdAt}-${index}`}><div className="product-review-card-head"><span className="product-review-avatar">{review.name.trim().slice(0, 1).toUpperCase()}</span><div><strong>{review.name}</strong><small>{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(review.createdAt))}</small></div><span className="product-review-card-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></div><h3>{review.title}</h3><p>{review.body}</p>{review.photos?.length > 0 && <div className="product-review-photos" aria-label="Customer review photos">{review.photos.map((photo, photoIndex) => <a key={photo.id || photoIndex} href={photo.url} target="_blank" rel="noreferrer"><img src={photo.url} alt={photo.alt || `Customer review photo ${photoIndex + 1}`} loading="lazy"/></a>)}</div>}</article>)}</div> : <div className="product-reviews-empty"><span className="product-review-stars">☆☆☆☆☆</span><strong>{reviews.length ? 'No reviews match this filter.' : `No written reviews yet for ${product.name}.`}</strong><p>{reviews.length ? 'Choose another rating or view all reviews.' : 'Be the first to share your experience with this piece.'}</p></div>}
  </section>
}

function ProductDetailImages({ product }) {
  const images = (product.detailImages || []).filter((item) => item.visible && item.src)
  return images.length ? <div className="product-detail-images">{images.map((item, index) => <img key={index} src={item.src} alt={item.alt || product.name} loading="lazy"/>)}</div> : null
}

function ProductTabContent({ tab, product }) {
  if (tab === 'Details') return <div className="product-tab-content product-details-panel"><div><h2>Product Details</h2><p>{product.detail}</p><ProductDetailImages product={product}/></div></div>
  if (tab === 'Dimensions') return <div className="product-tab-content product-specs-panel"><h2>{product.specifications?.length ? 'Product specifications' : 'Dimensions'}</h2>{product.specifications?.length ? <dl>{product.specifications.map((row, index) => <div key={index}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl> : <><p>Exact measurements depend on the selected product size. Contact our team for verified dimensions and a room-fit check before ordering.</p>{product.variants?.length > 0 && <dl>{product.variants.map((variant) => <div key={variant.id}><dt>{variant.label}</dt><dd>Size details available on request</dd></div>)}</dl>}</>}<ProductDetailImages product={product}/><Link to="/contact" className="text-link">Ask us about dimensions <ArrowRight size={14}/></Link></div>
}
