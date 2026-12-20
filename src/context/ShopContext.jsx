import { useEffect, useMemo, useState } from 'react'
import { ShopContext } from './shop-context'

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const readProfiles = () => {
  let localProfiles = {}
  let sessionProfiles = {}
  try { localProfiles = JSON.parse(localStorage.getItem('sajawat-demo-profiles') || '{}') } catch { localProfiles = {} }
  try { sessionProfiles = JSON.parse(sessionStorage.getItem('sajawat-demo-profiles') || '{}') } catch { sessionProfiles = {} }
  return { ...sessionProfiles, ...localProfiles }
}

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => read('hearth-form-cart', []))
  const [wishlist, setWishlist] = useState(() => read('hearth-form-wishlist', []))
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('sajawat-profile')) || null } catch { return null }
  })
  useEffect(() => {
    try {
      if (profile) {
        sessionStorage.setItem('sajawat-profile', JSON.stringify(profile))
        const profiles = readProfiles()
        if (profile.accountId) {
          profiles[profile.accountId] = profile
          localStorage.setItem('sajawat-demo-profiles', JSON.stringify(profiles))
          sessionStorage.setItem('sajawat-demo-profiles', JSON.stringify(profiles))
        }
      } else sessionStorage.removeItem('sajawat-profile')
    } catch { /* Session storage may be unavailable. */ }
  }, [profile])
  useEffect(() => localStorage.setItem('hearth-form-cart', JSON.stringify(cart)), [cart])
  useEffect(() => localStorage.setItem('hearth-form-wishlist', JSON.stringify(wishlist)), [wishlist])

  const value = useMemo(() => ({
    cart,
    wishlist,
    profile,
    signIn: ({ identifier, name, phone }) => {
      const accountId = `account:${identifier.trim().toLowerCase()}`
      const saved = readProfiles()[accountId]
      const displayName = name?.trim() || (identifier.includes('@')
        ? identifier.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()) : 'Customer')
      setProfile({
        ...(saved || {}),
        accountId,
        createdAt: saved?.createdAt || Date.now(),
        lastActiveAt: Date.now(),
        name: name?.trim() || saved?.name || displayName || 'Customer',
        email: identifier.includes('@') ? identifier : (saved?.email || ''),
        phone: phone?.trim() || saved?.phone || (identifier.includes('@') ? '' : identifier),
        addresses: saved?.addresses || [],
      })
    },
    signOut: () => setProfile(null),
    updateProfile: (changes) => setProfile((current) => current ? { ...current, ...changes } : current),
    addToCart: (product, quantity = 1) => setCart((current) => {
      const selectedStyle = product.selectedStyle || ''
      const selectedFinish = product.selectedFinish || ''
      const cartKey = `${product.id}::${selectedStyle}::${selectedFinish}`
      const matchesLine = (item) => item.cartKey === cartKey || (!item.cartKey && !selectedStyle && !selectedFinish && item.id === product.id)
      const existing = current.find(matchesLine)
      const line = { id: product.id, cartKey, quantity, unitPrice: product.price, selectedStyle, selectedFinish }
      return existing ? current.map((item) => matchesLine(item) ? { ...item, ...line, quantity: item.quantity + quantity } : item) : [...current, line]
    }),
    updateQuantity: (cartKey, quantity) => setCart((current) => quantity < 1 ? current.filter((item) => (item.cartKey || item.id) !== cartKey) : current.map((item) => (item.cartKey || item.id) === cartKey ? { ...item, quantity } : item)),
    removeFromCart: (cartKey) => setCart((current) => current.filter((item) => (item.cartKey || item.id) !== cartKey)),
    clearCart: () => setCart([]),
    toggleWishlist: (product) => setWishlist((current) => current.some((item) => item.id === product.id) ? current.filter((item) => item.id !== product.id) : [...current, { id: product.id }]),
    isWishlisted: (id) => wishlist.some((item) => item.id === id),
    cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
  }), [cart, wishlist, profile])
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

