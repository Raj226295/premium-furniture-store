export const brand = 'Sajawat Niketan'

export const publicPages = {
  '/': ['Premium Furniture & Home Décor', 'Explore furniture and home décor from Sajawat Niketan, including sofas, lighting, dining and storage collections.'],
  '/shop': ['Furniture Collections', 'Browse the latest furniture, lighting and home décor collections at Sajawat Niketan.'],
  '/about': ['Our Story', 'Learn about Sajawat Niketan and our approach to furniture and home décor.'],
  '/contact': ['Contact Us', 'Get in touch with the Sajawat Niketan team.'],
  '/help': ['Help & Support', 'Find help with orders, delivery and returns at Sajawat Niketan.'],
  '/shipping': ['Shipping & Delivery', 'Read the Sajawat Niketan shipping and delivery information.'],
  '/returns': ['Returns & Exchanges', 'Read the Sajawat Niketan returns and exchanges policy.'],
  '/terms': ['Terms & Conditions', 'Read the Sajawat Niketan terms and conditions.'],
  '/privacy': ['Privacy Policy', 'Read the Sajawat Niketan privacy policy.'],
}

export function getPageMetadata(pathname, products) {
  const path = pathname.replace(/\/+$/, '') || '/'
  const product = path.startsWith('/product/')
    ? products.find((item) => item.id === path.slice('/product/'.length))
    : null
  const page = product ? [product.name, product.detail] : publicPages[path]
  return {
    title: page ? `${page[0]} | ${brand}` : brand,
    description: page?.[1] || 'Sajawat Niketan furniture and home décor store.',
    indexable: Boolean(page),
    type: product ? 'product' : 'website',
  }
}

export function getSiteOrigin(value) {
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.origin : ''
  } catch { return '' }
}
