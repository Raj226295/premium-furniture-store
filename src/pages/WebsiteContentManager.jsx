import { useState } from 'react'
import { BadgeCheck, Check, ChevronDown, ChevronUp, Clock3, CreditCard, Image, MapPin, PackageCheck, Plus, RotateCcw, ShieldCheck, Sparkles, Trash2, Truck, Upload } from 'lucide-react'
import { announcementDefaults, bannerImageStyle, getBanner, getCollectionBanner, getCollectionBanners, readSiteContent, siteContentKey } from '../data/siteContent'
import { readImage } from './ProductWorkspaceEditor'
import './WebsiteContentManager.css'

const groups = [
  { name: 'Home page', items: [['homeHero', 'Main hero banner'], ['homePromo', 'Promotion banner'], ['homeStory', 'Our Story section']] },
  { name: 'Home collections', items: [] },
  { name: 'Our Story page', items: [['aboutHero', 'Story hero banner'], ['aboutJourney', 'Journey image'], ['aboutCollection', 'Collection banner']] },
  { name: 'Home ribbon', items: [] },
]
const positions = [
  ['left top', 'Top left'], ['center top', 'Top centre'], ['right top', 'Top right'],
  ['left center', 'Left'], ['center', 'Centre'], ['right center', 'Right'],
  ['left bottom', 'Bottom left'], ['center bottom', 'Bottom centre'], ['right bottom', 'Bottom right'],
]
const horizontalPositionFor = (position = 'center') => position.includes('left') ? 0 : position.includes('right') ? 100 : 50
const ribbonIcons = { MapPin, CreditCard, Sparkles, BadgeCheck, PackageCheck, Truck, ShieldCheck, Clock3 }
const ribbonItemsFor = (value) => Array.isArray(value.announcementItems) ? value.announcementItems : [
  ...(value.announcement ? [{ text: value.announcement, icon: 'BadgeCheck', visible: true }] : []),
  ...announcementDefaults,
]

export function WebsiteContentManager({ notify }) {
  const [content, setContent] = useState(readSiteContent)
  const [group, setGroup] = useState(0)
  const [selection, setSelection] = useState('homeHero')
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newRibbonText, setNewRibbonText] = useState('')
  const [newRibbonIcon, setNewRibbonIcon] = useState('BadgeCheck')
  const [newRibbonImage, setNewRibbonImage] = useState('')
  const [ribbonAdding, setRibbonAdding] = useState(false)
  const collectionNames = Object.keys(getCollectionBanners(content))
  const items = group === 1 ? collectionNames.map((name) => [name, name]) : groups[group].items
  const ribbonItems = ribbonItemsFor(content)
  const selected = items.some(([key]) => key === selection) ? selection : items[0]?.[0]
  const banner = group === 1 ? getCollectionBanner(selected, content) : getBanner(selected, content)
  const change = (field, value) => {
    const section = group === 1 ? 'collectionBanners' : 'banners'
    setContent((current) => ({ ...current, [section]: { ...current[section], [selected]: { ...current[section]?.[selected], [field]: value } } }))
    setDirty(true); setError('')
  }
  const reset = () => {
    const section = group === 1 ? 'collectionBanners' : 'banners'
    setContent((current) => {
      const entries = { ...current[section] }
      delete entries[selected]
      return { ...current, [section]: entries, ...(selected === 'homeHero' ? { heroTitle: '', heroSubtitle: '' } : {}) }
    })
    setDirty(true); setError('')
  }
  const upload = async (file) => {
    if (!file) return
    setBusy(true); setError('')
    try { change('image', await readImage(file)) } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }
  const save = () => {
    try { localStorage.setItem(siteContentKey, JSON.stringify(content)); window.dispatchEvent(new Event('sajawat-site-content-updated')); setDirty(false); notify('Website content saved.') }
    catch { setError('Browser storage is full. Use image URLs or smaller images and try again.') }
  }
  const updateRibbonItem = (index, changes) => {
    const next = [...ribbonItems]
    next[index] = { ...next[index], ...changes }
    setContent((current) => ({ ...current, announcementItems: next, announcement: '' })); setDirty(true); setError('')
  }
  const uploadRibbonIcon = async (file, index = null) => {
    if (!file) return
    setBusy(true); setError('')
    try {
      const iconImage = await readImage(file)
      if (index === null) setNewRibbonImage(iconImage)
      else updateRibbonItem(index, { iconImage })
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }
  const moveRibbonItem = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= ribbonItems.length) return
    const next = [...ribbonItems]
    ;[next[index], next[target]] = [next[target], next[index]]
    setContent((current) => ({ ...current, announcementItems: next, announcement: '' })); setDirty(true)
  }
  const addRibbonItem = (event) => {
    event.preventDefault()
    const text = newRibbonText.trim()
    if (!text) return
    setContent((current) => ({ ...current, announcement: '', announcementItems: [...ribbonItemsFor(current), { text, icon: newRibbonIcon, iconImage: newRibbonImage, visible: true }] }))
    setNewRibbonText(''); setNewRibbonImage(''); setRibbonAdding(false); setDirty(true); setError('')
  }
  const addCollection = (event) => {
    event.preventDefault()
    const name = newName.trim()
    if (!name || [...collectionNames, ...(content.hiddenCollections || [])].some((item) => item.toLowerCase() === name.toLowerCase())) {
      setError('Enter a unique collection name.'); return
    }
    setContent((current) => ({ ...current, customCollections: [...(current.customCollections || []), name] }))
    setSelection(name); setNewName(''); setAdding(false); setDirty(true); setError('')
  }
  const deleteCollection = () => {
    if (!selected || !window.confirm(`Remove ${selected} from home collections and the menu? Products will remain in the catalog.`)) return
    setContent((current) => ({ ...current, hiddenCollections: [...(current.hiddenCollections || []), selected] }))
    setSelection(''); setDirty(true); setError('')
  }
  const restoreCollection = (name) => {
    setContent((current) => ({ ...current, hiddenCollections: (current.hiddenCollections || []).filter((item) => item !== name) }))
    setSelection(name); setDirty(true)
  }
  return <div className="website-content-manager">
    <div className="website-content-tabs" role="tablist" aria-label="Website sections">{groups.map((item, index) => <button type="button" role="tab" aria-selected={group === index} key={item.name} className={group === index ? 'active' : ''} onClick={() => { setGroup(index); setSelection(groups[index].items[0]?.[0] || collectionNames[0]); setError('') }}>{item.name}</button>)}</div>
    {group !== 3 && <section className="admin-panel website-content-panel">
      <div className="website-content-heading"><span><Image size={20}/></span><div><h2>{groups[group].name}</h2><p>Choose a banner to edit its image and text.</p></div></div>
      {group === 1 && <div className="website-add-collection">
        {adding ? <form onSubmit={addCollection}><label className="admin-field">Collection name<input autoFocus required maxLength={50} value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="e.g. Outdoor furniture"/></label><button type="submit" className="admin-primary"><Plus size={15}/> Add collection</button><button type="button" className="admin-secondary" onClick={() => { setAdding(false); setNewName(''); setError('') }}>Cancel</button></form>
          : <button type="button" className="admin-secondary" onClick={() => { setAdding(true); setError('') }}><Plus size={16}/> Add new collection</button>}
        {!!content.hiddenCollections?.length && <div className="website-hidden-collections"><span>Removed collections</span>{content.hiddenCollections.map((name) => <button type="button" className="admin-secondary" key={name} onClick={() => restoreCollection(name)}><RotateCcw size={14}/> Restore {name}</button>)}</div>}
      </div>}
      <div className="website-banner-choices">{items.map(([key, label]) => {
        const item = group === 1 ? getCollectionBanner(key, content) : getBanner(key, content)
        return <button type="button" key={key} className={selected === key ? 'active' : ''} onClick={() => { setSelection(key); setError('') }}><img src={item.image} alt=""/><span>{label}</span></button>
      })}</div>
      {selected && <><div className="website-banner-editor">
        <div className="website-banner-preview">{banner.image ? <img src={banner.image} alt={banner.alt || ''} style={bannerImageStyle(banner)}/> : <Image size={28}/>}</div>
        <div className="website-banner-fields">
          <label className="admin-field">Image URL<input value={banner.image?.startsWith('data:') ? '' : banner.image || ''} placeholder={banner.image?.startsWith('data:') ? 'Uploaded image selected' : 'https://…'} onChange={(event) => change('image', event.target.value)}/></label>
          <label className="website-upload"><Upload size={16}/> Upload image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { upload(event.target.files[0]); event.target.value = '' }}/></label>
          <small>PNG, JPG or WebP, up to 8 MB.</small>
          <div className="website-image-controls">
            <label className="admin-field">Image fit<select value={banner.fit || 'cover'} onChange={(event) => change('fit', event.target.value)}><option value="cover">Fill and crop</option><option value="contain">Show full image</option></select></label>
            <label className="admin-field">Image position<select value={banner.position || 'center'} onChange={(event) => { change('position', event.target.value); change('positionX', undefined) }}>{positions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <label className="admin-field website-image-horizontal">Move image left / right · {banner.positionX ?? horizontalPositionFor(banner.position || 'center')}%<input aria-label="Move image left or right" type="range" min="0" max="100" step="1" value={banner.positionX ?? horizontalPositionFor(banner.position || 'center')} onChange={(event) => change('positionX', Number(event.target.value))}/><span><span>Left</span><span>Right</span></span></label>
            <label className="admin-field">Image zoom · {banner.zoom || 100}%<input type="range" min="100" max="180" step="5" value={banner.zoom || 100} onChange={(event) => change('zoom', Number(event.target.value))}/></label>
            {group === 1 && <label className="admin-field">Collection card size<select value={banner.cardSize || 'auto'} onChange={(event) => change('cardSize', event.target.value)}><option value="auto">Automatic</option><option value="large">Large</option><option value="standard">Standard</option><option value="wide">Wide</option></select></label>}
          </div>
          <label className="admin-field">Image description<input value={banner.alt || ''} onChange={(event) => change('alt', event.target.value)}/></label>
          <label className="admin-field">Heading<input value={banner.title || ''} onChange={(event) => change('title', event.target.value)}/></label>
          {(group === 1 || selected === 'homeStory') && <label className="admin-field">Heading accent<input value={banner.accent || ''} onChange={(event) => change('accent', event.target.value)}/></label>}
          {group !== 1 && <label className="admin-field">Small heading<input value={banner.kicker || ''} onChange={(event) => change('kicker', event.target.value)}/></label>}
          <label className="admin-field">Description<textarea rows="3" value={banner.subtitle || ''} onChange={(event) => change('subtitle', event.target.value)}/></label>
        </div>
      </div>
      <div className="website-banner-actions"><button type="button" className="admin-secondary" onClick={reset}><RotateCcw size={15}/> Reset this banner</button>
        {group === 1 && <button type="button" className="admin-secondary website-delete" onClick={deleteCollection}><Trash2 size={15}/> Delete collection</button>}
      </div></>}
    </section>}
    {group === 3 && <section className="admin-panel website-content-panel website-ribbon-panel">
      <div className="website-content-heading"><span><Truck size={20}/></span><div><h2>Home page ribbon</h2><p>Manage the messages shown in the moving green strip at the top of your website.</p></div></div>
      <div className="website-ribbon-list">{ribbonItems.map((item, index) => {
        const Icon = ribbonIcons[item.icon] || BadgeCheck
        return <article className={`website-ribbon-item${item.visible === false ? ' is-hidden' : ''}`} key={`${index}-${item.text}`}>
          <span className="website-ribbon-icon">{item.iconImage ? <img src={item.iconImage} alt="Custom ribbon icon preview"/> : <Icon size={17}/>}</span>
          <label className="admin-field website-ribbon-text">Message<input maxLength={100} value={item.text || ''} onChange={(event) => updateRibbonItem(index, { text: event.target.value })}/></label>
          <label className="admin-field website-ribbon-icon-select">Icon<select value={item.icon || 'BadgeCheck'} onChange={(event) => updateRibbonItem(index, { icon: event.target.value, iconImage: '' })}>{Object.keys(ribbonIcons).map((name) => <option key={name} value={name}>{name.replace(/([A-Z])/g, ' $1').trim()}</option>)}</select></label>
          <label className="website-ribbon-upload"><Upload size={14}/>{item.iconImage ? 'Change icon image' : 'Upload icon'}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { uploadRibbonIcon(event.target.files[0], index); event.target.value = '' }}/></label>
          <label className="website-ribbon-visible"><input type="checkbox" checked={item.visible !== false} onChange={(event) => updateRibbonItem(index, { visible: event.target.checked })}/> Show</label>
          <div className="website-ribbon-actions"><button type="button" className="admin-secondary" aria-label={`Move message ${index + 1} up`} title="Move up" disabled={index === 0} onClick={() => moveRibbonItem(index, -1)}><ChevronUp size={15}/></button><button type="button" className="admin-secondary" aria-label={`Move message ${index + 1} down`} title="Move down" disabled={index === ribbonItems.length - 1} onClick={() => moveRibbonItem(index, 1)}><ChevronDown size={15}/></button><button type="button" className="admin-secondary website-delete" aria-label={`Delete message: ${item.text}`} title="Delete message" onClick={() => { setContent((current) => ({ ...current, announcement: '', announcementItems: ribbonItemsFor(current).filter((_, itemIndex) => itemIndex !== index) })); setDirty(true) }}><Trash2 size={15}/></button></div>
        </article>
      })}</div>
      {ribbonAdding ? <form className="website-ribbon-add" onSubmit={addRibbonItem}><label className="admin-field">New ribbon message<input autoFocus required maxLength={100} value={newRibbonText} onChange={(event) => setNewRibbonText(event.target.value)} placeholder="e.g. Free assembly on selected furniture"/></label><label className="admin-field">Icon<select value={newRibbonIcon} onChange={(event) => setNewRibbonIcon(event.target.value)}>{Object.keys(ribbonIcons).map((name) => <option key={name} value={name}>{name.replace(/([A-Z])/g, ' $1').trim()}</option>)}</select></label><label className="website-ribbon-upload"><Upload size={14}/>{newRibbonImage ? 'Change icon image' : 'Upload icon'}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { uploadRibbonIcon(event.target.files[0]); event.target.value = '' }}/></label>{newRibbonImage && <img className="website-ribbon-new-preview" src={newRibbonImage} alt="Uploaded ribbon icon preview"/>}<button type="submit" className="admin-primary"><Plus size={15}/> Add message</button><button type="button" className="admin-secondary" onClick={() => { setRibbonAdding(false); setNewRibbonText(''); setNewRibbonImage('') }}>Cancel</button></form> : <button type="button" className="admin-secondary" onClick={() => setRibbonAdding(true)}><Plus size={16}/> Add ribbon message</button>}
    </section>}
    {error && <p className="pwe-error" role="alert">{error}</p>}
    <div className="website-content-footer"><span>{dirty ? 'Unsaved changes' : 'Content saved in this browser'}</span><button type="button" className="admin-primary" disabled={busy || !dirty} onClick={save}><Check size={16}/> {busy ? 'Processing image…' : 'Save website content'}</button></div>
  </div>
}
