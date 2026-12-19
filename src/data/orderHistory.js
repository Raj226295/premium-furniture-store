const storageKey = (profile) => `sajawat-orders-${profile?.accountId || 'guest'}`

export function readOrders(profile) {
  try {
    const orders = JSON.parse(localStorage.getItem(storageKey(profile)) || '[]')
    return Array.isArray(orders) ? orders : []
  } catch { return [] }
}

export function saveDemoOrder(profile, items, total) {
  const order = {
    id: `SN-${Date.now().toString(36).toUpperCase()}`,
    createdAt: Date.now(),
    status: 'Demo confirmed',
    total,
    items: items.map(({ id, product, quantity, unitPrice, selectedStyle, selectedFinish }) => ({
      id, name: product.name, image: product.image, quantity,
      unitPrice: unitPrice ?? product.price, selectedStyle, selectedFinish,
    })),
  }
  try {
    localStorage.setItem(storageKey(profile), JSON.stringify([order, ...readOrders(profile)]))
    return order
  } catch { return null }
}
