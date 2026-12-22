import 'dotenv/config'
import mysql from 'mysql2/promise'
import { catalogProducts, categories } from '../src/data/products.js'

const db = await mysql.createConnection({ host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306), user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '', database: process.env.DB_NAME || 'sajawat_niketan_db' })
try {
  await db.beginTransaction()
  for (const category of categories) {
    await db.execute('INSERT INTO sn_categories (name,slug,description,active) VALUES (?,?,?,1) ON DUPLICATE KEY UPDATE description=VALUES(description)', [category.name, category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), category.note || null])
  }
  for (const product of catalogProducts) {
    const [media] = await db.execute('INSERT INTO sn_media (storage_type,file_name,mime_type,alt_text,source_url) VALUES (\'url\',?,?,?,?)', [`${product.id}-main`, 'image/*', product.name, product.image])
    const [cat] = await db.execute('SELECT id FROM sn_categories WHERE name=?', [product.category])
    await db.execute(`INSERT INTO sn_products
      (sku,category_id,name,brand,badge,short_description,details_json,specifications_json,finish_options_json,main_media_id,price,compare_price,stock_quantity,stock_unit,status,rating,display_order)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON DUPLICATE KEY UPDATE category_id=VALUES(category_id),name=VALUES(name),brand=VALUES(brand),badge=VALUES(badge),short_description=VALUES(short_description),details_json=VALUES(details_json),finish_options_json=VALUES(finish_options_json),main_media_id=VALUES(main_media_id),price=VALUES(price),compare_price=VALUES(compare_price),stock_quantity=VALUES(stock_quantity),status=VALUES(status),rating=VALUES(rating)`, [String(product.sku || product.id).slice(0, 100), cat[0]?.id || null, product.name, product.brand || 'Sajawat Niketan', product.tag || null, product.detail || null, JSON.stringify({ gallery: product.gallery || [], variants: product.variants || [], finishImages: product.finishImages || {} }), JSON.stringify(product.specifications || {}), JSON.stringify(product.finishOptions || []), media.insertId, Number(product.price) || 0, Number(product.oldPrice) || null, Number(product.stock ?? 8), product.stockUnit || 'Units', product.status || 'Active', Number(product.rating) || 0, Number(product.displayOrder) || 0])
  }
  await db.commit()
  console.log(`Saved ${catalogProducts.length} products and ${categories.length} categories to sajawat_niketan_db.`)
} catch (error) {
  await db.rollback()
  console.error(error.message)
  process.exitCode = 1
} finally { await db.end() }
