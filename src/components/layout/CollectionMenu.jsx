import { ArrowRight, ArrowUpRight, LayoutGrid } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories, products } from '../../data/products'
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

const roomNames = [...categories.map((category) => category.name), ...new Set(products.map((product) => product.category).filter((name) => !categories.some((category) => category.name === name)))]
const rooms = roomNames.map((name) => ({
  name,
  image: categories.find((category) => category.name === name)?.image || products.find((product) => product.category === name)?.image,
  count: products.filter((product) => product.category === name).length,
}))

export function CollectionMenu({ onNavigate }) {
  return <div className="collection-menu-content">
    <div className="collection-menu-heading">
      <div><span>SAJAWAT NIKETAN</span><h2>Explore collections</h2></div>
      <Link to="/shop" onClick={onNavigate}><LayoutGrid size={15} /> View all pieces <ArrowRight size={15} /></Link>
    </div>
    <div className="collection-menu-rooms">
      {rooms.map((room) => <Link className="collection-menu-room" key={room.name}
        to={`/shop?category=${encodeURIComponent(room.name)}`} onClick={onNavigate}>
        <img src={room.image} alt="" loading="lazy" />
        <span><strong>{room.name}</strong><small>{roomNotes[room.name] || `${room.count} pieces`}</small></span>
        <ArrowUpRight size={15} aria-hidden="true" />
      </Link>)}
    </div>
  </div>
}
