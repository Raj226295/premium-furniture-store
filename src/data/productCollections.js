const collectionDefinitions = [
  ['sofas', 'Sofas', 'Sofa', ['linen-sofa', 'meadow-sofa', 'haven-sectional-sofa', 'alder-sofa']],
  ['coffee-tables', 'Coffee Tables', 'Coffee Table', ['oak-coffee-table']],
  ['bedside-tables', 'Bedside Tables', 'Bedside Table', ['bedside-table']],
  ['lounge-chairs', 'Lounge Chairs', 'Lounge Chair', ['woven-lounge-chair', 'reading-chair', 'cove-accent-chair']],
  ['footstools', 'Footstools', 'Footstool', ['cloud-footstool']],
  ['beds', 'Beds', 'Bed', ['morrow-bed']],
  ['dining-tables', 'Dining Tables', 'Dining Table', ['willow-dining-table', 'nord-dining-table']],
  ['dining-chairs', 'Dining Chairs', 'Dining Chair', ['dining-chair']],
  ['desks', 'Desks', 'Desk', ['desk']],
  ['office-chairs', 'Office Chairs', 'Office Chair', ['arc-desk-chair']],
  ['bookcases', 'Bookcases', 'Bookcase', ['atelier-bookcase']],
  ['sideboards', 'Sideboards', 'Sideboard', ['oak-sideboard']],
  ['wardrobes', 'Wardrobes', 'Wardrobe', ['solstice-wardrobe']],
  ['floor-lamps', 'Floor Lamps', 'Floor Lamp', ['arc-floor-lamp', 'luma-floor-lamp']],
  ['pendants', 'Pendant Lights', 'Pendant Light', ['linen-pendant']],
  ['table-lamps', 'Table Lamps', 'Table Lamp', ['sora-ceramic-lamp', 'clay-table-lamp']],
  ['vases', 'Vases', 'Vase', ['ceramic-vase']],
  ['tableware', 'Tableware', 'Tableware', ['stoneware-set']],
  ['rugs', 'Rugs', 'Rug', ['meera-woven-rug']],
]

export const productCollections = collectionDefinitions.map(([id, name, singular, productIds]) => ({ id, name, singular, productIds }))

export function getProductCollection(product) {
  return productCollections.find((collection) => collection.productIds.includes(product.id))
}
