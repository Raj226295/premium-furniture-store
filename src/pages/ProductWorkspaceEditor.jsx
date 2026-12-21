import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowUp, Bold, Check, Eye, Image, Italic, Link as LinkIcon, List, ListOrdered, Plus, Quote, Trash2, Upload, X } from 'lucide-react'
import { furnitureFinishes, ProductRichText } from '../components/product/ProductRichText'
import { getCollectionBanners } from '../data/siteContent'
import './ProductWorkspaceEditor.css'

const tabs = ['Basic information', 'Pricing & stock', 'Media', 'Description & benefits', 'Specifications & finishes']
const categories = ['Living room', 'Bedroom', 'Dining', 'Lighting', 'Storage', 'Decor', 'Office']
const imageEntry = (src, alt = '') => ({ src, alt, visible: true })
const initialForm = (product) => ({
  ...product,
  sku: product.sku || (product.id ? product.id.toUpperCase() : ''),
  brand: product.brand || 'Sajawat Niketan',
  status: product.status || 'Active',
  price: product.price ?? '',
  oldPrice: product.oldPrice ?? '',
  stock: product.stock ?? 8,
  image: product.image || '',
  imageAlt: product.imageAlt || product.name || '',
  mediaGallery: product.mediaGallery || (product.gallery || []).filter((src) => src !== product.image).map((src) => imageEntry(src, product.name)),
  detailImages: product.detailImages || [],
  contentSections: product.contentSections || [{ title: 'Product description', body: product.detail || '' }],
  specifications: product.specifications || [],
  finishOptions: product.finishOptions || [],
  finishPalette: [
    ...(product.finishPalette || furnitureFinishes),
    ...(product.finishOptions || []).filter((name) => !(product.finishPalette || furnitureFinishes).some((item) => item.name === name)).map((name) => ({ name, color: '#999999' })),
  ].map((item, index) => ({ ...item, editorId: index, originalName: item.name, enabled: (product.finishOptions || []).includes(item.name) })),
  variants: product.variants || [],
})

export function readImage(file) {
  return new Promise((resolve, reject) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      reject(new Error('Choose a PNG, JPG or WebP image smaller than 8 MB.')); return
    }
    const url = URL.createObjectURL(file)
    const img = new window.Image()
    img.onload = () => {
      try {
        const scale = Math.min(1, 1400 / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(img.width * scale))
        canvas.height = Math.max(1, Math.round(img.height * scale))
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/webp', 0.82))
      } catch { reject(new Error('This image could not be processed.')) }
      finally { URL.revokeObjectURL(url) }
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This image could not be opened.')) }
    img.src = url
  })
}

function Field({ label, hint, children, wide = false }) {
  return <label className={'pwe-field' + (wide ? ' pwe-wide' : '')}><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
}

function Section({ title, description, children }) {
  return <section className="pwe-panel"><div className="pwe-panel-heading"><h2>{title}</h2>{description && <p>{description}</p>}</div>{children}</section>
}

function TextEditor({ value, onChange }) {
  const ref = useRef(null)
  const [preview, setPreview] = useState(false)
  const insert = (before, after = '') => {
    const input = ref.current
    if (!input) return
    const start = input.selectionStart, end = input.selectionEnd
    const selected = value.slice(start, end) || 'text'
    onChange(value.slice(0, start) + before + selected + after + value.slice(end))
    requestAnimationFrame(() => { input.focus(); input.setSelectionRange(start + before.length, start + before.length + selected.length) })
  }
  const addLink = () => {
    const url = window.prompt('Enter a full https:// link')
    if (url && /^https?:\/\//i.test(url)) insert('[', '](' + url + ')')
  }
  return <div className="pwe-rich">
    <div className="pwe-rich-tools">
      <button type="button" title="Bold" onClick={() => insert('**', '**')}><Bold size={16}/></button>
      <button type="button" title="Italic" onClick={() => insert('*', '*')}><Italic size={16}/></button>
      <button type="button" title="Bulleted list" onClick={() => insert('- ')}><List size={16}/></button>
      <button type="button" title="Numbered list" onClick={() => insert('1. ')}><ListOrdered size={16}/></button>
      <button type="button" title="Quote" onClick={() => insert('> ')}><Quote size={16}/></button>
      <button type="button" title="Insert link" onClick={addLink}><LinkIcon size={16}/></button>
      <button type="button" className="pwe-preview-button" onClick={() => setPreview(!preview)}><Eye size={15}/> {preview ? 'Edit text' : 'Preview'}</button>
    </div>
    {preview ? <div className="pwe-rich-preview">{value ? <ProductRichText value={value}/> : <span>Nothing to preview yet.</span>}</div> : <textarea ref={ref} aria-label="Section content" rows={7} maxLength={16000} value={value} onChange={(event) => onChange(event.target.value)} placeholder="Describe this furniture piece, its materials or care…"/>}
    <div className="pwe-rich-footer"><span>Format selected text with the toolbar.</span><span>{value.length.toLocaleString('en-IN')} / 16,000</span></div>
  </div>
}

export function ProductWorkspaceEditor({ product, catalog, onClose, onSave }) {
  const [form, setForm] = useState(() => initialForm(product))
  const [initial] = useState(() => JSON.stringify(initialForm(product)))
  const [tab, setTab] = useState(0)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  useEffect(() => { window.scrollTo(0, 0) }, [])
  useEffect(() => {
    const warn = (event) => {
      if (JSON.stringify(form) !== initial) { event.preventDefault(); event.returnValue = '' }
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [form, initial])
  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const updateItem = (key, index, changes) => change(key, form[key].map((item, i) => i === index ? { ...item, ...changes } : item))
  const removeItem = (key, index) => change(key, form[key].filter((_, i) => i !== index))
  const moveItem = (key, index, direction) => {
    const next = [...form[key]], target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    change(key, next)
  }
  const cancel = () => {
    if (JSON.stringify(form) === initial || window.confirm('Discard your unsaved product changes?')) onClose()
  }
  const upload = async (files, target, index) => {
    if (!files.length) return
    setUploading(true); setError('')
    try {
      const entries = await Promise.all(Array.from(files).map(async (file) => imageEntry(await readImage(file), file.name.replace(/\.[^.]+$/, ''))))
      if (target === 'main') change('image', entries[0].src)
      else if (index !== undefined) updateItem(target, index, entries[0])
      else change(target, [...form[target], ...entries].slice(0, 12))
    } catch (err) { setError(err.message) }
    finally { setUploading(false) }
  }
  const save = () => {
    const fail = (index, message) => { setTab(index); setError(message); window.scrollTo({ top: 0, behavior: 'smooth' }) }
    if (!form.name?.trim() || !form.sku?.trim() || !form.category?.trim()) return fail(0, 'Enter a product name, unique SKU and category.')
    if (catalog.some((item) => item.id !== product.id && (item.sku || item.id).toLowerCase() === form.sku.trim().toLowerCase())) return fail(0, 'This SKU is already used by another product.')
    if (form.price === '' || !Number.isFinite(Number(form.price)) || Number(form.price) < 0 || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0 || form.stock === '') return fail(1, 'Enter a valid price and a whole, nonnegative stock quantity.')
    if (form.oldPrice !== '' && Number(form.oldPrice) <= Number(form.price)) return fail(1, 'Compare-at price must be greater than the retail price.')
    if (form.variants.some((variant) => !variant.label?.trim() || variant.price === '' || !Number.isFinite(Number(variant.price)) || Number(variant.price) < 0)) return fail(1, 'Each size option needs a name and valid price.')
    if (!form.image?.trim()) return fail(2, 'Add a main product image before saving.')
    if (form.contentSections.some((section) => !section.title.trim())) return fail(3, 'Give each content section a title.')
    if (form.specifications.some((row) => !row.label.trim() || !row.value.trim())) return fail(4, 'Complete or remove empty specification rows.')
    if (form.finishPalette.some((item) => !item.name.trim() || !/^#[\da-f]{6}$/i.test(item.color))) return fail(4, 'Enter a name and a six digit hex colour for each finish.')
    if (new Set(form.finishPalette.map((item) => item.name.trim().toLowerCase())).size !== form.finishPalette.length) return fail(4, 'Give each finish a unique name.')
    const gallery = [form.image, ...form.mediaGallery.filter((item) => item.visible && item.src).map((item) => item.src)]
    const finishPalette = form.finishPalette.map(({ name, color }) => ({ name: name.trim(), color: color.toLowerCase() }))
    const finishImages = Object.fromEntries(form.finishPalette.filter((item) => form.finishImages?.[item.originalName]).map((item) => [item.name.trim(), form.finishImages[item.originalName]]))
    const next = { ...form, finishPalette, finishImages, finishOptions: form.finishPalette.filter((item) => item.enabled).map((item) => item.name.trim()), id: product.id || 'product-' + Date.now(), name: form.name.trim(), sku: form.sku.trim(), price: Number(form.price), oldPrice: form.oldPrice === '' ? undefined : Number(form.oldPrice), stock: Number(form.stock), gallery, variants: form.variants.map((variant) => ({ ...variant, price: Number(variant.price) })), detail: form.detail || '' }
    setError('')
    if (onSave(next) === false) setError('Browser storage is full. Remove some uploaded images or use image URLs, then save again.')
  }
  const mediaList = (key, title, description) => <Section title={title} description={description}>
    <div className="pwe-media-actions"><label className="pwe-upload"><Upload size={16}/> Upload images<input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={(event) => { upload(event.target.files, key); event.target.value = '' }}/></label><span>PNG, JPG or WebP · up to 8 MB each</span><button type="button" className="admin-secondary" onClick={() => change(key, [...form[key], imageEntry('')])}><Plus size={15}/> Add URL</button></div>
    {!form[key].length && <div className="pwe-media-empty"><Image size={22}/><strong>No images added</strong><span>Add an image to display it on the product page.</span></div>}
    {form[key].map((item, index) => <div className="pwe-media-row" key={index}>
      <div className="pwe-thumb">{item.src ? <img src={item.src} alt=""/> : <Image size={20}/>}</div>
      <div className="pwe-media-fields"><Field label="Image URL"><input value={item.src} onChange={(event) => updateItem(key, index, { src: event.target.value })} placeholder="https://…"/></Field><Field label="Alt text"><input value={item.alt} onChange={(event) => updateItem(key, index, { alt: event.target.value })} placeholder="Describe the image"/></Field><label className="pwe-check"><input type="checkbox" checked={item.visible} onChange={(event) => updateItem(key, index, { visible: event.target.checked })}/> Show on product page</label></div>
      <div className="pwe-row-actions"><button type="button" title="Move up" disabled={!index} onClick={() => moveItem(key, index, -1)}><ArrowUp size={15}/></button><button type="button" title="Move down" disabled={index === form[key].length - 1} onClick={() => moveItem(key, index, 1)}><ArrowDown size={15}/></button><label className="pwe-upload" title="Replace image"><Upload size={15}/><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { upload(event.target.files, key, index); event.target.value = '' }}/></label><button type="button" title="Delete image" onClick={() => removeItem(key, index)}><Trash2 size={15}/></button></div>
    </div>)}
  </Section>
  return <div className="pwe-workspace">
    <header className="pwe-header"><button type="button" className="pwe-back" onClick={cancel} aria-label="Back to products"><ArrowLeft size={19}/></button><div><h1>{product.id ? 'Edit product' : 'Add product'}</h1><p>Manage furniture details and storefront media.</p></div></header>
    <div className="pwe-tabs" role="tablist" aria-label="Product editor sections">{tabs.map((label, index) => <button key={label} type="button" role="tab" aria-selected={tab === index} className={tab === index ? 'active' : ''} onClick={() => { setTab(index); setError('') }}>{label}</button>)}</div>
    {error && <p className="pwe-error" role="alert">{error}</p>}
    <div className="pwe-content" role="tabpanel" aria-label={tabs[tab]}>
      {tab === 0 && <Section title="Basic information" description="Set the name and identity customers see in the furniture catalog."><div className="pwe-grid">
        <Field label="Product name"><input value={form.name || ''} onChange={(e) => change('name', e.target.value)} placeholder="e.g. Morrow Sideboard"/></Field>
        <Field label="SKU" hint="A unique reference for this product."><input value={form.sku} onChange={(e) => change('sku', e.target.value)} placeholder="e.g. SN-MORROW-01"/></Field>
        <Field label="Brand"><input value={form.brand} onChange={(e) => change('brand', e.target.value)}/></Field>
        <Field label="Product badge"><input value={form.tag || ''} onChange={(e) => change('tag', e.target.value)} placeholder="New, Bestseller, Made to order…"/></Field>
        <Field label="Category"><select value={form.category || ''} onChange={(e) => change('category', e.target.value)}><option value="">Choose category</option>{[...new Set([...categories, ...Object.keys(getCollectionBanners()), form.category].filter(Boolean))].map((category) => <option key={category}>{category}</option>)}</select></Field>
        <Field label="Storefront status"><select value={form.status} onChange={(e) => change('status', e.target.value)}>{['Active', 'Draft', 'Archived'].map((status) => <option key={status}>{status}</option>)}</select></Field>
        <Field wide label="Short description" hint="Shown beside the product image and in the catalog."><textarea rows={4} value={form.detail || ''} onChange={(e) => change('detail', e.target.value)} placeholder="A concise description of the piece, material and design."/></Field>
      </div></Section>}
      {tab === 1 && <><Section title="Pricing & inventory" description="Set the retail price in INR and the number of available pieces.">
        <div className="pwe-stock-summary"><div><span>Available units</span><strong>{Number(form.stock || 0).toLocaleString('en-IN')}</strong></div><div><span>Stock status</span><strong>{Number(form.stock) > 5 ? 'In stock' : Number(form.stock) > 0 ? 'Low stock' : 'Out of stock'}</strong></div><div><span>Price reduction</span><strong>{Number(form.oldPrice) > Number(form.price) ? Math.round((1 - Number(form.price) / Number(form.oldPrice)) * 100) + '%' : '—'}</strong></div></div>
        <div className="pwe-grid"><Field label="Retail price (₹)"><input type="number" min="0" value={form.price} onChange={(e) => change('price', e.target.value)}/></Field><Field label="Compare-at price (₹)" hint="Optional original price for a sale."><input type="number" min="0" value={form.oldPrice} onChange={(e) => change('oldPrice', e.target.value)}/></Field><Field label="Available units"><input type="number" min="0" step="1" value={form.stock} onChange={(e) => change('stock', e.target.value)}/></Field></div>
      </Section><Section title="Size options" description="Add size or seating variants with their own prices when applicable.">
        {form.variants.map((variant, index) => <div className="pwe-inline-row" key={variant.id}><Field label="Size label"><input value={variant.label} onChange={(e) => updateItem('variants', index, { label: e.target.value })}/></Field><Field label="Price (₹)"><input type="number" min="0" value={variant.price} onChange={(e) => updateItem('variants', index, { price: e.target.value })}/></Field><button type="button" title="Remove size" onClick={() => removeItem('variants', index)}><Trash2 size={16}/></button></div>)}
        <button type="button" className="admin-secondary" onClick={() => change('variants', [...form.variants, { id: 'size-' + Date.now(), label: '', price: '' }])}><Plus size={15}/> Add size option</button>
      </Section></>}
      {tab === 2 && <><Section title="Main product image" description="The primary image appears in catalog cards and on the product page.">
        <div className="pwe-main-media"><div className="pwe-main-preview">{form.image ? <img src={form.image} alt={form.imageAlt || ''}/> : <Image size={30}/>}</div><div className="pwe-media-fields"><Field label="Image URL"><input value={form.image} onChange={(e) => change('image', e.target.value)} placeholder="https://…"/></Field><Field label="Alt text"><input value={form.imageAlt} onChange={(e) => change('imageAlt', e.target.value)}/></Field><label className="pwe-upload"><Upload size={15}/> Replace image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { upload(event.target.files, 'main'); event.target.value = '' }}/></label></div></div>
      </Section>{mediaList('mediaGallery', 'Product gallery', 'Add room views, close-ups and other angles. Reorder images to control the gallery.')}{mediaList('detailImages', 'Product detail images', 'Add material close-ups or diagrams to appear with product details.')}</>}
      {tab === 3 && <><Section title="Product content sections" description="Create and arrange the content tabs shown on this product’s storefront page.">
        {form.contentSections.map((section, index) => <div className="pwe-content-section" key={index}><div className="pwe-section-top"><Field label="Storefront tab title"><input value={section.title} onChange={(e) => updateItem('contentSections', index, { title: e.target.value })}/></Field><div className="pwe-row-actions"><button type="button" title="Move section up" disabled={!index} onClick={() => moveItem('contentSections', index, -1)}><ArrowUp size={15}/></button><button type="button" title="Move section down" disabled={index === form.contentSections.length - 1} onClick={() => moveItem('contentSections', index, 1)}><ArrowDown size={15}/></button><button type="button" title="Delete section" onClick={() => removeItem('contentSections', index)}><Trash2 size={15}/></button></div></div><TextEditor value={section.body} onChange={(body) => updateItem('contentSections', index, { body })}/></div>)}
        <button type="button" className="admin-secondary" onClick={() => change('contentSections', [...form.contentSections, { title: '', body: '' }])}><Plus size={15}/> Add content section</button>
      </Section></>}
      {tab === 4 && <><Section title="Product specifications" description="Add verified details such as dimensions, material, finish, assembly and care.">
        {form.specifications.map((row, index) => <div className="pwe-inline-row" key={index}><Field label="Specification"><input value={row.label} onChange={(e) => updateItem('specifications', index, { label: e.target.value })} placeholder="e.g. Width"/></Field><Field label="Value"><input value={row.value} onChange={(e) => updateItem('specifications', index, { value: e.target.value })} placeholder="e.g. 180 cm"/></Field><button type="button" title="Remove specification" onClick={() => removeItem('specifications', index)}><X size={16}/></button></div>)}
        <button type="button" className="admin-secondary" onClick={() => change('specifications', [...form.specifications, { label: '', value: '' }])}><Plus size={15}/> Add specification</button>
      </Section><Section title="Finish & colour options" description="Edit any colour name and shade. Enable the finishes customers can choose, or add your own.">
        <div className="pwe-colour-list">{form.finishPalette.map((finish, index) => <div className="pwe-colour-row" key={finish.editorId}>
          <label className="pwe-check"><input type="checkbox" checked={finish.enabled} onChange={(e) => updateItem('finishPalette', index, { enabled: e.target.checked })}/> Show on product</label>
          <Field label="Colour name"><input value={finish.name} placeholder="e.g. Walnut brown" onChange={(e) => updateItem('finishPalette', index, { name: e.target.value })}/></Field>
          <Field label="Pick colour"><input className="pwe-colour-picker" type="color" value={/^#[\da-f]{6}$/i.test(finish.color) ? finish.color : '#999999'} onChange={(e) => updateItem('finishPalette', index, { color: e.target.value })}/></Field>
          <Field label="Hex code"><input value={finish.color} maxLength={7} placeholder="#123456" onChange={(e) => updateItem('finishPalette', index, { color: e.target.value })}/></Field>
          <button type="button" className="pwe-colour-remove" title="Remove colour" aria-label={`Remove ${finish.name || 'colour'}`} onClick={() => removeItem('finishPalette', index)}><Trash2 size={16}/></button>
        </div>)}</div>
        <button type="button" className="admin-secondary" onClick={() => change('finishPalette', [...form.finishPalette, { editorId: Date.now(), name: '', color: '#a77a4d', enabled: true }])}><Plus size={15}/> Add custom colour</button>
      </Section></>}
    </div>
    <footer className="pwe-footer"><span>{uploading ? 'Processing image…' : 'Changes apply after saving.'}</span><div><button type="button" className="admin-secondary" onClick={cancel}>Cancel</button><button type="button" className="admin-primary" disabled={uploading} onClick={save}><Check size={16}/> Save product</button></div></footer>
  </div>
}
