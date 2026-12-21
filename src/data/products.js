const image = (id, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`

const defaultProducts = [
  { id: 'linen-sofa', name: 'Sunday Linen Sofa', category: 'Living room', price: 189000, oldPrice: 219000, rating: 4.9, tag: 'Bestseller', image: image('photo-1555041469-a586c61ea9bc'), gallery: [image('photo-1555041469-a586c61ea9bc'), image('photo-1550254478-ead40cc54513'), image('photo-1550581190-9c1c48d21d6c'), image('photo-1600210492486-724fe5c67fb0'), image('photo-1600607687939-ce8a6c25118c')], finishOptions: ['Forest Green', 'Natural Linen', 'Pebble Grey', 'Midnight Blue', 'Oxblood', 'Ochre'], finishImages: { 'Forest Green': image('photo-1555041469-a586c61ea9bc') }, variants: [{ id: '1-seater', label: '1 Seater', price: 74000 }, { id: '2-seater', label: '2 Seater', price: 129000 }, { id: '3-seater', label: '3 Seater', price: 189000, oldPrice: 219000 }, { id: 'l-shape', label: 'L-Shape', price: 279000 }], detail: 'A generous, low-slung sofa with relaxed linen upholstery and a solid oak frame.' },
  { id: 'arc-floor-lamp', name: 'Arc Floor Lamp', category: 'Lighting', price: 38500, oldPrice: 44000, rating: 4.8, tag: 'Save 12%', image: image('photo-1507473885765-e6ed057f782c'), detail: 'A sculptural reading light in brushed brass with a softly diffused shade.' },
  { id: 'oak-coffee-table', name: 'Forma Coffee Table', category: 'Living room', price: 62000, rating: 4.7, tag: 'New', image: image('photo-1499933374294-4584851497cc'), detail: 'A quietly architectural coffee table crafted from solid, light-finished oak.' },
  { id: 'woven-lounge-chair', name: 'Woven Lounge Chair', category: 'Bedroom', price: 74000, oldPrice: 82000, rating: 4.9, image: image('photo-1567538096630-e0c55bd6374c'), detail: 'A hand-woven seat and sculpted timber frame make a thoughtful corner for slow mornings.' },
  { id: 'ceramic-vase', name: 'Forma Ceramic Vase', category: 'Decor', price: 8400, rating: 4.6, tag: 'Hand finished', image: image('photo-1578500494198-246f612d3b3d'), detail: 'An organic stoneware vessel finished by hand in a warm chalk glaze.' },
  { id: 'oak-sideboard', name: 'Morrow Sideboard', category: 'Storage', price: 129000, oldPrice: 149000, rating: 4.8, tag: 'Save 13%', image: image('photo-1600210492486-724fe5c67fb0'), detail: 'A versatile oak sideboard with generous storage and understated hardware.' },
  { id: 'linen-pendant', name: 'Cloud Linen Pendant', category: 'Lighting', price: 29500, rating: 4.7, tag: 'New', image: image('photo-1513506003901-1e6a229e2d15'), detail: 'A softly rounded pendant shade that brings a warm, even glow to the room.' },
  { id: 'bedside-table', name: 'Sol Bedside Table', category: 'Bedroom', price: 41000, rating: 4.8, image: image('photo-1600607687920-4e2a09cf159d'), detail: 'A compact bedside table with a drawer for the things you like to keep close.' },
  { id: 'dining-chair', name: 'Everyday Dining Chair', category: 'Dining', price: 33000, oldPrice: 37500, rating: 4.7, image: image('photo-1505693416388-ac5ce068fe85'), detail: 'A comfortable, everyday dining chair in solid ash with a shaped back.' },
  { id: 'stoneware-set', name: 'Daily Stoneware Set', category: 'Decor', price: 12800, rating: 4.6, image: image('photo-1490312278390-ab64016e0aa9'), detail: 'A four-piece table setting in durable, softly speckled stoneware.' },
  { id: 'reading-chair', name: 'Haven Reading Chair', category: 'Living room', price: 96000, oldPrice: 109000, rating: 4.9, image: image('photo-1598300053653-1a3c4c8e8a44'), detail: 'A deep seat, tailored upholstery, and a solid ash frame invite you to settle in.' },
  { id: 'desk', name: 'Studio Writing Desk', category: 'Office', price: 89000, rating: 4.8, tag: 'New', image: image('photo-1497366754035-f200968a6e72'), detail: 'A considered workspace in solid wood, designed for focus without the fuss.' },
  { id: 'meadow-sofa', name: 'Meadow 2-Seater Sofa', category: 'Living room', price: 142000, oldPrice: 159000, rating: 4.8, tag: 'Bestseller', image: image('photo-1550254478-ead40cc54513'), detail: 'A softly tailored sofa with generous cushions and a warm, natural finish.' },
  { id: 'haven-sectional-sofa', name: 'Haven Modular Sectional', category: 'Living room', price: 248000, rating: 4.9, tag: 'Made to order', image: image('photo-1600566753086-00f18fb6b3ea'), detail: 'A spacious modular sofa designed for relaxed evenings and easy conversation.' },
  { id: 'cove-accent-chair', name: 'Cove Accent Chair', category: 'Living room', price: 68000, rating: 4.7, image: image('photo-1592078615290-033ee584e267'), detail: 'A supportive upholstered chair that adds an inviting extra seat beside your sofa.' },
  { id: 'cloud-footstool', name: 'Cloud Upholstered Footstool', category: 'Living room', price: 28500, rating: 4.6, image: image('photo-1493663284031-b7e3aefcae8e'), detail: 'A compact, cushioned footstool made to pair comfortably with lounge seating.' },
  { id: 'morrow-bed', name: 'Morrow Upholstered Bed', category: 'Bedroom', price: 118000, rating: 4.8, tag: 'New', image: image('photo-1616486338812-3dadae4b4ace'), detail: 'A calm, upholstered bed with a softly padded headboard and a sturdy wood frame.' },
  { id: 'willow-dining-table', name: 'Willow Dining Table', category: 'Dining', price: 96500, rating: 4.8, image: image('photo-1600607687939-ce8a6c25118c'), detail: 'A solid wood dining table with a clean silhouette for everyday meals and gatherings.' },
  { id: 'arc-desk-chair', name: 'Arc Office Chair', category: 'Office', price: 52000, oldPrice: 59000, rating: 4.7, image: image('photo-1618221195710-dd6b41faaea6'), detail: 'A supportive desk chair with a considered shape for a more comfortable workday.' },
  { id: 'sora-ceramic-lamp', name: 'Sora Ceramic Table Lamp', category: 'Lighting', price: 21900, rating: 4.6, tag: 'Hand finished', image: image('photo-1616486029423-aaa4789e8c9a'), detail: 'A sculptural ceramic base and softly diffused shade bring a warm glow to your room.' },
  { id: 'alder-sofa', name: 'Alder Three-Seater Sofa', category: 'Living room', price: 176000, oldPrice: 194000, rating: 4.8, tag: 'New', image: image('photo-1615874959474-d609969a20ed'), detail: 'A relaxed three-seater with deep cushions and a clean, timeless silhouette.' },
  { id: 'solstice-wardrobe', name: 'Solstice Two-Door Wardrobe', category: 'Storage', price: 112000, rating: 4.7, image: image('photo-1600210492493-0946911123ea'), detail: 'A streamlined wardrobe with generous hanging space and understated timber detailing.' },
  { id: 'luma-floor-lamp', name: 'Luma Floor Lamp', category: 'Lighting', price: 32900, rating: 4.7, image: image('photo-1618220179428-22790b461013'), detail: 'A sculptural floor lamp that adds a soft, welcoming pool of light beside a sofa.' },
  { id: 'meera-woven-rug', name: 'Meera Handwoven Area Rug', category: 'Decor', price: 24500, rating: 4.6, tag: 'Hand finished', image: image('photo-1600121848594-d8644e57abab'), detail: 'A warm, textured area rug that brings a considered finishing touch to your room.' },
  { id: 'nord-dining-table', name: 'Nord Solid Wood Dining Table', category: 'Dining', price: 108000, rating: 4.9, image: image('photo-1600566753190-17f0baa2a6c3'), detail: 'A generous solid wood table designed for everyday meals and long conversations.' },
  { id: 'atelier-bookcase', name: 'Atelier Open Bookcase', category: 'Office', price: 73500, rating: 4.7, image: image('photo-1600585154340-be6161a56a0c'), detail: 'An open shelving piece for books, objects, and a more personal workspace.' },
  { id: 'clay-table-lamp', name: 'Clay Sculpted Table Lamp', category: 'Lighting', price: 18900, rating: 4.6, image: image('photo-1558997519-83ea9252edf8'), detail: 'A softly sculpted lamp with a warm glow for a bedside table or reading corner.' },
]

// Admin catalog edits are stored locally for this frontend demo and loaded on the next visit.
let savedCatalog = null
try { savedCatalog = typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('sajawat-admin-products') || 'null') : null } catch { savedCatalog = null }
export let catalogProducts = Array.isArray(savedCatalog) ? savedCatalog : defaultProducts
export let products = catalogProducts.filter((product) => product.status !== 'Draft' && product.status !== 'Archived')
export function updateCatalog(next) {
  catalogProducts = next
  products = next.filter((product) => product.status !== 'Draft' && product.status !== 'Archived')
}

export const categories = [
  { name: 'Living room', count: `${products.filter((product) => product.category === 'Living room').length} pieces`, image: image('photo-1600210492486-724fe5c67fb0', 1000), note: 'Gather, linger, unwind' },
  { name: 'Bedroom', count: `${products.filter((product) => product.category === 'Bedroom').length} pieces`, image: image('photo-1616486338812-3dadae4b4ace', 1000), note: 'Make room to rest' },
  { name: 'Lighting', count: `${products.filter((product) => product.category === 'Lighting').length} pieces`, image: image('photo-1507473885765-e6ed057f782c', 1000), note: 'Set a softer mood' },
  { name: 'Decor', count: `${products.filter((product) => product.category === 'Decor').length} pieces`, image: image('photo-1490312278390-ab64016e0aa9', 1000), note: 'The finishing details' },
]

export const formatPrice = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)
