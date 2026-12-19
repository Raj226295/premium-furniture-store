import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

export function useCarouselAutoplay(onAdvance, enabled = true) {
  const rootRef = useRef(null)
  const advanceRef = useRef(onAdvance)
  const reducedMotion = useReducedMotion()
  const [playing, setPlaying] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [touching, setTouching] = useState(false)
  const [inView, setInView] = useState(false)
  const [pageVisible, setPageVisible] = useState(() => !document.hidden)

  useEffect(() => { advanceRef.current = onAdvance }, [onAdvance])
  useEffect(() => {
    const element = rootRef.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 })
    observer.observe(element)
    const visibility = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', visibility)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', visibility) }
  }, [])
  useEffect(() => {
    if (!enabled || reducedMotion || !playing || hovered || focused || touching || !inView || !pageVisible) return
    const timer = window.setInterval(() => advanceRef.current(), 5000)
    return () => window.clearInterval(timer)
  }, [enabled, reducedMotion, playing, hovered, focused, touching, inView, pageVisible])

  return {
    rootRef, playing: playing && !reducedMotion, reducedMotion,
    toggle: () => setPlaying((value) => !value),
    interactionProps: {
      onPointerEnter: (event) => { if (event.pointerType === 'mouse') setHovered(true) },
      onPointerLeave: (event) => { if (event.pointerType === 'mouse') setHovered(false) },
      onFocusCapture: () => setFocused(true),
      onBlurCapture: (event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) },
      onTouchStartCapture: () => setTouching(true),
      onTouchEndCapture: () => setTouching(false),
      onTouchCancelCapture: () => setTouching(false),
    },
  }
}
