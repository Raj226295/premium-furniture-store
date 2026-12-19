import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories } from '../../data/products'
import './CollectionBanner.css'

const copy = {
  'Living room': { title: 'Living room', accent: 'Collection', description: 'Comfortable pieces for gathering and unwinding.' },
  Bedroom: { title: 'Bedroom', accent: 'Retreats', description: 'Create a restful space with thoughtfully designed furniture.' },
  Lighting: { title: 'Lighting', accent: 'Edit', description: 'Bring a softer glow to every corner.' },
  Decor: { title: 'Home décor', accent: 'Details', description: 'Finish your space with character and warmth.' },
}

export function CollectionBanner() {
  const [index, setIndex] = useState(0)
  const reducedMotion = useReducedMotion()
  const category = categories[index]
  const text = copy[category.name]
  const move = (direction) => setIndex((current) => (current + direction + categories.length) % categories.length)

  return <section className="collection-banner-section" aria-label="Featured collections">
    <div className="collection-banner" aria-roledescription="carousel" aria-label="Collection banners">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={category.name} className="collection-banner-slide"
          initial={{ opacity: reducedMotion ? 1 : 0 }} animate={{ opacity: 1 }}
          exit={{ opacity: reducedMotion ? 1 : 0 }} transition={{ duration: 0.25 }}>
          <div className="collection-banner-photo" style={{ backgroundImage: `url("${category.image}")` }} />
          <div className="collection-banner-copy">
            <span>THE SAJAWAT NIKETAN COLLECTION</span>
            <h2>{text.title} <em>{text.accent}</em></h2>
            <p>{text.description}</p>
            <Link to={`/shop?category=${encodeURIComponent(category.name)}`}>Explore collection <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="collection-banner-frame" aria-hidden="true">
        {['tl', 'tr', 'bl', 'br'].map((corner) => <span key={corner} className={`collection-corner collection-corner-${corner}`}>✦</span>)}
      </div>
      <button type="button" className="collection-banner-arrow collection-banner-prev" onClick={() => move(-1)} aria-label="Previous collection"><ChevronLeft size={21} /></button>
      <button type="button" className="collection-banner-arrow collection-banner-next" onClick={() => move(1)} aria-label="Next collection"><ChevronRight size={21} /></button>
      <div className="collection-banner-dots" aria-label="Choose a collection">
        {categories.map((item, itemIndex) => <button key={item.name} type="button" aria-label={`Show ${item.name}`} aria-current={itemIndex === index ? 'true' : undefined} onClick={() => setIndex(itemIndex)} />)}
      </div>
    </div>
  </section>
}
