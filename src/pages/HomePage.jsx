import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react'
import { products } from '../data/products'
import { CategoryBanners } from '../components/home/CategoryBanners'
import { ProductCard } from '../components/product/ProductCard'
import { BenefitsCarousel } from '../components/home/BenefitsCarousel'
import { CustomerStories } from '../components/home/CustomerStories'
import { StoreHighlights } from '../components/home/StoreHighlights'
import { CollectionBanner } from '../components/home/CollectionBanner'
import { bannerImageStyle, getBanner, readSiteContent } from '../data/siteContent'
import deliveryTruckIcon from '../assets/thoughtful-delivery-icon.png'
import './HomePage.css'

export function HomePage() {
  const featured = products.slice(0, 8)
  const content = readSiteContent()
  const hero = getBanner('homeHero', content), promo = getBanner('homePromo', content), story = getBanner('homeStory', content)

  return <>
    <section className="home-hero"><img className="home-hero-image" src={hero.image} alt={hero.alt || ""} style={bannerImageStyle(hero)} fetchPriority="high" /><div className="hero-shade" /><div className="hero-copy"><span className="hero-kicker">{hero.kicker}</span><h1>{hero.title}</h1><p>{hero.subtitle}</p><Link className="button button-clay" to="/shop">EXPLORE COLLECTIONS</Link></div><div className="hero-caption"><span>SAJAWAT NIKETAN · THOUGHTFUL LIVING</span><ArrowDown size={16} /></div></section>
    <BenefitsCarousel />
    <StoreHighlights />
    <CategoryBanners />
    <section className="content-section products-section"><div className="featured-heading"><span>SHOP BY CATEGORY</span><h2>FEATURED PRODUCTS</h2><i aria-hidden="true" /></div>
      <div className="product-grid home-featured-grid">
        {featured.map((product, index) => <ProductCard key={product.id} product={product} index={index} liftOnHover />)}
      </div>
    </section>
    <section className="promo-band"><div><span className="small-label">{promo.kicker}</span><h2>{promo.title}</h2><p>{promo.subtitle}</p><Link className="button button-clay" to="/shop">Explore the edit <ArrowRight size={15} /></Link></div><div className="promo-image-frame"><img src={promo.image} alt={promo.alt || ""} style={bannerImageStyle(promo)} loading="lazy" /></div></section>
    <CollectionBanner />
    <section className="editorial-band editorial-redesign"><div className="editorial-image"><img src={story.image} alt={story.alt || ""} style={bannerImageStyle(story)} loading="eager" /></div><div className="editorial-copy"><span className="small-label">{story.kicker}</span><h2><span>{story.title}</span><em>{story.accent}</em></h2><p>{story.subtitle}</p><Link className="button button-outline editorial-story-button" to="/about">DISCOVER OUR STORY <ArrowRight size={16} /></Link><span className="editorial-mark">SN&nbsp;&nbsp; / &nbsp;&nbsp;01</span></div></section>
    <section className="benefits-section"><div className="details-heading"><span aria-hidden="true" /><h2>The <strong>DETAILS MATTER.</strong></h2><span aria-hidden="true" /></div><p className="details-subtitle">A little more care, from the first click to the last box.</p><div className="benefit-grid"><Benefit icon={<img className="delivery-truck-icon" src={deliveryTruckIcon} alt="" aria-hidden="true" />} title="Thoughtful delivery" copy="Clear delivery details make every step from checkout to doorstep easy to follow." /><Benefit icon={<ShieldCheck />} title="A safe place to shop" copy="A calm, simple checkout designed to make your shopping experience feel secure." /><Benefit icon={<RefreshCw />} title="Easy to make it right" copy="A straightforward returns experience, with the next steps easy to find." /></div></section>
    <CustomerStories />
  </>
}

function Benefit({ icon, title, copy }) { return <div className="benefit"><div className="benefit-icon">{icon}</div><h3>{title}</h3><p>{copy}</p></div> }
