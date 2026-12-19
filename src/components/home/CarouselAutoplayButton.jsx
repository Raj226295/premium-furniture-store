import { Pause, Play } from 'lucide-react'

export function CarouselAutoplayButton({ playing, reducedMotion, toggle }) {
  if (reducedMotion) return null
  return <button type="button" className="carousel-autoplay-button" onClick={toggle}
    aria-label={playing ? 'Pause automatic sliding' : 'Start automatic sliding'}
    title={playing ? 'Pause automatic sliding' : 'Start automatic sliding'}>
    {playing ? <Pause size={16} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}
  </button>
}
