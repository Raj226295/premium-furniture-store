import { ArrowRight, ArrowUpRight, LayoutGrid } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories, products } from '../../data/products'
import { getCollectionBanner, getCollectionBanners } from '../../data/siteContent'
import './CollectionMenu.css'

const roomNotes = {
  'Living room': 'Sofas, chairs and tables',
  Bedroom: 'Beds and bedside pieces',
  Lighting: 'Floor, table and pendant lights',
  Decor: 'Rugs, vases and tableware',
  Storage: 'Sideboards and wardrobes',
  Dining: 'Tables and dining chairs',
  Office: 'Desks, chairs and bookcases',
}

export function CollectionMenu({ onNavigate }) {
  const rooms = Object.keys(getCollectionBanners()).map((name) => ({
    name,
    count: products.filter((product) => product.category === name).length,
  }))
  return <div className="collection-menu-content">
    <div className="collection-menu-heading">
      <div><span>SAJAWAT NIKETAN</span><h2>Explore collections</h2></div>
      <Link to="/shop" onClick={onNavigate}><LayoutGrid size={15} /> View all pieces <ArrowRight size={15} /></Link>
    </div>
    <div className="collection-menu-rooms">
      {rooms.map((room) => <Link className="collection-menu-room" key={room.name}
        to={`/shop?category=${encodeURIComponent(room.name)}`} onClick={onNavigate}>
        <img src={getCollectionBanner(room.name).image || room.image} alt="" loading="lazy" />
        <span><strong>{room.name}</strong><small>{roomNotes[room.name] || `${room.count} pieces`}</small></span>
        <ArrowUpRight size={15} aria-hidden="true" />
      </Link>)}
    </div>
  </div>
}
