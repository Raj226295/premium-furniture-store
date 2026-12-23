import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { products } from '../../data/products'
import { getPageMetadata, getSiteOrigin } from '../../lib/seo'

function setMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

export function SeoMetadata() {
  const { pathname } = useLocation()
  useEffect(() => {
    const page = getPageMetadata(pathname, products)
    document.title = page.title
    setMeta('name', 'description', page.description)
    setMeta('name', 'robots', page.indexable ? 'index, follow' : 'noindex, follow')
    setMeta('property', 'og:title', page.title)
    setMeta('property', 'og:description', page.description)
    setMeta('property', 'og:type', page.type)
    const configuredOrigin = getSiteOrigin(import.meta.env.VITE_SITE_URL)
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
    const origin = configuredOrigin || (local ? '' : window.location.origin)
    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (page.indexable && origin) {
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.appendChild(canonical)
      }
      canonical.href = `${origin}${pathname.replace(/\/+$/, '') || '/'}`
      setMeta('property', 'og:url', canonical.href)
    } else {
      canonical?.remove()
      document.head.querySelector('meta[property="og:url"]')?.remove()
    }
  }, [pathname])
  return null
}
