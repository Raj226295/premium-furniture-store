import { products } from './products'

const terms = (text, options) => options.filter(([pattern]) => pattern.test(text)).map(([, label]) => label)

export function getProductFacets(product) {
  const text = `${product.name} ${product.detail || ''}`.toLowerCase()
  const materials = terms(text, [
    [/\boak\b/, 'Oak'], [/\bash\b/, 'Ash'], [/\blinen\b/, 'Linen'],
    [/\bbrass\b/, 'Brass'], [/\bceramic\b/, 'Ceramic'], [/\bstoneware\b/, 'Stoneware'],
    [/\bwood\b|\btimber\b/, 'Wood'], [/\bwoven\b/, 'Woven'],
  ])
  const storageTypes = terms(text, [[/\bdrawers?\b/, 'Drawer'], [/\bwardrobe\b/, 'Wardrobe'], [/\bshelv|\bbookcase\b/, 'Shelving']])
  const styles = terms(text, [[/\bsculptural\b|\bsculpted\b/, 'Sculptural'], [/\bclean\b|\bunderstated\b/, 'Minimal'], [/\brelaxed\b|\bcomfortable\b/, 'Relaxed']])
  return {
    material: materials,
    size: (product.variants || []).map((variant) => variant.label),
    finish: product.finishOptions || [],
    storageType: storageTypes,
    style: styles,
    storage: product.category === 'Storage' || storageTypes.length > 0 || /\bstorage\b/.test(text),
    sale: Boolean(product.oldPrice && product.oldPrice > product.price),
  }
}

export const facetKeys = ['material', 'size', 'finish', 'storageType', 'style']

export const facetOptions = Object.fromEntries(facetKeys.map((key) => [
  key, [...new Set(products.flatMap((product) => getProductFacets(product)[key]))].sort(),
]))

