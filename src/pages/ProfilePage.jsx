import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ChevronRight, Heart, LogOut, MapPin, Package, Pencil, ShoppingBag, Mail, LifeBuoy, X } from 'lucide-react'
import { useShop } from '../hooks/useShop'
import { SavedAddressesDialog } from '../components/profile/SavedAddressesDialog'
import './ProfilePage.css'

const shortcuts = [
  { label: 'Orders', Icon: Package, to: '/orders' },
  { label: 'Shopping bag', Icon: ShoppingBag, to: '/cart' },
  { label: 'Saved', Icon: Heart, to: '/wishlist' },
]
function ProfileDialog({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className="profile-dialog" onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <div className="profile-dialog-heading"><h2>{title}</h2><button type="button" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
    {children}
  </dialog>
}

export function ProfilePage() {
  const { profile, updateProfile, signOut } = useShop()
  const navigate = useNavigate()
  const [panel, setPanel] = useState(null)
  if (!profile) return <Navigate to="/login" replace />

  const displayName = (typeof profile.name === 'string' && profile.name.trim()) ||
    (typeof profile.displayName === 'string' && profile.displayName.trim()) ||
    (typeof profile.email === 'string' && profile.email.split('@')[0]) || 'Customer'
  const contactLabel = [profile.email, profile.phone].find((value) => typeof value === 'string' && value.trim()) || ''

  const saveProfile = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    updateProfile({ name: String(data.get('name')).trim(), email: String(data.get('email')).trim(), phone: String(data.get('phone')).trim() })
    setPanel(null)
  }
  const logout = () => { signOut(); navigate('/login', { replace: true }) }

  return <section className="profile-page">
    <div className="profile-container">
      <h1>Profile</h1>
      <div className="profile-identity">
        <div className="profile-avatar" aria-hidden="true">{displayName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</div>
        <div className="profile-identity-copy"><h2>{displayName}</h2>{contactLabel && <p>{contactLabel}</p>}</div>
        <button type="button" className="profile-edit" onClick={() => setPanel('edit')}><Pencil size={16} /> Edit profile</button>
      </div>
      <div className="profile-shortcuts">{shortcuts.map(({ label, Icon, to }) => <Link key={label} to={to}>
        <span className="profile-icon"><Icon size={23} /></span><strong>{label}</strong><ChevronRight className="profile-chevron" size={17} />
      </Link>)}</div>
      <div className="profile-settings">
        <button type="button" onClick={() => setPanel('addresses')}><span className="profile-icon"><MapPin size={20} /></span><strong>Saved addresses</strong><ChevronRight className="profile-chevron" size={17} /></button>
        <Link to="/help"><span className="profile-icon"><LifeBuoy size={20} /></span><strong>Help &amp; support</strong><ChevronRight className="profile-chevron" size={17} /></Link>
        <Link to="/contact"><span className="profile-icon"><Mail size={20} /></span><strong>Contact us</strong><ChevronRight className="profile-chevron" size={17} /></Link>
      </div>
      <button className="profile-logout" type="button" onClick={logout}><LogOut size={19} /> Log out</button>
    </div>
    {panel === 'edit' && <ProfileDialog title="Edit profile" onClose={() => setPanel(null)}>
      <form className="profile-form" onSubmit={saveProfile}>
        <label>Name<input name="name" defaultValue={displayName} required /></label>
        <label>Email<input name="email" type="email" defaultValue={profile.email} /></label>
        <label>Mobile number<input name="phone" type="tel" defaultValue={profile.phone} /></label>
        <button type="submit">Save changes</button>
      </form>
    </ProfileDialog>}
    {panel === 'addresses' && <SavedAddressesDialog profile={profile} updateProfile={updateProfile} onClose={() => setPanel(null)} />}
  </section>
}
