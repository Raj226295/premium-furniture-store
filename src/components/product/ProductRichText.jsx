export const furnitureFinishes = [
  { name: 'Forest Green', color: '#1c5145' },
  { name: 'Natural Linen', color: '#d6d0c0' },
  { name: 'Pebble Grey', color: '#999b98' },
  { name: 'Midnight Blue', color: '#243746' },
  { name: 'Oxblood', color: '#702c32' },
  { name: 'Ochre', color: '#c88b28' },
]

export function getProductFinishes(product) {
  const palette = product.finishPalette || furnitureFinishes
  return (product.finishOptions || []).map((name) => palette.find((item) => item.name === name) || furnitureFinishes.find((item) => item.name === name) || { name, color: '#999999' })
}

function inlineText(text) {
  return String(text).split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>
    if (part.startsWith('*') && part.endsWith('*')) return <em key={index}>{part.slice(1, -1)}</em>
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/)
    if (link) return <a key={index} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>
    return part
  })
}

export function ProductRichText({ value = '' }) {
  const lines = String(value).split('\n')
  const blocks = []
  for (let index = 0; index < lines.length;) {
    const line = lines[index]
    const list = line.match(/^\s*([-*]|\d+\.)\s+(.+)$/)
    if (list) {
      const ordered = /\d+\./.test(list[1])
      const items = []
      while (index < lines.length) {
        const match = lines[index].match(/^\s*([-*]|\d+\.)\s+(.+)$/)
        if (!match || /\d+\./.test(match[1]) !== ordered) break
        items.push(<li key={index}>{inlineText(match[2])}</li>)
        index++
      }
      blocks.push(ordered ? <ol key={'list-' + index}>{items}</ol> : <ul key={'list-' + index}>{items}</ul>)
    } else {
      const key = index++
      if (line.startsWith('> ')) blocks.push(<blockquote key={key}>{inlineText(line.slice(2))}</blockquote>)
      else if (line.trim()) blocks.push(<p key={key}>{inlineText(line)}</p>)
    }
  }
  return <div className="product-rich-text">{blocks}</div>
}
