import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { categories, products } from '../../data/products'
import './CustomerStories.css'

const productImage = (id) => products.find((product) => product.id === id)?.image
const roomImage = (name) => categories.find((category) => category.name === name)?.image

const stories = [
  { name: 'Aarav Mehta', quote: 'The chair I didn’t know I needed. It has become everyone’s favorite spot.', photos: [productImage('woven-lounge-chair'), roomImage('Living room')] },
  { name: 'Meera Kapoor', quote: 'Beautifully simple, and somehow makes the whole room feel more settled.', photos: [productImage('oak-coffee-table'), roomImage('Bedroom')] },
  { name: 'Ishaan Rao', quote: 'The finish feels considered, and the proportions are just right in our space.', photos: [productImage('oak-sideboard'), productImage('linen-sofa')] },
  { name: 'Anaya Shah', quote: 'A lovely piece that makes our living room feel warmer and more personal.', photos: [productImage('ceramic-vase'), roomImage('Living room')] },
  { name: 'Rohan Das', quote: 'The materials and quiet details make this feel special every single day.', photos: [productImage('willow-dining-table'), roomImage('Bedroom')] },
  { name: 'Diya Patel', quote: 'Thoughtful design, a comfortable seat, and exactly the calm look we wanted.', photos: [productImage('reading-chair'), productImage('meadow-sofa')] },
]

export function CustomerStories() {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const reducedMotion = useReducedMotion()
  const story = stories[index]

  useEffect(() => {
    if (!playing || reducedMotion) return
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % stories.length), 6500)
    return () => window.clearInterval(timer)
  }, [playing, reducedMotion])

  return <section className="customer-stories" aria-labelledby="customer-stories-title">
    <div className="customer-stories-inner">
      <div className="customer-stories-heading">
        <h2 id="customer-stories-title">What Customers Are Saying</h2>
      </div>
      <div className="customer-stories-banner">
        <div className="customer-stories-intro">
          <p>Homes filled<br /><em>with stories.</em></p>
          <span className="customer-stories-rule" aria-hidden="true" />
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div className="customer-story-feature" key={story.name}
            initial={reducedMotion ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -5 }}
            transition={{ duration: 0.3 }}>
            <div className="customer-story-photos" aria-label="Furniture inspiration photos">
              {story.photos.map((photo) => <div className="customer-story-photo" key={photo}>
                <div className="customer-story-photo-image"><img src={photo} alt="" loading="lazy" /></div>
              </div>)}
            </div>
            <div className="customer-story-quote">
              <span className="customer-story-stars" aria-label="5 out of 5 stars">★★★★★</span>
              <blockquote>{story.quote}</blockquote>
              <div className="customer-story-author">
                <span className="customer-story-avatar" aria-hidden="true">{story.name.split(' ').map((part) => part[0]).join('')}</span>
                <span><strong>{story.name}</strong><small>Demo review</small></span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="customer-story-navigation">
        <div className="customer-story-dots" aria-label="Choose a customer story">
          {stories.map((item, itemIndex) => <button type="button" key={item.name}
            aria-label={`Show story by ${item.name}`} aria-current={itemIndex === index ? 'true' : undefined}
            onClick={() => setIndex(itemIndex)} />)}
        </div>
        {!reducedMotion && <button type="button" className="customer-story-play" onClick={() => setPlaying((value) => !value)}
          aria-label={playing ? 'Pause customer stories' : 'Play customer stories'}>
          {playing ? <Pause size={14} /> : <Play size={14} />}
        </button>}
      </div>
    </div>
  </section>
}
