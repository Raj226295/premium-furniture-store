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
  }), [cart, wishlist])
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

