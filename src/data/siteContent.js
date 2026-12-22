import furnitureHero from '../assets/furniture-hero.jpg'
import livingRoomHero from '../assets/modern-living-hero.png'
import { categories, products } from './products'

export const siteContentKey = 'sajawat-site-content'
export const announcementDefaults = [
  { text: 'Free delivery in Purnia & nearby areas', icon: 'MapPin', visible: true },
  { text: 'Easy EMI available', icon: 'CreditCard', visible: true },
  { text: 'Custom fabric & finish options', icon: 'Sparkles', visible: true },
  { text: 'Premium furniture, thoughtfully made', icon: 'BadgeCheck', visible: true },
  { text: 'Track your order anytime', icon: 'PackageCheck', visible: true },
]
const remote = (id, width = 1500) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`

export const bannerDefaults = {
  homeHero: { title: 'ELEVATE YOUR SPACE', subtitle: 'Discover Timeless Furniture & Elegant Home Décor', image: furnitureHero, alt: 'Furniture in a warm interior', kicker: 'DESIGNED FOR MODERN LIVING' },
  homePromo: { title: 'Make room for something lovely.', subtitle: 'A small change can make the whole room feel new.', image: remote('photo-1616486338812-3dadae4b4ace'), alt: 'Warm, light-filled living room', kicker: 'THE SAJAWAT NIKETAN EDIT' },
  homeStory: { title: 'Designed for living,', accent: 'made for belonging.', subtitle: 'We believe a beautiful home is built around the things that matter. Thoughtful furniture, natural textures, and timeless designs that bring comfort, character, and warmth to every space.', image: livingRoomHero, alt: 'A warm, thoughtfully furnished living room', kicker: 'A HOME THAT FEELS LIKE YOU' },
  aboutHero: { title: 'About Sajawat Niketan', subtitle: 'A furniture brand built on the belief that every space deserves comfort, style and a personal touch.', image: remote('photo-1616486338812-3dadae4b4ace', 1800), alt: 'Warm furnished living room', kicker: 'OUR STORY' },
  aboutJourney: { title: 'A Simple Beginning', subtitle: 'Sajawat Niketan started with a simple idea — to bring beautiful, durable and functional furniture to homes and workspaces.', image: remote('photo-1567538096630-e0c55bd6374c', 1200), alt: 'Accent chair in a sunlit home', kicker: 'OUR JOURNEY' },
  aboutCollection: { title: 'Experience Our Collection', subtitle: 'Discover furniture that fits your style and space.', image: remote('photo-1617104678098-de229db51175', 1800), alt: 'Furniture collection interior', kicker: 'VISIT OUR STORE' },
}

const collectionCopy = {
  'Living room': { title: 'Living room', accent: 'Collection', subtitle: 'Comfortable pieces for gathering and unwinding.' },
  Bedroom: { title: 'Bedroom', accent: 'Retreats', subtitle: 'Create a restful space with thoughtfully designed furniture.' },
  Lighting: { title: 'Lighting', accent: 'Edit', subtitle: 'Bring a softer glow to every corner.' },
  Decor: { title: 'Home décor', accent: 'Details', subtitle: 'Finish your space with character and warmth.' },
}
export function getCollectionBanners(content = readSiteContent()) {
  const names = [...new Set([...categories.map((category) => category.name), ...products.map((product) => product.category), ...(content.customCollections || [])])].filter((name) => !(content.hiddenCollections || []).includes(name))
  return Object.fromEntries(names.map((name) => {
    const category = categories.find((item) => item.name === name)
    return [name, { title: name, accent: 'Collection', subtitle: category?.note || 'Explore the collection', image: category?.image || products.find((product) => product.category === name)?.image || furnitureHero, alt: `${name} furniture`, ...collectionCopy[name], ...content.collectionBanners?.[name] }]
  }))
}
export function readSiteContent() {
  try { return JSON.parse(localStorage.getItem(siteContentKey) || '{}') || {} } catch { return {} }
}
export function getBanner(key, content = readSiteContent()) {
  const legacy = key === 'homeHero' ? { ...(content.heroTitle ? { title: content.heroTitle } : {}), ...(content.heroSubtitle ? { subtitle: content.heroSubtitle } : {}) } : {}
  return { ...bannerDefaults[key], ...legacy, ...content.banners?.[key] }
}
export function getCollectionBanner(name, content = readSiteContent()) {
  return getCollectionBanners(content)[name] || { title: name, accent: 'Collection', subtitle: 'Explore the collection', image: furnitureHero, alt: name }
}

export function bannerImageStyle(banner) {
  const presetPosition = banner.position || 'center'
  const horizontalPosition = Number.isFinite(Number(banner.positionX)) && banner.positionX !== ''
    ? `${Number(banner.positionX)}%`
    : presetPosition
  const verticalPosition = presetPosition.includes('top') ? 'top' : presetPosition.includes('bottom') ? 'bottom' : 'center'
  return {
    objectFit: banner.fit || 'cover',
    objectPosition: banner.positionX === undefined ? presetPosition : `${horizontalPosition} ${verticalPosition}`,
    scale: (banner.zoom || 100) / 100,
  }
}
