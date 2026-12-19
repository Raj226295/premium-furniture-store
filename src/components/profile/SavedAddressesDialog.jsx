import { useEffect, useRef, useState } from 'react'
import { Check, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react'
import './SavedAddressesDialog.css'

const fields = [
  ['label', 'Address label', 'Home, Work'], ['recipient', 'Recipient name', 'Full name'],
  ['phone', 'Phone number', 'Mobile number'], ['street', 'Street address', 'House number and street'],
  ['landmark', 'Landmark', 'Nearby landmark'], ['city', 'City', 'City'],
  ['state', 'State', 'State'], ['postalCode', 'PIN code', 'PIN code'],
]

function formatAddress(values) {
  return [values.street, values.landmark && `Near ${values.landmark}`,
    [values.city, values.postalCode].filter(Boolean).join(' - '), values.state].filter(Boolean).join(', ')
}

export function SavedAddressesDialog({ profile, updateProfile, onClose }) {
  const dialogRef = useRef(null)
  const [editor, setEditor] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const addresses = profile.addresses || []
  const defaultId = addresses.some((item) => item.id === profile.defaultAddressId)
    ? profile.defaultAddressId : addresses[0]?.id

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const save = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const values = Object.fromEntries(fields.map(([key]) => [key, String(form.get(key) || '').trim()]))
    const id = editor.id || globalThis.crypto?.randomUUID?.() || `address-${Date.now()}`
    const entry = { ...values, id, address: formatAddress(values) }
    const next = editor.id ? addresses.map((item) => item.id === id ? entry : item) : [...addresses, entry]
    updateProfile({ addresses: next, defaultAddressId: form.get('default') ? id : defaultId || id })
    setEditor(null)
  }
  const remove = (id) => {
    const next = addresses.filter((item) => item.id !== id)
    updateProfile({ addresses: next, defaultAddressId: defaultId === id ? next[0]?.id : defaultId })
    setDeleteId(null)
  }

  return <dialog ref={dialogRef} className="saved-address-dialog" aria-labelledby="saved-address-title"
    onCancel={onClose} onClick={(event) => {
      if (event.target !== event.currentTarget) return
      const rect = event.currentTarget.getBoundingClientRect()
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose()
    }}>
    <div className="saved-address-header">
      <h2 id="saved-address-title">{editor ? (editor.id ? 'Edit address' : 'New address') : 'Saved addresses'}</h2>
      <div className="saved-address-header-actions">
        {!editor && <button type="button" className="saved-address-primary" onClick={() => { setDeleteId(null); setEditor({}) }}>
          <Plus size={17} /> Add new address
        </button>}
        <button type="button" className="saved-address-close" aria-label="Close addresses" onClick={onClose}><X size={20} /></button>
      </div>
    </div>
    {editor ? <form className="saved-address-form" key={editor.id || 'new'} onSubmit={save}>
      <div className="saved-address-fields">
        {fields.map(([key, label, placeholder]) => <label key={key} className={key === 'street' ? 'address-field-wide' : ''}>
          {label}<input name={key} type={key === 'phone' ? 'tel' : 'text'} placeholder={placeholder}
            defaultValue={editor[key] || ''} required={key !== 'landmark'}
            inputMode={key === 'postalCode' || key === 'phone' ? 'numeric' : undefined}
            minLength={key === 'phone' ? 10 : undefined} maxLength={key === 'postalCode' ? 6 : undefined}
            pattern={key === 'postalCode' ? '[0-9]{6}' : undefined} />
        </label>)}
      </div>
      <label className="saved-address-default-check"><input type="checkbox" name="default"
        defaultChecked={!addresses.length || editor.id === defaultId} /> Set as default address</label>
      <div className="saved-address-form-actions">
        <button type="button" onClick={() => setEditor(null)}>Cancel</button>
        <button type="submit" className="saved-address-primary">Save address</button>
      </div>
    </form> : <>
      <div className="saved-address-cards">
        {addresses.map((address) => <article className="saved-address-card" key={address.id}>
          <div className="saved-address-card-title"><MapPin size={19} /><h3>{address.label}</h3>
            {address.id === defaultId && <span>Default</span>}
          </div>
          <p>{address.recipient}</p><p>{address.address}</p>{address.phone && <p>{address.phone}</p>}
          {deleteId === address.id ? <div className="saved-address-confirm">
            <span>Delete this address?</span>
            <button type="button" onClick={() => setDeleteId(null)}>Cancel</button>
            <button type="button" onClick={() => remove(address.id)}>Delete</button>
          </div> : <div className="saved-address-card-actions">
            <button type="button" onClick={() => { setDeleteId(null); setEditor(address) }}><Pencil size={15} /> Edit</button>
            <button className="saved-address-delete" type="button" onClick={() => setDeleteId(address.id)}><Trash2 size={15} /> Delete</button>
            {address.id === defaultId ? <span className="saved-address-default"><Check size={15} /> Default address</span>
              : <button className="saved-address-make-default" type="button" onClick={() => updateProfile({ defaultAddressId: address.id })}>Set as default</button>}
          </div>}
        </article>)}
        {!addresses.length && <p className="saved-address-empty">No saved addresses.</p>}
      </div>
    </>}
  </dialog>
}
