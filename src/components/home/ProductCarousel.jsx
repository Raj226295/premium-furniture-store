import { useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion'
import { ProductCard } from '../product/ProductCard'
import { useCarouselAutoplay } from './useCarouselAutoplay'
import { CarouselAutoplayButton } from './CarouselAutoplayButton'
import './ProductCarousel.css'

const GAP = 16
const EASE = [0.45, 0, 0.55, 1]
const visibleCards = (width) => width >= 900 ? 4 : width >= 620 ? 3 : width >= 390 ? 2 : 1

export function ProductCarousel({ products }) {
  const viewport = useRef(null)
  const indexRef = useRef(0)
  const locked = useRef(false)
  const touchStart = useRef(null)
  const dragStart = useRef(null)
  const dragged = useRef(false)
  const autoDirection = useRef(1)
  const controls = useAnimationControls()
  const reducedMotion = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [focused, setFocused] = useState(0)
  const [size, setSize] = useState({ width: 0, visible: 1 })

  useLayoutEffect(() => {
    const element = viewport.current
    if (!element) return
    const resize = () => {
      const width = element.clientWidth
      if (!width) return
      const visible = visibleCards(width)
      const next = Math.min(indexRef.current, Math.max(0, products.length - visible))
      indexRef.current = next
      locked.current = false
      controls.stop()
      controls.set({ x: -next * (width + GAP) / visible })
      setIndex(next)
      setFocused(Math.min(products.length - 1, next + Math.floor(visible / 2)))
      setSize({ width, visible })
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    return () => { observer.disconnect(); controls.stop() }
  }, [controls, products.length])

  const maxIndex = Math.max(0, products.length - size.visible)
  const move = async (direction, focusTarget) => {
    if (locked.current || !size.width) return
    const next = Math.max(0, Math.min(maxIndex, indexRef.current + direction))
    if (next === indexRef.current) {
      if (focusTarget !== undefined) setFocused(focusTarget)
      return
    }
    locked.current = true
    indexRef.current = next
    setIndex(next)
    setFocused(focusTarget ?? Math.min(products.length - 1, next + Math.floor(size.visible / 2)))
    const x = -next * (size.width + GAP) / size.visible
    try {
      if (reducedMotion) controls.set({ x })
      else await controls.start({ x, transition: { duration: 1.05, ease: EASE } })
    } finally { locked.current = false }
  }
  const finishSwipe = (event) => {
    if (!touchStart.current) return
    const dx = event.changedTouches[0].clientX - touchStart.current.x
    const dy = event.changedTouches[0].clientY - touchStart.current.y
    touchStart.current = null
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1)
  }
  const autoplay = useCarouselAutoplay(() => {
    if (indexRef.current >= maxIndex) autoDirection.current = -1
    if (indexRef.current <= 0) autoDirection.current = 1
    move(autoDirection.current)
  }, maxIndex > 0 && size.width > 0)

  return <div className="featured-carousel" ref={autoplay.rootRef} {...autoplay.interactionProps} aria-roledescription="carousel" aria-label="Featured products">
    <div className="featured-carousel-controls flex items-center justify-end gap-2">
      <CarouselAutoplayButton {...autoplay} />
      <button type="button" aria-label="Previous products" disabled={index === 0} onClick={() => move(-1)}><ChevronLeft size={20}/></button>
      <button type="button" aria-label="Next products" disabled={index >= maxIndex} onClick={() => move(1)}><ChevronRight size={20}/></button>
    </div>
    <div className="featured-carousel-viewport overflow-hidden" ref={viewport}
      onDragStart={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('button')) return
        dragStart.current = event.clientX
        dragged.current = false
      }}
      onPointerMove={(event) => {
        if (dragStart.current === null) return
        if (Math.abs(event.clientX - dragStart.current) > 12) {
          dragged.current = true
          event.currentTarget.setPointerCapture(event.pointerId)
        }
      }}
      onPointerUp={(event) => {
        if (dragStart.current !== null && dragged.current) {
          move(event.clientX < dragStart.current ? 1 : -1)
          if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
        }
        dragStart.current = null
      }}
      onPointerLeave={() => { if (!dragged.current) dragStart.current = null }}
      onPointerCancel={() => { dragStart.current = null; dragged.current = false }}
      onClickCapture={(event) => {
        if (dragged.current) { event.preventDefault(); event.stopPropagation(); dragged.current = false }
      }}
      onTouchStart={(event) => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY } }}
      onTouchEnd={finishSwipe} onTouchCancel={() => { touchStart.current = null }}>
      <motion.div className="featured-carousel-track flex" animate={controls} initial={false} style={{ gap: GAP }}>
        {products.map((product, i) => <div key={product.id}
          className={`featured-carousel-card ${i === focused ? 'is-focused' : i < focused ? 'is-left' : 'is-right'}`}
          onPointerEnter={(event) => { if (event.pointerType === 'mouse' && dragStart.current === null) setFocused(i) }}
          onFocusCapture={() => setFocused(i)}
          onClickCapture={(event) => {
            const targetIndex = Math.max(0, Math.min(maxIndex, i - Math.floor(size.visible / 2)))
            if (targetIndex !== indexRef.current && event.target.closest('.product-photo a')) {
              event.preventDefault()
              event.stopPropagation()
              move(targetIndex - indexRef.current, i)
            }
          }}
          onClick={(event) => {
            if (i !== focused && !event.target.closest('button, a')) {
              move(i - indexRef.current - Math.floor(size.visible / 2), i)
            }
          }}
          style={{ flexBasis: size.width ? (size.width - GAP * (size.visible - 1)) / size.visible : '100%' }}
          inert={i < index || i >= index + size.visible ? true : undefined}
          aria-hidden={i < index || i >= index + size.visible ? true : undefined}>
          <ProductCard product={product} index={i}/>
        </div>)}
      </motion.div>
    </div>
    <span className="sr-only" aria-live="polite">Showing products {index + 1} to {Math.min(index + size.visible, products.length)} of {products.length}</span>
  </div>
}
