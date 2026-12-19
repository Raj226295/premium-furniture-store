import { useLayoutEffect, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories, products } from '../../data/products'
import './CategoryBanners.css'

const extraCategories = {
  Dining: { imageId: 'willow-dining-table', note: 'Gather around the table' },
  Storage: { imageId: 'solstice-wardrobe', note: 'Space for everything' },
  Office: { imageId: 'desk', note: 'A more considered workspace' },
}

export function CategoryBanners() {
  const trackRef = useRef(null)
  const existing = new Map(categories.map((category) => [category.name, category]))
  const names = [...new Set(products.map((product) => product.category))]
  const orderedNames = [...categories.map((category) => category.name), ...names.filter((name) => !existing.has(name))]
  const banners = orderedNames.filter((name) => names.includes(name)).map((name) => ({
    name,
    image: existing.get(name)?.image || products.find((product) => product.id === extraCategories[name]?.imageId)?.image || products.find((product) => product.category === name)?.image,
    note: existing.get(name)?.note || extraCategories[name]?.note || 'Explore the collection',
  }))
  const groups = []
  for (let index = 0; index < banners.length; index += 4) groups.push(banners.slice(index, index + 4))
  const groupCount = groups.length
  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track || !groupCount) return
    let period = 0
    let position = 0
    let frame = 0
    let lastTime = 0
    let dragging = false
    let focused = false
    let resumeAt = 0
    const measure = () => {
      const children = track.children
      if (children.length <= groupCount) return
      const oldPeriod = period
      period = children[groupCount].getBoundingClientRect().left - children[0].getBoundingClientRect().left
      if (!period) return
      position = oldPeriod ? period + ((position % oldPeriod + oldPeriod) % oldPeriod) / oldPeriod * period : period
      track.scrollLeft = position
    }
    const wrap = (value) => period + ((value - period) % period + period) % period
    const tick = (time) => {
      const dt = lastTime ? Math.min(time - lastTime, 50) : 0
      lastTime = time
      if (period && !dragging && !focused && time >= resumeAt) {
        if (!document.hidden) {
          position -= dt * 0.035
        }
        const wrapped = wrap(position)
        position = wrapped
        track.scrollLeft = position
      }
      frame = requestAnimationFrame(tick)
    }
    const sync = () => { position = track.scrollLeft }
    const onScroll = () => {
      if (dragging || focused || performance.now() < resumeAt) sync()
    }
    const start = () => { dragging = true }
    const end = () => { if (dragging) { sync(); dragging = false; resumeAt = performance.now() + 800 } }
    const wheel = () => { sync(); resumeAt = performance.now() + 800 }
    const focus = (event) => {
      focused = event.target.matches(':focus-visible')
      if (focused) sync()
    }
    const blur = (event) => { if (!track.contains(event.relatedTarget)) focused = false }
    measure()
    frame = requestAnimationFrame(tick)
    track.addEventListener('pointerdown', start)
    track.addEventListener('scroll', onScroll, { passive: true })
    track.addEventListener('wheel', wheel, { passive: true })
    track.addEventListener('focusin', focus)
    track.addEventListener('focusout', blur)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    return () => {
      cancelAnimationFrame(frame)
      track.removeEventListener('pointerdown', start)
      track.removeEventListener('scroll', onScroll)
      track.removeEventListener('wheel', wheel)
      track.removeEventListener('focusin', focus)
      track.removeEventListener('focusout', blur)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      observer.disconnect()
    }
  }, [groupCount])

  return <section className="content-section categories-section category-banners" aria-labelledby="category-banners-title">
    <div className="featured-heading category-heading"><h2 id="category-banners-title">Designed for Living</h2><p>Beautiful pieces that make every moment feel special.</p><i aria-hidden="true" /></div>
    <div className="category-banner-stage">
    <div className="category-banner-track" ref={trackRef} tabIndex={0} aria-label="Scrollable categories">
      {[0, 1, 2].flatMap(copy => groups.map((group) => <div className={`category-banner-group category-banner-group-${group.length}`} key={`${copy}-${group[0].name}`} aria-hidden={copy !== 1 || undefined}>
      {group.map((category) => <div className="category-banner-wrap" key={category.name}>
        <Link className="category-banner-link" tabIndex={copy === 1 ? undefined : -1} to={`/shop?category=${encodeURIComponent(category.name)}`}>
          <img src={category.image} alt="" loading="lazy" />
          <span className="category-banner-shade" />
          <span className="category-banner-copy"><strong>{category.name}</strong><small>{category.note}</small></span>
          <ArrowUpRight className="category-banner-arrow" size={21} aria-hidden="true" />
        </Link>
      </div>)}
      </div>))}
    </div>
    </div>
  </section>
}
