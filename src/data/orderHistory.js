const storageKey = (profile) => `sajawat-orders-${profile?.accountId || 'guest'}`

export function readOrders(profile) {
  try {
    const orders = JSON.parse(localStorage.getItem(storageKey(profile)) || '[]')
    return Array.isArray(orders) ? orders : []
  } catch { return [] }
}

export function saveOrder(profile, items, total, charges = {}, paymentMethod = 'upi', customerDetails = {}) {
  const paymentLabels = {
    upi: 'UPI',
    card: 'Credit / Debit Card',
    netbanking: 'Net Banking',
    wallet: 'Wallet',
    cod: 'Cash on Delivery',
  }
  const order = {
    id: `SN-${Date.now().toString(36).toUpperCase()}`,
    createdAt: Date.now(),
    total,
    deliveryFee: charges.deliveryFee || 0,
    handlingFee: charges.handlingFee || 0,
    status: 'Order placed',
    paymentMethod: paymentLabels[paymentMethod] || 'UPI',
    paymentStatus: paymentMethod === 'cod' ? 'Pay on delivery' : 'Paid',
    customer: customerDetails.customer || { name: profile?.name || '', email: profile?.email || '', phone: profile?.phone || '' },
    deliveryAddress: customerDetails.deliveryAddress || '',
    deliveryPreference: customerDetails.deliveryPreference || 'standard',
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
