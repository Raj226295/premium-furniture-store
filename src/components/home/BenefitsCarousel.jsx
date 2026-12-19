import { Gem, Headset, Sofa, Truck } from 'lucide-react'
import customDesignIcon from '../../assets/custom-design-icon.png'
import assuredWarrantyIcon from '../../assets/assured-warranty-icon.png'
import './HomeMarquees.css'

const benefits = [
  { Icon: Sofa, title: 'WIDE RANGE', detail: 'of Furniture' },
  { image: customDesignIcon, title: 'CUSTOM DESIGN', detail: 'as per Your Space' },
  { Icon: Gem, title: 'PREMIUM QUALITY', detail: 'Built to Last' },
  { Icon: Truck, title: 'SAFE DELIVERY', detail: 'to Your Home' },
  { Icon: Headset, title: 'EXPERT SUPPORT', detail: 'at Every Step' },
  { image: assuredWarrantyIcon, title: 'ASSURED WARRANTY', detail: 'for Peace of Mind' },
]

function BenefitGroup({ duplicate = false }) {
  return <div className="benefit-carousel-group" aria-hidden={duplicate || undefined}>
    {benefits.map(({ Icon, image, title, detail }) => <div className="benefit-carousel-item" key={title}>
      <span className={`benefit-carousel-icon ${image ? 'has-image' : ''}`}>{image ? <img src={image} alt="" /> : <Icon aria-hidden="true" strokeWidth={1.55} />}</span>
      <span className="benefit-carousel-title">{title}</span>
      <span className="benefit-carousel-detail">{detail}</span>
    </div>)}
  </div>
}

export function BenefitsCarousel() {
  return <section className="benefit-carousel" aria-label="Furniture shop benefits">
    <div className="benefit-carousel-track">
      <BenefitGroup />
      <BenefitGroup duplicate />
    </div>
  </section>
}
