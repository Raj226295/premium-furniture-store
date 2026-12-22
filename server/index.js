import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mysql from 'mysql2/promise'
import bcrypt from 'bcryptjs'
import { randomBytes, createHash } from 'node:crypto'

const app = express()
app.use(cors({ origin: (origin, callback) => {
  const allowed = new Set([process.env.WEB_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5174', 'http://127.0.0.1:5174'].filter(Boolean))
  callback(null, !origin || allowed.has(origin))
}, credentials: true }))
app.use(express.json({ limit: '40mb' }))

const pool = mysql.createPool({ host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306), user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '', database: process.env.DB_NAME || 'sajawat_niketan_db', waitForConnections: true, connectionLimit: 10, charset: 'utf8mb4' })
const hashToken = (token) => createHash('sha256').update(token).digest('hex')
const publicUser = ({ id, name, email, phone, role, created_at }) => ({ id, name, email, phone, role, createdAt: created_at })
async function ensureReturnSchema(conn) {
  const [orderColumns] = await conn.query("SELECT COLUMN_NAME FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='sn_orders' AND column_name IN ('delivered_at','return_requested_at')")
  const existing = new Set(orderColumns.map((column) => column.COLUMN_NAME))
  if (!existing.has('delivered_at')) await conn.query('ALTER TABLE sn_orders ADD COLUMN delivered_at DATETIME NULL')
  if (!existing.has('return_requested_at')) await conn.query('ALTER TABLE sn_orders ADD COLUMN return_requested_at DATETIME NULL')
  await conn.query(`CREATE TABLE IF NOT EXISTS sn_return_requests (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT UNSIGNED NOT NULL,
    customer_id BIGINT UNSIGNED NULL,
    reason TEXT NULL,
    problem_description TEXT NULL,
    affected_region VARCHAR(500) NULL,
    rejection_reason TEXT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Requested',
    requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    pickup_date DATE NULL,
    staff_notes TEXT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_sn_returns_status_date (status, requested_at),
    CONSTRAINT fk_sn_returns_order FOREIGN KEY (order_id) REFERENCES sn_orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_sn_returns_customer FOREIGN KEY (customer_id) REFERENCES sn_users(id) ON DELETE SET NULL
  ) ENGINE=InnoDB`)
  await conn.query(`CREATE TABLE IF NOT EXISTS sn_return_evidence (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    return_id BIGINT UNSIGNED NOT NULL,
    media_id BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_sn_return_evidence_return (return_id),
    CONSTRAINT fk_sn_return_evidence_request FOREIGN KEY (return_id) REFERENCES sn_return_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_sn_return_evidence_media FOREIGN KEY (media_id) REFERENCES sn_media(id) ON DELETE RESTRICT
  ) ENGINE=InnoDB`)
  await conn.query(`CREATE TABLE IF NOT EXISTS sn_return_history (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    return_id BIGINT UNSIGNED NOT NULL,
    status VARCHAR(50) NOT NULL,
    note TEXT NULL,
    changed_by BIGINT UNSIGNED NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_sn_return_history_date (return_id, created_at),
    CONSTRAINT fk_sn_return_history_request FOREIGN KEY (return_id) REFERENCES sn_return_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_sn_return_history_user FOREIGN KEY (changed_by) REFERENCES sn_users(id) ON DELETE SET NULL
  ) ENGINE=InnoDB`)
}
async function saveMediaBlobInChunks(conn, { fileName, mime, altText, bytes }) {
  const [media] = await conn.execute("INSERT INTO sn_media(storage_type,file_name,mime_type,alt_text,file_data,file_size) VALUES('blob',?,?,?,?,?)", [fileName, mime, altText, null, bytes.length])
  const chunkSize = 256 * 1024
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const chunk = bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length))
    await conn.execute("UPDATE sn_media SET file_data=CONCAT(COALESCE(file_data,X''),?) WHERE id=?", [chunk, media.insertId])
  }
  return media.insertId
}
async function ensureReviewEvidenceSchema(conn) {
  await conn.query(`CREATE TABLE IF NOT EXISTS sn_review_evidence (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    review_id BIGINT UNSIGNED NOT NULL,
    media_id BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_sn_review_evidence_review (review_id),
    CONSTRAINT fk_sn_review_evidence_review FOREIGN KEY (review_id) REFERENCES sn_reviews(id) ON DELETE CASCADE,
    CONSTRAINT fk_sn_review_evidence_media FOREIGN KEY (media_id) REFERENCES sn_media(id) ON DELETE RESTRICT
  ) ENGINE=InnoDB`)
}
async function requireCustomer(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) return res.status(401).json({ error: 'Please sign in to manage this order.' })
  try {
    const [rows] = await pool.execute('SELECT u.id,u.email,u.role FROM sn_sessions s JOIN sn_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>NOW() AND u.active=1 LIMIT 1', [hashToken(token)])
    if (!rows[0]) return res.status(401).json({ error: 'Please sign in again.' })
    req.user = rows[0]; next()
  } catch (error) { console.error(error.message); res.status(500).json({ error: 'Could not verify your account.' }) }
}

app.get('/api/health', async (_req, res) => {
  try { await pool.query('SELECT 1'); res.json({ ok: true, database: process.env.DB_NAME || 'sajawat_niketan_db' }) }
  catch { res.status(503).json({ ok: false, error: 'Database unavailable' }) }
})

app.post('/api/auth/register', async (req, res) => {
  const name = String(req.body.name || '').trim()
  const email = String(req.body.email || '').trim().toLowerCase()
  const phone = String(req.body.phone || '').trim()
  const password = String(req.body.password || '')
  if (!name || !email || password.length < 8) return res.status(400).json({ error: 'Enter your name, email and a password with at least 8 characters.' })
  try {
    const passwordHash = await bcrypt.hash(password, 12)
    const [result] = await pool.execute('INSERT INTO sn_users (name,email,phone,password_hash) VALUES (?,?,?,?)', [name, email, phone || null, passwordHash])
    const token = randomBytes(32).toString('hex')
    await pool.execute('INSERT INTO sn_sessions (user_id,token_hash,expires_at) VALUES (?,?,DATE_ADD(NOW(), INTERVAL 30 DAY))', [result.insertId, hashToken(token)])
    await pool.execute('INSERT INTO sn_login_events (user_id,email,success) VALUES (?,?,1)', [result.insertId, email])
    const [rows] = await pool.execute('SELECT id,name,email,phone,role,created_at FROM sn_users WHERE id=?', [result.insertId])
    res.status(201).json({ user: publicUser(rows[0]), token })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'An account with this email already exists.' })
    console.error('Register failed:', error.message); res.status(500).json({ error: 'Could not create account.' })
  }
})

app.post('/api/auth/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase()
  const password = String(req.body.password || '')
  try {
    const [rows] = await pool.execute('SELECT * FROM sn_users WHERE email=? AND active=1 LIMIT 1', [email])
    const user = rows[0]
    const valid = user && await bcrypt.compare(password, user.password_hash)
    await pool.execute('INSERT INTO sn_login_events (user_id,email,success) VALUES (?,?,?)', [user?.id || null, email || 'unknown', valid ? 1 : 0])
    if (!valid) return res.status(401).json({ error: 'Email or password is incorrect.' })
    const token = randomBytes(32).toString('hex')
    await pool.execute('INSERT INTO sn_sessions (user_id,token_hash,expires_at) VALUES (?,?,DATE_ADD(NOW(), INTERVAL 30 DAY))', [user.id, hashToken(token)])
    res.json({ user: publicUser(user), token })
  } catch (error) { console.error('Login failed:', error.message); res.status(500).json({ error: 'Could not sign in.' }) }
})

app.get('/api/auth/me', async (req, res) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) return res.status(401).json({ error: 'Sign in required.' })
  const [rows] = await pool.execute('SELECT u.id,u.name,u.email,u.phone,u.role,u.created_at FROM sn_sessions s JOIN sn_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>NOW() AND u.active=1', [hashToken(token)])
  if (!rows[0]) return res.status(401).json({ error: 'Session expired.' })
  res.json({ user: publicUser(rows[0]) })
})

app.post('/api/auth/logout', async (req, res) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (token) await pool.execute('DELETE FROM sn_sessions WHERE token_hash=?', [hashToken(token)])
  res.json({ ok: true })
})

app.post('/api/catalog/sync', async (req, res) => {
  const products = Array.isArray(req.body.products) ? req.body.products : []
  let conn
  try {
    conn = await pool.getConnection()
    await conn.beginTransaction()
    for (const [order, product] of products.entries()) {
      if (!product?.id || !product?.name) continue
      const categoryName = String(product.category || 'Other').slice(0, 100)
      const slug = categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'other'
      await conn.execute('INSERT INTO sn_categories(name,slug) VALUES(?,?) ON DUPLICATE KEY UPDATE slug=VALUES(slug)', [categoryName, slug])
      const [[category]] = await conn.execute('SELECT id FROM sn_categories WHERE name=?', [categoryName])
      let mediaId = null
      const image = String(product.image || '')
      const dataImage = image.match(/^data:(image\/[a-z0-9.+-]+);base64,([\s\S]+)$/i)
      if (dataImage) {
        const bytes = Buffer.from(dataImage[2], 'base64')
        const [media] = await conn.execute("INSERT INTO sn_media(storage_type,file_name,mime_type,alt_text,file_data,file_size) VALUES('blob',?,?,?,?,?)", [`${product.id}-main`, dataImage[1], product.name, bytes, bytes.length])
        mediaId = media.insertId
      } else if (image) {
        const [media] = await conn.execute("INSERT INTO sn_media(storage_type,file_name,mime_type,alt_text,source_url) VALUES('url',?,'image/*',?,?)", [`${product.id}-main`, product.name, image])
        mediaId = media.insertId
      }
      const sku = String(product.sku || product.id).slice(0, 100)
      await conn.execute(`INSERT INTO sn_products(sku,category_id,name,brand,badge,short_description,details_json,finish_options_json,main_media_id,price,compare_price,stock_quantity,stock_unit,status,rating,display_order)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE category_id=VALUES(category_id),name=VALUES(name),brand=VALUES(brand),badge=VALUES(badge),short_description=VALUES(short_description),details_json=VALUES(details_json),finish_options_json=VALUES(finish_options_json),main_media_id=COALESCE(VALUES(main_media_id),main_media_id),price=VALUES(price),compare_price=VALUES(compare_price),stock_quantity=VALUES(stock_quantity),stock_unit=VALUES(stock_unit),status=VALUES(status),rating=VALUES(rating),display_order=VALUES(display_order)`, [sku, category.id, product.name, product.brand || 'Sajawat Niketan', product.tag || null, product.detail || null, JSON.stringify({ gallery: product.gallery || [], variants: product.variants || [], finishImages: product.finishImages || {} }), JSON.stringify(product.finishOptions || []), mediaId, Number(product.price) || 0, Number(product.oldPrice) || null, Number(product.stock ?? 8), product.stockUnit || 'Units', product.status || 'Active', Number(product.rating) || 0, order])
    }
    await conn.commit(); res.json({ saved: products.length })
  } catch (error) { if (conn) { try { await conn.rollback() } catch { /* Connection may already be closed. */ } }; console.error('Catalog sync failed:', error.message); res.status(500).json({ error: 'Could not save catalog.' }) }
  finally { conn?.release() }
})

app.put('/api/admin/records/:key', async (req, res) => {
  const key = String(req.params.key || '').slice(0, 180)
  if (!/^sajawat-[a-z0-9-]+$/i.test(key)) return res.status(400).json({ error: 'Invalid record key.' })
  const payload = JSON.stringify(req.body?.value ?? null)
  if (Buffer.byteLength(payload, 'utf8') > 32 * 1024 * 1024) return res.status(413).json({ error: 'This upload is too large.' })
  try {
    await pool.execute('INSERT INTO sn_admin_records(record_key,record_type,payload) VALUES(?,?,?) ON DUPLICATE KEY UPDATE record_type=VALUES(record_type),payload=VALUES(payload)', [key, key.replace(/^sajawat-/, '').split('-')[0], payload])
    res.json({ saved: true })
  } catch (error) { console.error('Admin record save failed:', error.message); res.status(500).json({ error: 'Could not save this admin data.' }) }
})

app.post('/api/products/:sku/reviews', async (req, res) => {
  const name = String(req.body.name || '').trim(), email = String(req.body.email || '').trim().toLowerCase()
  const title = String(req.body.title || '').trim(), body = String(req.body.body || '').trim()
  const rating = Number(req.body.rating), photos = Array.isArray(req.body.photos) ? req.body.photos : []
  if (!name || !email || !title || body.length < 10 || !Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ error: 'Add your name, email, a title, a review of at least 10 characters, and a rating from 1 to 5.' })
  if (photos.length > 5) return res.status(400).json({ error: 'Upload up to 5 review photos.' })
  const parsedPhotos = []
  for (const photo of photos) {
    const match = String(photo.data || '').match(/^data:(image\/(?:jpeg|png|webp));base64,([\s\S]+)$/i)
    if (!match) return res.status(400).json({ error: 'Review photos must be JPEG, PNG, or WebP.' })
    const bytes = Buffer.from(match[2], 'base64')
    if (bytes.length > 5 * 1024 * 1024) return res.status(413).json({ error: 'Each review photo must be 5 MB or smaller.' })
    parsedPhotos.push({ name: String(photo.name || 'review-photo').slice(0, 255), mime: match[1], bytes })
  }
  let conn
  try {
    conn = await pool.getConnection()
    await ensureReviewEvidenceSchema(conn)
    await conn.beginTransaction()
    const [[product]] = await conn.execute('SELECT id FROM sn_products WHERE sku=? LIMIT 1', [req.params.sku])
    if (!product) { await conn.rollback(); return res.status(404).json({ error: 'This product is not available for reviews.' }) }
    const [[customer]] = await conn.execute('SELECT id FROM sn_users WHERE email=? LIMIT 1', [email])
    const [created] = await conn.execute('INSERT INTO sn_reviews(product_id,customer_id,customer_name,customer_email,rating,title,body,status) VALUES(?,?,?,?,?,?,?,\'Pending\')', [product.id, customer?.id || null, name, email, rating, title, body])
    for (const photo of parsedPhotos) {
      const mediaId = await saveMediaBlobInChunks(conn, { fileName: photo.name, mime: photo.mime, altText: `Customer review photo for ${req.params.sku}`, bytes: photo.bytes })
      await conn.execute('INSERT INTO sn_review_evidence(review_id,media_id) VALUES(?,?)', [created.insertId, mediaId])
    }
    await conn.commit()
    res.status(201).json({ saved: true, id: created.insertId, status: 'Pending' })
  } catch (error) {
    if (conn) { try { await conn.rollback() } catch { /* Connection may already be closed. */ } }
    console.error('Product review save failed:', error.code || '', error.message)
    res.status(500).json({ error: 'Could not save your review. Please try again.' })
  } finally { conn?.release() }
})

async function fetchReviews({ sku, approvedOnly = false }) {
  const conn = await pool.getConnection()
  try {
    await ensureReviewEvidenceSchema(conn)
    const filters = [sku]
    const statusFilter = approvedOnly ? " AND r.status='Approved'" : ''
    const [rows] = await conn.execute(`SELECT r.id,r.customer_name AS name,r.customer_email AS email,r.rating,r.title,r.body,r.status,r.featured,r.created_at AS createdAt,p.sku AS productId,p.name AS productName,p.category_id AS categoryId
      FROM sn_reviews r JOIN sn_products p ON p.id=r.product_id WHERE p.sku=?${statusFilter} ORDER BY r.created_at DESC,r.id DESC`, filters)
    const ids = rows.map((row) => row.id)
    const [mediaRows] = ids.length ? await conn.query(`SELECT e.review_id,m.id,m.file_name,m.mime_type,m.alt_text,m.file_data FROM sn_review_evidence e JOIN sn_media m ON m.id=e.media_id WHERE e.review_id IN (${ids.map(() => '?').join(',')}) ORDER BY e.id`, ids) : [[]]
    const photos = new Map()
    for (const media of mediaRows) {
      const list = photos.get(media.review_id) || []
      list.push({ id: media.id, name: media.file_name || 'Review photo', mimeType: media.mime_type, alt: media.alt_text || 'Customer review photo', url: `data:${media.mime_type};base64,${Buffer.from(media.file_data || []).toString('base64')}` })
      photos.set(media.review_id, list)
    }
    return rows.map((row) => ({ id: row.id, name: row.name, email: row.email, rating: Number(row.rating), title: row.title || '', body: row.body || '', status: row.status, featured: Boolean(row.featured), createdAt: new Date(row.createdAt).getTime(), productId: row.productId, productName: row.productName, photos: photos.get(row.id) || [] }))
  } finally { conn.release() }
}

app.get('/api/products/:sku/reviews', async (req, res) => {
  try { res.json({ reviews: await fetchReviews({ sku: req.params.sku, approvedOnly: true }) }) }
  catch (error) { console.error('Product reviews fetch failed:', error.message); res.status(500).json({ error: 'Could not load product reviews.' }) }
})

app.get('/api/admin/reviews', async (_req, res) => {
  try {
    const conn = await pool.getConnection()
    try {
      await ensureReviewEvidenceSchema(conn)
      const [products] = await conn.query('SELECT DISTINCT p.sku FROM sn_reviews r JOIN sn_products p ON p.id=r.product_id')
      const reviews = (await Promise.all(products.map(({ sku }) => fetchReviews({ sku })))).flat().sort((a, b) => b.createdAt - a.createdAt)
      res.json({ reviews })
    } finally { conn.release() }
  } catch (error) { console.error('Admin reviews fetch failed:', error.message); res.status(500).json({ error: 'Could not load reviews.' }) }
})

app.patch('/api/admin/reviews/:id', async (req, res) => {
  const status = req.body.status === undefined ? null : String(req.body.status)
  const featured = req.body.featured === undefined ? null : (req.body.featured ? 1 : 0)
  if (status !== null && !['Pending','Approved','Rejected'].includes(status)) return res.status(400).json({ error: 'Invalid review status.' })
  try {
    const [result] = await pool.execute('UPDATE sn_reviews SET status=COALESCE(?,status),featured=COALESCE(?,featured) WHERE id=?', [status, featured, req.params.id])
    if (!result.affectedRows) return res.status(404).json({ error: 'Review was not found.' })
    res.json({ saved: true })
  } catch (error) { console.error('Admin review update failed:', error.message); res.status(500).json({ error: 'Could not update review.' }) }
})

app.delete('/api/admin/reviews/:id', async (req, res) => {
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const [evidence] = await conn.execute('SELECT media_id FROM sn_review_evidence WHERE review_id=?', [req.params.id])
    await conn.execute('DELETE FROM sn_review_evidence WHERE review_id=?', [req.params.id])
    const [deleted] = await conn.execute('DELETE FROM sn_reviews WHERE id=?', [req.params.id])
    if (!deleted.affectedRows) { await conn.rollback(); return res.status(404).json({ error: 'Review was not found.' }) }
    for (const item of evidence) await conn.execute('DELETE FROM sn_media WHERE id=?', [item.media_id])
    await conn.commit(); res.json({ deleted: true })
  } catch (error) { try { await conn.rollback() } catch { /* Connection may already have closed. */ }; console.error('Admin review delete failed:', error.message); res.status(500).json({ error: 'Could not delete review.' }) }
  finally { conn.release() }
})

app.post('/api/orders', async (req, res) => {
  const order = req.body || {}
  if (!order.id || !order.customer?.name || !Array.isArray(order.items) || !order.items.length) return res.status(400).json({ error: 'Order details are incomplete.' })
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const [users] = order.customer.email ? await conn.execute('SELECT id FROM sn_users WHERE email=? LIMIT 1', [String(order.customer.email).toLowerCase()]) : [[]]
    const [saved] = await conn.execute(`INSERT INTO sn_orders(order_number,customer_id,customer_name,customer_email,customer_phone,delivery_address,delivery_preference,status,payment_method,payment_status,subtotal,delivery_fee,handling_fee,total)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`, [order.id, users[0]?.id || null, order.customer.name, order.customer.email || null, order.customer.phone || null, order.deliveryAddress || null, order.deliveryPreference || 'standard', order.status || 'Order placed', order.paymentMethod || 'UPI', order.paymentStatus || 'Pending', Number(order.subtotal) || Number(order.total) || 0, Number(order.deliveryFee) || 0, Number(order.handlingFee) || 0, Number(order.total) || 0])
    const orderId = saved.insertId
    await conn.execute('DELETE FROM sn_order_items WHERE order_id=?', [orderId])
    for (const item of order.items) await conn.execute('INSERT INTO sn_order_items(order_id,product_name,product_sku,image_url,quantity,unit_price,selected_style,selected_finish,line_total) VALUES(?,?,?,?,?,?,?,?,?)', [orderId, item.name, item.sku || item.id || null, item.image || null, Number(item.quantity) || 1, Number(item.unitPrice ?? item.price) || 0, item.selectedStyle || null, item.selectedFinish || null, (Number(item.unitPrice ?? item.price) || 0) * (Number(item.quantity) || 1)])
    await conn.execute('INSERT INTO sn_payments(order_id,method,amount,status) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE id=id', [orderId, order.paymentMethod || 'UPI', Number(order.total) || 0, order.paymentStatus || 'Pending'])
    await conn.commit(); res.status(201).json({ saved: true, orderId: order.id })
  } catch (error) { await conn.rollback(); console.error('Order save failed:', error.message); res.status(500).json({ error: 'Could not save order.' }) }
  finally { conn.release() }
})

app.get('/api/admin/orders', async (_req, res) => {
  try {
    const [orders] = await pool.query('SELECT * FROM sn_orders ORDER BY created_at DESC')
    const ids = orders.map((order) => order.id)
    const [items] = ids.length ? await pool.query(`SELECT * FROM sn_order_items WHERE order_id IN (${ids.map(() => '?').join(',')}) ORDER BY id`, ids) : [[]]
    const grouped = new Map()
    for (const item of items) {
      const line = { id: item.product_sku, name: item.product_name, image: item.image_url, quantity: item.quantity, price: Number(item.unit_price), unitPrice: Number(item.unit_price), selectedStyle: item.selected_style, selectedFinish: item.selected_finish }
      grouped.set(item.order_id, [...(grouped.get(item.order_id) || []), line])
    }
    res.json({ orders: orders.map((order) => ({ id: order.order_number, createdAt: new Date(order.created_at).getTime(), total: Number(order.total), deliveryFee: Number(order.delivery_fee), handlingFee: Number(order.handling_fee), status: order.status, paymentMethod: order.payment_method, paymentStatus: order.payment_status, customer: { name: order.customer_name, email: order.customer_email, phone: order.customer_phone }, deliveryAddress: order.delivery_address || '', deliveryPreference: order.delivery_preference, items: grouped.get(order.id) || [] })) })
  } catch (error) { console.error('Admin orders fetch failed:', error.message); res.status(500).json({ error: 'Could not load orders.' }) }
})

app.get('/api/admin/returns/:number', async (req, res) => {
  try {
    const [[request]] = await pool.execute(`SELECT r.id,r.reason,r.problem_description AS problemDescription,r.affected_region AS affectedRegion,r.status,r.requested_at AS requestedAt,r.pickup_date AS pickupDate,r.staff_notes AS notes
      FROM sn_return_requests r JOIN sn_orders o ON o.id=r.order_id
      WHERE o.order_number=? ORDER BY r.requested_at DESC,r.id DESC LIMIT 1`, [req.params.number])
    if (!request) return res.status(404).json({ error: 'Return request was not found.' })
    const [files] = await pool.execute(`SELECT m.id,m.file_name AS fileName,m.mime_type AS mimeType,m.alt_text AS altText,m.file_data AS fileData,m.file_size AS fileSize
      FROM sn_return_evidence e JOIN sn_media m ON m.id=e.media_id WHERE e.return_id=? ORDER BY e.id`, [request.id])
    const evidence = files.map((file) => ({ id: file.id, fileName: file.fileName, mimeType: file.mimeType, altText: file.altText, fileSize: Number(file.fileSize || file.fileData?.length || 0), url: `data:${file.mimeType};base64,${Buffer.from(file.fileData || []).toString('base64')}` }))
    res.json({ request: { id: request.id, reason: request.reason || '', problemDescription: request.problemDescription || '', affectedRegion: request.affectedRegion || '', status: request.status, requestedAt: request.requestedAt, pickupDate: request.pickupDate, notes: request.notes || '', evidence } })
  } catch (error) { console.error('Admin return detail fetch failed:', error.message); res.status(500).json({ error: 'Could not load return request details.' }) }
})

app.patch('/api/admin/orders/:number/status', async (req, res) => {
  const status = String(req.body.status || '').trim()
  if (!['Order placed','Packed','Shipped','Delivered','Return requested','Cancelled'].includes(status)) return res.status(400).json({ error: 'Invalid order status.' })
  try {
    const [result] = await pool.execute("UPDATE sn_orders SET status=?, delivered_at=IF(?='Delivered',COALESCE(delivered_at,NOW()),delivered_at) WHERE order_number=?", [status,status,req.params.number])
    if (!result.affectedRows) return res.status(404).json({ error: 'Order was not found in the database.' })
    res.json({ saved: true, status })
  } catch (error) { console.error('Order status update failed:', error.message); res.status(500).json({ error: 'Could not update order status.' }) }
})

app.post('/api/orders/:number/cancel', requireCustomer, async (req, res) => {
  try {
    const [[order]] = await pool.execute('SELECT id,status,customer_email FROM sn_orders WHERE order_number=? LIMIT 1', [req.params.number])
    if (!order || String(order.customer_email || '').toLowerCase() !== req.user.email.toLowerCase()) return res.status(404).json({ error: 'Order not found for this account.' })
    if (['Packed','Shipped','Delivered','Cancelled'].includes(order.status)) return res.status(409).json({ error: 'This order can no longer be cancelled.' })
    await pool.execute("UPDATE sn_orders SET status='Cancelled' WHERE id=?", [order.id])
    res.json({ saved: true, status: 'Cancelled' })
  } catch (error) { console.error('Order cancellation failed:', error.message); res.status(500).json({ error: 'Could not cancel this order.' }) }
})

app.post('/api/orders/:number/returns', requireCustomer, async (req, res) => {
  const reasons = ['Defective Product','Damaged Product','Wrong Product Delivered','Different Item Received','Other Product Issue']
  const reason = String(req.body.reason || ''), description = String(req.body.description || '').trim(), region = String(req.body.region || '').trim()
  const evidence = Array.isArray(req.body.evidence) ? req.body.evidence : []
  if (!reasons.includes(reason) || description.length < 10 || !region || !evidence.length) return res.status(400).json({ error: 'Choose a reason, describe the issue, identify the affected area, and upload an image or video.' })
  if (evidence.length > 8) return res.status(400).json({ error: 'Upload up to 8 evidence files.' })
  for (const file of evidence) {
    const match = String(file.data || '').match(/^data:(image\/(?:jpeg|png|webp)|video\/(?:mp4|quicktime|webm));base64,([\s\S]+)$/i)
    if (!match) return res.status(400).json({ error: 'Evidence must be JPG, PNG, WEBP, MP4, MOV or WEBM.' })
    const bytes = Buffer.from(match[2], 'base64')
    const max = match[1].startsWith('video/') ? 20 : 5
    if (bytes.length > max * 1024 * 1024) return res.status(413).json({ error: `Each ${match[1].startsWith('video/') ? 'video' : 'image'} must be at most ${max} MB.` })
  }
  const totalEvidenceBytes = evidence.reduce((total, file) => total + Buffer.byteLength(String(file.data || '').split(',')[1] || '', 'base64'), 0)
  if (totalEvidenceBytes > 28 * 1024 * 1024) return res.status(413).json({ error: 'Keep the combined evidence size under 28 MB.' })
  let conn
  try {
    conn = await pool.getConnection()
    await ensureReturnSchema(conn)
    await conn.beginTransaction()
    const [[order]] = await conn.execute('SELECT id,status,customer_email,delivered_at,delivery_date,updated_at FROM sn_orders WHERE order_number=? LIMIT 1 FOR UPDATE', [req.params.number])
    if (!order || String(order.customer_email || '').toLowerCase() !== req.user.email.toLowerCase()) { await conn.rollback(); return res.status(404).json({ error: 'Order not found for this account.' }) }
    if (String(order.status || '').trim().toLowerCase() !== 'delivered') { await conn.rollback(); return res.status(409).json({ error: 'This order is not marked Delivered yet. Refresh My orders and try again.' }) }
    // Older delivered records may not have delivery timestamps. Preserve a one-time
    // timestamp so status-only legacy orders can use the same return window checks.
    const deliveredAt = order.delivered_at || order.delivery_date || order.updated_at || new Date()
    if (!order.delivered_at) await conn.execute('UPDATE sn_orders SET delivered_at=? WHERE id=? AND delivered_at IS NULL', [deliveredAt, order.id])
    const damage = reason === 'Damaged Product'
    const limit = damage ? 48 : 168
    if (Date.now() - new Date(deliveredAt).getTime() > limit * 3600000) { await conn.rollback(); return res.status(409).json({ error: damage ? 'Damage must be reported within 48 hours of delivery.' : 'This return is outside the 7-day reporting window.' }) }
    const [[duplicate]] = await conn.execute("SELECT id FROM sn_return_requests WHERE order_id=? AND status NOT IN ('Rejected','Return Completed','Refunded') LIMIT 1", [order.id])
    if (duplicate) { await conn.rollback(); return res.status(409).json({ error: 'An active return request already exists for this order.' }) }
    const [created] = await conn.execute('INSERT INTO sn_return_requests(order_id,customer_id,reason,problem_description,affected_region,status) VALUES(?,?,?,?,?,?)', [order.id,req.user.id,reason,description,region,'Return Requested'])
    for (const file of evidence) {
      const [,mime,payload] = String(file.data).match(/^data:(image\/(?:jpeg|png|webp)|video\/(?:mp4|quicktime|webm));base64,([\s\S]+)$/i)
      const bytes=Buffer.from(payload,'base64')
      const mediaId = await saveMediaBlobInChunks(conn, { fileName: String(file.name || 'return-evidence').slice(0,255), mime, altText: `Return evidence for ${req.params.number}`, bytes })
      await conn.execute('INSERT INTO sn_return_evidence(return_id,media_id) VALUES(?,?)',[created.insertId,mediaId])
    }
    await conn.execute('INSERT INTO sn_return_history(return_id,status,note,changed_by) VALUES(?,?,?,?)',[created.insertId,'Return Requested',description,req.user.id])
    await conn.execute("UPDATE sn_orders SET status='Return requested',return_requested_at=NOW() WHERE id=?",[order.id])
    await conn.commit(); res.status(201).json({ saved:true, returnId:`RET-${created.insertId}`, status:'Return Requested' })
  } catch (error) {
    if (conn) { try { await conn.rollback() } catch { /* The connection may already have closed. */ } }
    console.error('Return request failed:', error.code || '', error.message)
    const databaseUnavailable = ['ECONNRESET','ECONNREFUSED','ETIMEDOUT','PROTOCOL_CONNECTION_LOST','PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR'].includes(error.code)
    const schemaMissing = error.code === 'ER_NO_SUCH_TABLE' || error.code === 'ER_BAD_FIELD_ERROR'
    res.status(databaseUnavailable ? 503 : 500).json({ error: databaseUnavailable ? 'Database connection was lost. Check that MySQL is running, then retry.' : schemaMissing ? 'Return database setup is incomplete. Restart the API and retry; it will create the needed return tables.' : `Could not submit return request${error.code ? ` (${error.code})` : ''}. Please retry or contact support.` })
  } finally { conn?.release() }
})

app.get('/api/orders/mine', async (req, res) => {
  const email = String(req.query.email || '').trim().toLowerCase()
  if (!email) return res.status(400).json({ error: 'Email is required.' })
  try {
    const [orders] = await pool.execute('SELECT * FROM sn_orders WHERE customer_email=? ORDER BY created_at DESC', [email])
    const ids = orders.map((order) => order.id)
    const [items] = ids.length ? await pool.query(`SELECT * FROM sn_order_items WHERE order_id IN (${ids.map(() => '?').join(',')})`, ids) : [[]]
    res.json({ orders: orders.map((order) => ({ id: order.order_number, createdAt: new Date(order.created_at).getTime(), total: Number(order.total), deliveryFee: Number(order.delivery_fee), handlingFee: Number(order.handling_fee), status: order.status, paymentMethod: order.payment_method, paymentStatus: order.payment_status, deliveryAddress: order.delivery_address, deliveryPreference: order.delivery_preference, items: items.filter((item) => item.order_id === order.id).map((item) => ({ id: item.product_sku, name: item.product_name, image: item.image_url, quantity: item.quantity, unitPrice: Number(item.unit_price), selectedStyle: item.selected_style, selectedFinish: item.selected_finish })) })) })
  } catch (error) { console.error('Customer orders fetch failed:', error.message); res.status(500).json({ error: 'Could not load your order status.' }) }
})

app.get('/api/orders/lookup', async (req, res) => {
  const email = String(req.query.email || '').trim().toLowerCase(), number = String(req.query.number || '').trim()
  if (!email || !number) return res.status(400).json({ error: 'Order number and email are required.' })
  try {
    const [[order]] = await pool.execute('SELECT * FROM sn_orders WHERE order_number=? AND customer_email=? LIMIT 1', [number,email])
    if (!order) return res.status(404).json({ error: 'Order not found.' })
    const [items] = await pool.execute('SELECT * FROM sn_order_items WHERE order_id=?', [order.id])
    res.json({ order: { id: order.order_number, createdAt: new Date(order.created_at).getTime(), deliveredAt: order.delivered_at ? new Date(order.delivered_at).getTime() : null, total: Number(order.total), deliveryFee: Number(order.delivery_fee), handlingFee: Number(order.handling_fee), status: order.status, paymentMethod: order.payment_method, paymentStatus: order.payment_status, deliveryAddress: order.delivery_address, deliveryPreference: order.delivery_preference, items: items.map((item) => ({ id: item.product_sku, name: item.product_name, image: item.image_url, quantity: item.quantity, unitPrice: Number(item.unit_price), selectedStyle: item.selected_style, selectedFinish: item.selected_finish })) } })
  } catch (error) { console.error('Order lookup failed:', error.message); res.status(500).json({ error: 'Could not load this order.' }) }
})

app.post('/api/messages', async (req, res) => {
  const name = String(req.body.name || '').trim(), email = String(req.body.email || '').trim().toLowerCase()
  const subject = String(req.body.subject || 'Website enquiry').trim(), message = String(req.body.message || '').trim()
  if (!name || !email || !message) return res.status(400).json({ error: 'Name, email and message are required.' })
  try {
    await pool.execute('INSERT INTO sn_messages(customer_name,email,subject,message,folder,is_read) VALUES(?,?,?,?,\'inbox\',0)', [name,email,subject,message])
    res.status(201).json({ saved: true })
  } catch (error) { console.error('Contact message save failed:', error.message); res.status(500).json({ error: 'Could not save your message.' }) }
})

app.get('/api/admin/messages', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT id,customer_name,email,phone,subject,message,folder,is_read,starred,is_demo,created_at FROM sn_messages ORDER BY created_at DESC')
    res.json({ messages: rows.map((row) => ({ id: row.id, name: row.customer_name, email: row.email, phone: row.phone || '', subject: row.subject, message: row.message, folder: row.folder, isRead: Boolean(row.is_read), starred: Boolean(row.starred), demo: Boolean(row.is_demo), createdAt: new Date(row.created_at).getTime() })) })
  } catch (error) { console.error('Admin messages fetch failed:', error.message); res.status(500).json({ error: 'Could not load messages.' }) }
})

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error)
  const status = Number(error.status) || 500
  console.error('Unhandled API request error:', error.code || '', error.message)
  res.status(status).json({ error: status === 413 ? 'Request is too large. Reduce the evidence file size and try again.' : 'The server could not complete this request. Please retry.' })
})

const port = Number(process.env.API_PORT || 3002)
const server = app.listen(port, '127.0.0.1', () => console.log(`Sajawat API listening on http://localhost:${port}`))
server.on('error', (error) => { console.error('API server failed:', error.message); process.exitCode = 1 })
process.on('SIGINT', () => server.close(() => process.exit(0)))
process.on('SIGTERM', () => server.close(() => process.exit(0)))
