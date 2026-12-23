import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { products } from '../src/data/products.js'
import { getPageMetadata, getSiteOrigin, publicPages } from '../src/lib/seo.js'

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char])

function renderHead(html, route, origin) {
  const page = getPageMetadata(route, products)
  const title = escapeHtml(page.title)
  const description = escapeHtml(page.description)
  const url = origin ? escapeHtml(`${origin}${route}`) : ''
  const tags = [
    `<meta name="robots" content="${page.indexable ? 'index, follow' : 'noindex, follow'}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:type" content="${page.type}" />`,
    ...(url ? [`<link rel="canonical" href="${url}" />`, `<meta property="og:url" content="${url}" />`] : []),
  ].join('\n    ')
  return html.replace(/<title>.*?<\/title>/s, `<title>${title}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/, `<meta name="description" content="${description}" />`)
    .replace('</head>', `    ${tags}\n  </head>`)
}

export function seoBuild(siteUrl) {
  let outputDirectory
  return {
    name: 'sajawat-seo-build',
    apply: 'build',
    configResolved(config) { outputDirectory = path.resolve(config.root, config.build.outDir) },
    async writeBundle() {
      const indexPath = path.join(outputDirectory, 'index.html')
      const template = await readFile(indexPath, 'utf8')
      const origin = getSiteOrigin(siteUrl)
      const routes = [...Object.keys(publicPages), ...products.map((product) => `/product/${encodeURIComponent(product.id)}`)]
      for (const route of routes) {
        const directory = path.join(outputDirectory, route.slice(1))
        await mkdir(directory, { recursive: true })
        await writeFile(path.join(directory, 'index.html'), renderHead(template, route, origin))
      }
      if (origin) {
        const urls = routes.map((route) => `  <url><loc>${escapeHtml(`${origin}${route}`)}</loc></url>`).join('\n')
        await writeFile(path.join(outputDirectory, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
      }
      await writeFile(path.join(outputDirectory, 'robots.txt'), `User-agent: *\nAllow: /\n${origin ? `Sitemap: ${origin}/sitemap.xml\n` : ''}`)
    },
  }
}
