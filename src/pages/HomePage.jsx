import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ShieldCheck, Truck, RotateCcw } from 'lucide-react'
import { motion } from 'framer-motion'
import { categories, products } from '../data/products'
import { ProductCard } from '../components/product/ProductCard'
import { SectionHeading } from '../components/common/SectionHeading'
import { BenefitsCarousel } from '../components/home/BenefitsCarousel'
import furnitureHero from '../assets/furniture-hero.jpg'

const editorialImage = 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1500&q=85'

export function HomePage() {
  const heroRef = useRef(null)
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const featured = products.slice(0, 8)

  useLayoutEffect(() => {
    let active = true
    let ctx
    let responsiveMotion

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (!active) return

      gsap.registerPlugin(ScrollTrigger)
      responsiveMotion = gsap.matchMedia()
      ctx = gsap.context(() => {
        responsiveMotion.add({
          isMobile: '(max-width: 700px)',
          isTablet: '(min-width: 701px) and (max-width: 1000px)',
          isDesktop: '(min-width: 1001px)',
        }, ({ conditions }) => {
          const { isMobile, isTablet } = conditions
          const revealDistance = isMobile ? 12 : isTablet ? 17 : 22
          const initialBlur = isMobile ? 7 : isTablet ? 9 : 12
          const revealTargets = gsap.utils.toArray('[data-hero-scroll-reveal]')

          gsap.fromTo(revealTargets,
            { autoAlpha: 0.58, filter: `blur(${initialBlur}px)`, y: revealDistance },
            {
              autoAlpha: 1,
              filter: 'blur(0px)',
              y: 0,
              ease: 'none',
              stagger: 0.1,
              scrollTrigger: {
                trigger: heroRef.current,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          )
        })
      }, heroRef)
    }).catch(() => {
      if (active) {
        heroRef.current?.querySelectorAll('[data-hero-scroll-reveal]').forEach((element) => {
          element.classList.remove('hero-scroll-reveal')
        })
      }
    })

    return () => {
      active = false
      ctx?.revert()
      responsiveMotion?.revert()
    }
  }, [])

  return <>
    <section ref={heroRef} className="home-hero" style={{ backgroundImage: `url(${furnitureHero})` }}><div className="hero-shade" /><motion.div className="hero-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}><span className="hero-kicker">DESIGNED FOR MODERN LIVING</span><h1 className="hero-scroll-reveal" data-hero-scroll-reveal>ELEVATE YOUR SPACE</h1><p className="hero-scroll-reveal" data-hero-scroll-reveal>Discover Timeless Furniture &amp; Elegant Home Décor</p><Link className="button button-clay" to="/shop">EXPLORE COLLECTIONS</Link></motion.div><div className="hero-caption"><span>HEARTH &amp; FORM · THOUGHTFUL LIVING</span><ArrowDown size={16} /></div></section>
    <BenefitsCarousel />
    <section className="content-section categories-section"><div className="featured-heading category-heading"><h2>Designed for Living</h2><p>Beautiful pieces that make every moment feel special.</p><i aria-hidden="true" /></div><div className="category-grid">{categories.map((category, i) => <Link className={`category-tile category-tile-${i + 1}`} key={category.name} to={`/shop?category=${encodeURIComponent(category.name)}`} aria-label={`Browse ${category.name} furniture`}><img src={category.image} alt={`${category.name} furniture`} loading="lazy" /><div><h3>{category.name}</h3><p>{category.note}</p></div><ArrowUpRight size={19} className="tile-arrow" aria-hidden="true" /></Link>)}</div></section>
    <section className="content-section products-section"><div className="featured-heading"><span>SHOP BY CATEGORY</span><h2>FEATURED PRODUCTS</h2><i aria-hidden="true" /></div><div className="product-grid">{featured.map((product, i) => <ProductCard product={product} index={i} key={product.id} />)}</div></section>
    <section className="promo-band"><div><span className="small-label">THE HEARTH & FORM EDIT · DEMO</span><h2>Make room for<br /><em>something lovely.</em></h2><p>A small change can make the whole room feel new.</p><Link className="button button-clay" to="/shop">Explore the edit <ArrowRight size={15} /></Link></div><img src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1500&q=85" alt="Warm, light-filled living room" loading="lazy" /></section>
    <section className="editorial-band"><div className="editorial-image"><img src={editorialImage} alt="A calm living room in warm natural materials" loading="lazy" /></div><div className="editorial-copy"><span className="small-label">LIVING, AT YOUR OWN PACE</span><h2>Less, but a little<br /><em>more meaningful.</em></h2><p>We believe the things around us should earn their place. Natural materials, honest forms, and details that feel better with time.</p><Link className="button button-outline" to="/about">A little about us <ArrowRight size={15} /></Link><span className="editorial-mark">H&F&nbsp;&nbsp; / &nbsp;&nbsp;01</span></div></section>
    <section className="benefits-section"><SectionHeading title="The details matter" copy="A little more care, from the first click to the last box." /><div className="benefit-grid"><Benefit icon={<Truck />} title="Thoughtful delivery" copy="Clear delivery details for this demo shop, with care from checkout to doorstep." /><Benefit icon={<ShieldCheck />} title="A safe place to shop" copy="A calm, simple checkout flow built for this frontend demonstration." /><Benefit icon={<RotateCcw />} title="Easy to make it right" copy="Our demo returns page keeps the next step clear and straightforward." /></div><p className="demo-caption">These are illustrative demo policies, not real fulfillment promises.</p></section>
    <section className="testimonial-section"><div className="testimonial-lead"><span className="small-label">NOTES FROM HOME</span><h2>A few kind<br /><em>demo notes.</em></h2><p>Illustrative customer feedback for this storefront demo.</p><div className="testimonial-pagination"><span>01 <i /> 03</span><ArrowRight size={17} /></div></div><div className="testimonial-quotes">{[['“The chair I didn’t know I needed. It has become everyone’s favorite spot.”', 'Demo customer · illustrative review'], ['“Beautifully simple, and somehow makes the whole room feel more settled.”', 'Demo customer · illustrative review']].map(([quote, author]) => <figure key={quote}><div className="rating-stars">★★★★★ <span>ILLUSTRATIVE</span></div><blockquote>{quote}</blockquote><figcaption>{author}</figcaption></figure>)}</div></section>
    <Newsletter email={email} setEmail={setEmail} subscribed={subscribed} setSubscribed={setSubscribed} />
  </>
}

function Benefit({ icon, title, copy }) { return <div className="benefit"><div className="benefit-icon">{icon}</div><h3>{title}</h3><p>{copy}</p></div> }

function Newsletter({ email, setEmail, subscribed, setSubscribed }) {
  return <section className="newsletter"><div><span className="small-label">A LITTLE SOMETHING GOOD</span><h2>Notes from home.</h2><p>New pieces, room ideas, and occasional good things.</p></div><form onSubmit={(e) => { e.preventDefault(); setSubscribed(true) }}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} required /><button aria-label="Subscribe to newsletter">{subscribed ? <Check /> : <ArrowRight />}</button><small>{subscribed ? 'Thanks — you are on the demo list.' : 'By subscribing, you agree to receive demo updates.'}</small></form></section>
}
