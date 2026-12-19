import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const groupSelector = '.gsap-stagger, .product-grid, .featured-carousel-track, .about-values-grid, .benefit-grid, .support-contact-cards, .category-banner-group, .footer-top'
const excludeSelector = 'header.site-header, nav, form, [role="dialog"], [role="alertdialog"], .product-gallery, .collection-mega-menu, .category-banner-track, .benefit-carousel, .review-marquee, .product-card'
const textSelector = '.gsap-reveal, h1, h2, h3, p, .hero-kicker'
const imageSelector = 'img:not([alt=""]), .editorial-image img, .about-hero > img, .about-journey > img'

// Route changes get a fresh context. Dynamically rendered results are picked up
// by the observer without creating a second trigger for an existing element.
export function useScrollReveal(routeKey) {
  const containerRef = useRef(null)

  useLayoutEffect(() => {
    const root = containerRef.current
    if (!root) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {}, root)
      const seen = new WeakSet()
      let frame = 0
      let refreshFrame = 0

      const canReveal = (element) => {
        if (seen.has(element) || !element.getClientRects().length) return false
        seen.add(element)
        const rect = element.getBoundingClientRect()
        return rect.bottom > 0 && !element.contains(document.activeElement)
      }

      const reveal = (element) => {
        if (!canReveal(element)) return
        gsap.fromTo(element,
          { opacity: 0, y: 24, scale: 0.96 },
          {
            opacity: 1, y: 0, scale: 1, duration: 0.85,
            ease: 'back.out(1.2)', clearProps: 'transform,opacity',
            scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          })
      }

      const scan = () => context.add(() => {
        root.querySelectorAll(groupSelector).forEach((group) => {
          // ProductCard owns its outer transform through Framer Motion.
          const productGroup = group.matches('.product-grid, .featured-carousel-track')
          const children = productGroup
            ? [...group.querySelectorAll('.product-card')].map((card) => [...card.children].filter((child) => child.matches('.product-photo, .product-info')))
            : [...group.children].map((child) => [child])
          const pending = children.map((elements, index) => ({ elements: elements.filter(canReveal), index })).filter(({ elements }) => elements.length)
          if (!pending.length) return
          const center = (children.length - 1) / 2
          const timeline = gsap.timeline({
            scrollTrigger: { trigger: group, start: 'top 88%', once: true },
          })
          pending.forEach(({ elements, index }) => {
            timeline.fromTo(elements,
              { opacity: 0, y: 20, scale: 0.94 },
              {
                opacity: 1, y: 0, scale: 1, duration: 0.75,
                ease: 'back.out(1.4)', clearProps: 'transform,opacity',
              }, Math.min(Math.abs(index - center) * 0.075, 0.35))
          })
        })

        root.querySelectorAll(`${textSelector}, ${imageSelector}`).forEach((element) => {
          if (element.closest(excludeSelector) || element.closest(groupSelector)) return
          // A marked section and its descendants should never animate twice.
          if (element.parentElement?.closest('.gsap-reveal')) return
          reveal(element)
        })
      })

      const refresh = () => {
        cancelAnimationFrame(refreshFrame)
        refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh())
      }
      const observer = new MutationObserver((records) => {
        if (!records.some((record) => [...record.addedNodes].some((node) => node.nodeType === 1))) return
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => { scan(); refresh() })
      })
      scan()
      // The header stays interactive and visible during navigation.
      observer.observe(root, { childList: true, subtree: true })
      const imageLoaded = (event) => { if (event.target instanceof HTMLImageElement) refresh() }
      root.addEventListener('load', imageLoaded, true)
      const focusReveal = (event) => {
        const element = event.target
        ScrollTrigger.getAll().forEach((trigger) => {
          if (trigger.trigger && (trigger.trigger === element || trigger.trigger.contains(element))) {
            trigger.animation?.progress(1)
          }
        })
      }
      root.addEventListener('focusin', focusReveal)
      refresh()
      return () => {
        observer.disconnect()
        root.removeEventListener('load', imageLoaded, true)
        root.removeEventListener('focusin', focusReveal)
        cancelAnimationFrame(frame)
        cancelAnimationFrame(refreshFrame)
        context.revert()
      }
    })
    return () => media.revert()
  }, [routeKey])

  useLayoutEffect(() => {
    const root = containerRef.current
    if (!root) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {
        const items = [...root.querySelectorAll('.site-header .brand-logo, .site-header .main-nav > a')]
          .filter((element) => element.getClientRects().length)
        gsap.fromTo(items, { opacity: 0, y: -8 }, {
          opacity: 1, y: 0, duration: 0.65, stagger: 0.055,
          ease: 'power2.out', clearProps: 'transform,opacity',
        })
      }, root)
      return () => context.revert()
    })
    return () => media.revert()
  }, [])

  return containerRef
}
