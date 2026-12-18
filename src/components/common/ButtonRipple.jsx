import { useEffect } from 'react'

const RIPPLE_TARGET = 'button:not(:disabled), a.button, a.text-link, a.product-buy-now, a.product-add'

export function ButtonRipple() {
  useEffect(() => {
    const addRipple = (target, clientX, clientY) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const bounds = target.getBoundingClientRect()
      const x = clientX - bounds.left
      const y = clientY - bounds.top
      const radius = Math.max(
        Math.hypot(x, y), Math.hypot(bounds.width - x, y),
        Math.hypot(x, bounds.height - y), Math.hypot(bounds.width - x, bounds.height - y),
      )
      const ripple = document.createElement('span')
      ripple.className = 'button-ripple'
      ripple.setAttribute('aria-hidden', 'true')
      ripple.style.width = `${radius * 2}px`
      ripple.style.height = `${radius * 2}px`
      ripple.style.left = `${x}px`
      ripple.style.top = `${y}px`
      target.classList.add('has-ripple')
      target.append(ripple)
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true })
    }

    const onPointerDown = (event) => {
      if (event.button !== 0 || !(event.target instanceof Element)) return
      const target = event.target.closest(RIPPLE_TARGET)
      if (target) addRipple(target, event.clientX, event.clientY)
    }

    const onKeyDown = (event) => {
      if ((event.key !== 'Enter' && event.key !== ' ') || event.repeat || !(event.target instanceof Element)) return
      const target = event.target.closest(RIPPLE_TARGET)
      if (!target) return
      if (event.key === ' ' && !target.matches('button,[role="button"]')) return
      const bounds = target.getBoundingClientRect()
      addRipple(target, bounds.left + bounds.width / 2, bounds.top + bounds.height / 2)
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return null
}
