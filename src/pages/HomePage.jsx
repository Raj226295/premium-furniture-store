import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUpRight, ShieldCheck, RefreshCw } from 'lucide-react'
import { motion } from 'framer-motion'
import { categories, products } from '../data/products'
import { ProductCard } from '../components/product/ProductCard'
import { BenefitsCarousel } from '../components/home/BenefitsCarousel'
import furnitureHero from '../assets/furniture-hero.jpg'
import livingRoomHero from '../assets/modern-living-hero.png'
import deliveryTruckIcon from '../assets/thoughtful-delivery-icon.png'

export function HomePage() {
  const featured = products.slice(0, 8)

  return <>
    <section className="home-hero" style={{ backgroundImage: `url(${furnitureHero})` }}><div className="hero-shade" /><motion.div className="hero-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}><span className="hero-kicker">DESIGNED FOR MODERN LIVING</span><h1>ELEVATE YOUR SPACE</h1><p>Discover Timeless Furniture &amp; Elegant Home Décor</p><Link className="button button-clay" to="/shop">EXPLORE COLLECTIONS</Link></motion.div><div className="hero-caption"><span>HEARTH &amp; FORM · THOUGHTFUL LIVING</span><ArrowDown size={16} /></div></section>
    <BenefitsCarousel />
    <section className="content-section categories-section"><div className="featured-heading category-heading"><h2>Designed for Living</h2><p>Beautiful pieces that make every moment feel special.</p><i aria-hidden="true" /></div><div className="category-grid">{categories.map((category, i) => <Link className={`category-tile category-tile-${i + 1}`} key={category.name} to={`/shop?category=${encodeURIComponent(category.name)}`} aria-label={`Browse ${category.name} furniture`}><img src={category.image} alt={`${category.name} furniture`} loading="lazy" /><div><h3>{category.name}</h3><p>{category.note}</p></div><ArrowUpRight size={19} className="tile-arrow" aria-hidden="true" /></Link>)}</div></section>
    <section className="content-section products-section"><div className="featured-heading"><span>SHOP BY CATEGORY</span><h2>FEATURED PRODUCTS</h2><i aria-hidden="true" /></div><div className="product-grid">{featured.map((product, i) => <ProductCard product={product} index={i} key={product.id} />)}</div></section>
    <section className="promo-band"><div><span className="small-label">THE HEARTH & FORM EDIT · DEMO</span><h2>Make room for<br /><em>something lovely.</em></h2><p>A small change can make the whole room feel new.</p><Link className="button button-clay" to="/shop">Explore the edit <ArrowRight size={15} /></Link></div><img src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1500&q=85" alt="Warm, light-filled living room" loading="lazy" /></section>
    <section className="editorial-band editorial-redesign"><div className="editorial-image"><img src={livingRoomHero} alt="A warm, thoughtfully furnished modern living room" loading="eager" /></div><motion.div className="editorial-copy" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}><span className="small-label">A HOME THAT FEELS LIKE YOU</span><h2><span>Designed for living,</span><em>made for belonging.</em></h2><p>We believe a beautiful home is built around the things that matter. Thoughtful furniture, natural textures, and timeless designs that bring comfort, character, and warmth to every space.</p><Link className="button button-outline editorial-story-button" to="/about">DISCOVER OUR STORY <ArrowRight size={16} /></Link><span className="editorial-mark">H&amp;F&nbsp;&nbsp; / &nbsp;&nbsp;01</span></motion.div></section>
    <section className="benefits-section"><div className="details-heading"><span aria-hidden="true" /><h2>The <strong>DETAILS MATTER.</strong></h2><span aria-hidden="true" /></div><p className="details-subtitle">A little more care, from the first click to the last box.</p><div className="benefit-grid"><Benefit icon={<img className="delivery-truck-icon" src={deliveryTruckIcon} alt="" aria-hidden="true" />} title="Thoughtful delivery" copy="Clear delivery details make every step from checkout to doorstep easy to follow." /><Benefit icon={<ShieldCheck />} title="A safe place to shop" copy="A calm, simple checkout designed to make your shopping experience feel secure." /><Benefit icon={<RefreshCw />} title="Easy to make it right" copy="A straightforward returns experience, with the next steps easy to find." /></div></section>
    <TestimonialsCarousel />
  </>
}

function Benefit({ icon, title, copy }) { return <div className="benefit"><div className="benefit-icon">{icon}</div><h3>{title}</h3><p>{copy}</p></div> }

const demoTestimonials = [
  { quote: '“The chair I didn’t know I needed. It has become everyone’s favorite spot.”', name: 'Aarav Mehta' },
  { quote: '“Beautifully simple, and somehow makes the whole room feel more settled.”', name: 'Meera Kapoor' },
  { quote: '“The finish feels considered, and the proportions are just right in our space.”', name: 'Ishaan Rao' },
  { quote: '“A lovely piece that makes our living room feel warmer and more personal.”', name: 'Anaya Shah' },
  { quote: '“The materials and quiet details make this feel special every single day.”', name: 'Rohan Das' },
  { quote: '“Thoughtful design, a comfortable seat, and exactly the calm look we wanted.”', name: 'Diya Patel' },
]

function TestimonialsCarousel() {
  return <section className="testimonial-section testimonial-carousel-section">
    <div className="testimonial-lead"><span className="small-label">CUSTOMER STORIES</span><h2>A Little Love<br /><em>From Our Customers.</em></h2><p>Real experiences. Honest words. Lasting trust.</p></div>
    <div className="review-marquee">
      <div className="review-marquee-track">
        {[0, 1].map((copy) => <div className="review-marquee-group" key={copy} aria-hidden={copy !== 0}>{demoTestimonials.map(({ quote, name }) => <article className="review-card" key={name}>
          <div className="review-card-top"><span className="review-stars" aria-label="5 out of 5 stars">★★★★★</span></div>
          <blockquote>{quote}</blockquote>
          <div className="review-customer"><span className="review-avatar" aria-hidden="true">{name.split(' ').map((part) => part[0]).join('')}</span><span className="review-customer-name">{name}</span></div>
        </article>)}</div>)}
      </div>
    </div>
  </section>
}

