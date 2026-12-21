import { Link } from 'react-router-dom'
import { ArrowRight, Award, Armchair, Leaf, Heart, Phone, Mail, MapPin } from 'lucide-react'

import { bannerImageStyle, getBanner, readSiteContent } from '../data/siteContent'

const values = [
  { Icon: Award, title: 'Quality First', copy: 'We focus on durable and long-lasting furniture.' },
  { Icon: Armchair, title: 'Thoughtful Design', copy: 'Furniture that blends comfort with style.' },
  { Icon: Leaf, title: 'Sustainable Choice', copy: 'Responsible choices for a better tomorrow.' },
  { Icon: Heart, title: 'Customer Happiness', copy: 'Your comfort and satisfaction matter most.' },
]

export function AboutPage() {
  const content = readSiteContent()
  const hero = getBanner('aboutHero', content), journey = getBanner('aboutJourney', content), collection = getBanner('aboutCollection', content)
  return (
    <main className="about-page">
      <section className="about-hero">
        <div className="about-hero-copy">
          <span className="about-eyebrow"><i /> {hero.kicker}</span>
          <h1>{hero.title}</h1>
          <p>{hero.subtitle}</p>
          <Link to="/shop" className="about-button">Explore Our Collection <ArrowRight size={17} /></Link>
        </div>
        <div className="about-banner-image about-hero-image"><img src={hero.image} alt={hero.alt || ""} style={bannerImageStyle(hero)}/></div>
      </section>

      <section className="about-journey">
        <div className="about-banner-image about-journey-image"><img src={journey.image} alt={journey.alt || ""} style={bannerImageStyle(journey)}/></div>
        <div>
          <span className="about-eyebrow"><i /> {journey.kicker}</span>
          <h2>{journey.title}</h2>
          <p>{journey.subtitle}</p>
          <p>We are continuously working to create a store that offers thoughtfully designed furniture, quality products and a better shopping experience for our customers.</p>
        </div>
      </section>

      <section className="about-values">
        <div className="about-values-heading"><span className="about-eyebrow"><i /> WHAT WE BELIEVE <i /></span><h2>Our Values</h2></div>
        <div className="about-values-grid gsap-stagger">
          {values.map(({ Icon, title, copy }) => <article key={title}><Icon aria-hidden="true" /><h3>{title}</h3><p>{copy}</p></article>)}
        </div>
      </section>

      <section className="about-connect">
        <div className="about-connect-copy"><span className="about-eyebrow"><i /> GET IN TOUCH</span><h2>Let’s Connect</h2><p>Have a question, need guidance, or want to know more about our store? We’re always here to help.</p></div>
        <div className="about-contact-list">
          <a href="tel:9934622433"><span><Phone /></span><div><b>Phone</b><small>+91 99346 22433</small></div></a>
          <a href="mailto:vardhansingh38@gmail.com"><span><Mail /></span><div><b>Email</b><small>vardhansingh38@gmail.com</small></div></a>
          <div><span><MapPin /></span><div><b>Store Address</b><small>85 P, Barauni - Purnea Hwy, Maranga,<br />Purnia, Bihar – 854303</small></div></div>
        </div>
      </section>

      <section className="about-collection-cta"><div className="about-collection-image"><img src={collection.image} alt={collection.alt || ""} style={bannerImageStyle(collection)}/></div>
        <div><span className="about-eyebrow"><i /> {collection.kicker}</span><h2>{collection.title}</h2><p>{collection.subtitle}</p><Link to="/shop" className="about-button">Shop Now <ArrowRight size={17} /></Link></div>
      </section>
    </main>
  )
}
