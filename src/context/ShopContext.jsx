import { useEffect, useMemo, useState } from 'react'
import { ShopContext } from './shop-context'

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => read('hearth-form-cart', []))
  const [wishlist, setWishlist] = useState(() => read('hearth-form-wishlist', []))
  useEffect(() => localStorage.setItem('hearth-form-cart', JSON.stringify(cart)), [cart])
  useEffect(() => localStorage.setItem('hearth-form-wishlist', JSON.stringify(wishlist)), [wishlist])

  const value = useMemo(() => ({
    cart,
    wishlist,
    addToCart: (product, quantity = 1) => setCart((current) => {
      const existing = current.find((item) => item.id === product.id)
      return existing ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item) : [...current, { id: product.id, quantity }]
    }),
    updateQuantity: (id, quantity) => setCart((current) => quantity < 1 ? current.filter((item) => item.id !== id) : current.map((item) => item.id === id ? { ...item, quantity } : item)),
    removeFromCart: (id) => setCart((current) => current.filter((item) => item.id !== id)),
    clearCart: () => setCart([]),
    toggleWishlist: (product) => setWishlist((current) => current.some((item) => item.id === product.id) ? current.filter((item) => item.id !== product.id) : [...current, { id: product.id }]),
    isWishlisted: (id) => wishlist.some((item) => item.id === id),
    cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
  }), [cart, wishlist])
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

