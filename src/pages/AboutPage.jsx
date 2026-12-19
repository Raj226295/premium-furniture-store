import { Link } from 'react-router-dom'
import { ArrowRight, Award, Armchair, Leaf, Heart, Phone, Mail, MapPin } from 'lucide-react'

const heroImage = 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1800&q=90'
const journeyImage = 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=85'
const collectionImage = 'https://images.unsplash.com/photo-1617104678098-de229db51175?auto=format&fit=crop&w=1800&q=85'

const values = [
  { Icon: Award, title: 'Quality First', copy: 'We focus on durable and long-lasting furniture.' },
  { Icon: Armchair, title: 'Thoughtful Design', copy: 'Furniture that blends comfort with style.' },
  { Icon: Leaf, title: 'Sustainable Choice', copy: 'Responsible choices for a better tomorrow.' },
  { Icon: Heart, title: 'Customer Happiness', copy: 'Your comfort and satisfaction matter most.' },
]

export function AboutPage() {
  return (
    <main className="about-page">
      <section className="about-hero">
        <div className="about-hero-copy">
          <span className="about-eyebrow"><i /> OUR STORY</span>
          <h1>About<br />Sajawat Niketan</h1>
          <p>A furniture brand built on the belief that every space deserves comfort, style and a personal touch.</p>
          <Link to="/shop" className="about-button">Explore Our Collection <ArrowRight size={17} /></Link>
        </div>
        <img src={heroImage} alt="Warm, thoughtfully furnished living room" />
      </section>

      <section className="about-journey">
        <img src={journeyImage} alt="A comfortable accent chair in a sunlit home" />
        <div>
          <span className="about-eyebrow"><i /> OUR JOURNEY</span>
          <h2>A Simple Beginning</h2>
          <p>Sajawat Niketan started with a simple idea — to bring beautiful, durable and functional furniture to homes and workspaces.</p>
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

      <section className="about-collection-cta" style={{ backgroundImage: `linear-gradient(90deg, rgba(43,25,14,.78), rgba(43,25,14,.12)), url(${collectionImage})` }}>
        <div><span className="about-eyebrow"><i /> VISIT OUR STORE</span><h2>Experience Our Collection</h2><p>Discover furniture that fits your style and space.</p><Link to="/shop" className="about-button">Shop Now <ArrowRight size={17} /></Link></div>
      </section>
    </main>
  )
}
