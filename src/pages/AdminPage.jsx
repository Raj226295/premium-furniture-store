import { WebsiteContentManager } from './WebsiteContentManager'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { Activity, AlertTriangle, Archive, ArrowDownToLine, ArrowRight, Bell, Boxes, CalendarDays, Camera, Check, ChevronRight, CircleCheck, CircleDollarSign, IndianRupee, CircleX, ClipboardList, Clock3, Eye, FileText, Filter, Headphones, Heart, History, Inbox, Layers3, LayoutDashboard, LogOut, Mail, MapPin, Menu, MessageSquare, Package, Pencil, Phone, Plus, RefreshCw, RotateCcw, Search, Send, Settings, ShieldCheck, ShoppingBag, SlidersHorizontal, Star, Trash2, Truck, Users, X } from 'lucide-react'
import { catalogProducts as catalog, formatPrice, updateCatalog } from '../data/products'
import { ProductWorkspaceEditor } from './ProductWorkspaceEditor'
import { ADMIN_SESSION_KEY } from '../auth/adminAuth'
import { api } from '../lib/api'
import './AdminPage.css'

const ORDER_PREFIX = 'sajawat-orders-'
const NAV = [
  ['Dashboard', LayoutDashboard], ['Products', Package], ['Inventory', Boxes], ['Orders', ShoppingBag],
  ['Returns & Pickups', Truck], ['Customers', Users], ['Payments', CircleDollarSign],
  ['Website Content', FileText], ['Messages', MessageSquare], ['Reviews & Ratings', Star], ['Shipping', Truck], ['Settings', Settings],
]
const readJson = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback } catch { return fallback } }
const readDemoProfiles = () => {
  let localProfiles = {}
  let sessionProfiles = {}
  try { localProfiles = JSON.parse(localStorage.getItem('sajawat-demo-profiles') || '{}') } catch { localProfiles = {} }
  try { sessionProfiles = JSON.parse(sessionStorage.getItem('sajawat-demo-profiles') || '{}') } catch { sessionProfiles = {} }
  return { ...sessionProfiles, ...localProfiles }
}
const allOrders = () => Object.keys(localStorage).filter((key) => key.startsWith(ORDER_PREFIX)).flatMap((key) => (readJson(key, []) || []).map((order) => ({ ...order, _storageKey: key }))).sort((a, b) => b.createdAt - a.createdAt)
const saveOrders = (orders) => { const groups = Object.groupBy ? Object.groupBy(orders, (order) => order._storageKey) : orders.reduce((acc, order) => ((acc[order._storageKey] ||= []).push(order), acc), {}); Object.entries(groups).forEach(([key, list]) => localStorage.setItem(key, JSON.stringify(list.map(({ _storageKey, ...order }) => order)))) }
const getReviews = () => Object.keys(localStorage).filter((key) => key.startsWith('sajawat-reviews-')).flatMap((key) => (readJson(key, []) || []).map((review) => ({ ...review, _storageKey: key })))
const money = (value) => formatPrice(Number(value) || 0)
const initials = (value = 'Sajawat Admin') => value.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
const formatSavedAddress = (address) => {
  if (!address) return ''
  if (typeof address === 'string') return address.trim()
  if (typeof address !== 'object') return ''
  return address.address || [address.street || address.addressLine, address.landmark && `Near ${address.landmark}`, [address.city, address.postalCode || address.pinCode].filter(Boolean).join(' '), address.state].filter(Boolean).join(', ')
}
const getOrderCustomer = (order, profiles = []) => {
  const accountId = order._storageKey?.slice(ORDER_PREFIX.length)
  const profile = profiles.find((item) => item.accountId === accountId)
  const sources = [order.customer, order.customerDetails, order.customerInfo, order.shippingDetails, order.deliveryDetails, order.user, profile, order].filter((value) => value && typeof value === 'object')
  const first = (...keys) => sources.map((source) => keys.map((key) => source[key]).find(Boolean)).find(Boolean) || ''
  const email = first('email', 'customerEmail', 'emailAddress') || (accountId?.startsWith('account:') ? accountId.slice('account:'.length) : '')
  const deliveryAddress = [order.deliveryAddress, order.shippingAddress, order.customerAddress, order.customer?.address, order.customerDetails?.address, order.shippingDetails?.address, order.deliveryDetails?.address, order.shippingDetails, order.deliveryDetails, order.address].map(formatSavedAddress).find(Boolean)
  const savedAddress = profile?.addresses?.find((address) => address.id === profile.defaultAddressId) || profile?.addresses?.[0]
  const address = deliveryAddress || formatSavedAddress(savedAddress)
  return {
    name: first('name', 'fullName', 'customerName', 'recipient') || (email ? email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()) : 'Guest customer'),
    email,
    phone: first('phone', 'mobile', 'mobileNumber', 'phoneNumber', 'customerPhone'),
    address,
    addressLabel: deliveryAddress ? 'Delivery address' : address ? 'Saved profile address' : '',
  }
}
function CustomerContactLines({ customer }) {
  return <div className="admin-full-contact">
    <span><Mail size={14}/><span>{customer.email || 'Email not recorded'}</span></span>
    <span><Phone size={14}/><span>{customer.phone || 'Phone not recorded'}</span></span>
    <span><MapPin size={14}/><span>{customer.address || customer.displayAddress || 'Address not recorded'}</span></span>
  </div>
}
const orderStatusClass = (status = '') => status === 'Delivered' ? 'delivered' : status === 'Cancelled' ? 'cancelled' : status === 'Return requested' ? 'return' : 'pending'
const getPaymentStatus = (order) => {
  const status = String(order.paymentStatus || '').toLowerCase()
  if (/refund/.test(status)) return 'Refunded'
  if (/fail|declin/.test(status)) return 'Failed'
  if (/paid|success|captured|complete/.test(status)) return 'Successful'
  if (/pending|pay on delivery|unpaid/.test(status) || /cash on delivery/i.test(order.paymentMethod || '')) return 'Pending'
  return 'Not recorded'
}
const paymentStatusClass = (status) => status === 'Successful' ? 'successful' : status === 'Failed' ? 'failed' : status === 'Refunded' ? 'refunded' : status === 'Pending' ? 'pending' : 'unknown'

function Metric({ icon: Icon, label, value, note, tone = 'green' }) {
  return <article className="admin-metric"><span className={`admin-metric-icon ${tone}`}><Icon size={20}/></span><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>
}

function AdminWorkspace({ onLogout }) {
  const [section, setSection] = useState('Dashboard')
  const [drawer, setDrawer] = useState(false)
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [stockFilter, setStockFilter] = useState('All stock')
  const [inventoryQuery, setInventoryQuery] = useState('')
  const [inventoryFilter, setInventoryFilter] = useState('All stock')
  const [orderStatusFilter, setOrderStatusFilter] = useState('All statuses')
  const [orderFromDate, setOrderFromDate] = useState('')
  const [orderToDate, setOrderToDate] = useState('')
  const [ordersPage, setOrdersPage] = useState(1)
  const [ordersPerPage, setOrdersPerPage] = useState(10)
  const [paymentQuery, setPaymentQuery] = useState('')
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('All statuses')
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('All methods')
  const [paymentFromDate, setPaymentFromDate] = useState('')
  const [paymentToDate, setPaymentToDate] = useState('')
  const [paymentsPage, setPaymentsPage] = useState(1)
  const [products, setProducts] = useState(() => readJson('sajawat-admin-products', catalog))
  const [stockMovements, setStockMovements] = useState(() => { const saved = readJson('sajawat-inventory-movements', []); return Array.isArray(saved) ? saved : [] })
  const [orders, setOrders] = useState(allOrders)
  const [customers, setCustomers] = useState(() => Object.values(readDemoProfiles()))
  const [customerQuery, setCustomerQuery] = useState('')
  const [customerForm, setCustomerForm] = useState(null)
  const [customerDetail, setCustomerDetail] = useState(null)
  const [reviews, setReviews] = useState(getReviews)
  const [reviewQuery, setReviewQuery] = useState('')
  const [reviewRatingFilter, setReviewRatingFilter] = useState('All ratings')
  const [reviewStatusFilter, setReviewStatusFilter] = useState('All statuses')
  const [activeReview, setActiveReview] = useState(null)
  const [messages, setMessages] = useState(() => readJson('sajawat-admin-messages', []))
  const [productForm, setProductForm] = useState(null)
  const [stockForm, setStockForm] = useState(null)
  const [toast, setToast] = useState('')
  const [activeOrder, setActiveOrder] = useState(null)
  const navigate = useNavigate()
  const lastSynced = useRef(new Map())
  useEffect(() => {
    const sync = () => {
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index)
        if (!key?.startsWith('sajawat-') || key === 'sajawat-auth-token') continue
        const value = localStorage.getItem(key)
        if (lastSynced.current.get(key) === value) continue
        try {
          api(`/admin/records/${encodeURIComponent(key)}`, { method: 'PUT', body: { value: JSON.parse(value) } })
            .then(() => lastSynced.current.set(key, value)).catch(() => {})
        } catch { /* Ignore values that are not JSON. */ }
      }
    }
    sync()
    const timer = setInterval(sync, 3000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    let active = true
    const refreshMessages = async () => {
      try { const result = await api('/admin/messages'); if (active) setMessages(result.messages) } catch { /* Keep browser-saved messages visible when API is offline. */ }
    }
    refreshMessages()
    const timer = setInterval(refreshMessages, 5000)
    return () => { active = false; clearInterval(timer) }
  }, [])
  useEffect(() => {
    let active = true
    const refreshReviews = async () => {
      try {
        const result = await api('/admin/reviews')
        if (active && Array.isArray(result.reviews)) setReviews(result.reviews.map((review) => ({ ...review, _storageKey: `sajawat-reviews-${review.productId}` })))
      } catch { /* Existing browser-only reviews remain visible while the API is unavailable. */ }
    }
    refreshReviews()
    const timer = setInterval(refreshReviews, 5000)
    return () => { active = false; clearInterval(timer) }
  }, [])
  useEffect(() => {
    let active = true
    const refreshOrders = async () => {
      try {
        const result = await api('/admin/orders')
        if (!active) return
        const local = allOrders()
        const localById = new Map(local.map((order) => [order.id, order]))
        setOrders(result.orders.map((order) => ({ ...localById.get(order.id), ...order })).concat(local.filter((order) => !result.orders.some((saved) => saved.id === order.id))))
      } catch { if (active) setOrders(allOrders()) }
    }
    refreshOrders()
    const timer = setInterval(refreshOrders, 4000)
    return () => { active = false; clearInterval(timer) }
  }, [])
  useEffect(() => { api('/catalog/sync', { method: 'POST', body: { products } }).catch(() => {}) }, [])
  useEffect(() => { setOrdersPage(1) }, [query, orderStatusFilter, orderFromDate, orderToDate, ordersPerPage])
  useEffect(() => { setPaymentsPage(1) }, [paymentQuery, paymentStatusFilter, paymentMethodFilter, paymentFromDate, paymentToDate])
  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(''), 2500) }
  const persistProducts = (next) => {
    try { localStorage.setItem('sajawat-admin-products', JSON.stringify(next)) }
    catch { notify('Browser storage is full. Remove uploaded images or use URLs.'); return false }
    updateCatalog(next); setProducts(next); notify('Catalog saved.');
    api('/catalog/sync', { method: 'POST', body: { products: next } }).catch((error) => notify(`Saved in browser; database sync failed: ${error.message}`))
    return true
  }
  const saveProduct = (next) => {
    const exists = products.some((product) => product.id === next.id)
    const saved = persistProducts(exists ? products.map((product) => product.id === next.id ? next : product) : [next, ...products])
    if (saved) { setProductForm(null); window.scrollTo(0, 0) }
    return saved
  }
  const updateOrder = (order, status) => {
    const next = orders.map((item) => item.id === order.id && item._storageKey === order._storageKey ? { ...item, status } : item)
    api(`/admin/orders/${encodeURIComponent(order.id)}/status`, { method: 'PATCH', body: { status } }).then(() => {
      saveOrders(next); setOrders(next); setActiveOrder({ ...order, status }); notify('Order status updated and saved.')
    }).catch((error) => notify(`Status not saved: ${error.message}`))
  }
  const saveStockAdjustment = (product, nextStock, reason, stockUnit) => {
    const currentStock = Number(product.stock ?? 8)
    const quantity = Math.max(0, Number(nextStock) || 0)
    const updatedAt = Date.now()
    const nextProducts = products.map((item) => item.id === product.id ? { ...item, stock: quantity, stockUnit, stockUpdatedAt: updatedAt } : item)
    const movement = { id: updatedAt, productId: product.id, productName: product.name, type: quantity > currentStock ? 'Restock' : 'Adjustment', change: quantity - currentStock, stockAfter: quantity, reason: reason.trim() || 'Manual stock adjustment', createdAt: updatedAt }
    setProducts(nextProducts)
    updateCatalog(nextProducts)
    localStorage.setItem('sajawat-admin-products', JSON.stringify(nextProducts))
    if (quantity === currentStock) {
      setStockForm(null)
      notify(`${product.name} stock unit updated.`)
      return
    }
    const nextMovements = [movement, ...stockMovements].slice(0, 100)
    setStockMovements(nextMovements)
    localStorage.setItem('sajawat-inventory-movements', JSON.stringify(nextMovements))
    setStockForm(null)
    notify(`${product.name} stock updated.`)
  }
  const deleteReview = (review) => {
    if (review.id) {
      api(`/admin/reviews/${review.id}`, { method: 'DELETE' }).then(() => {
        setReviews((current) => current.filter((item) => item.id !== review.id))
        setActiveReview((current) => current?.id === review.id ? null : current)
        notify('Review and its photos removed.')
      }).catch((error) => notify(`Review was not removed: ${error.message}`))
      return
    }
    const list = readJson(review._storageKey, []).filter((item) => item.createdAt !== review.createdAt || item.title !== review.title)
    localStorage.setItem(review._storageKey, JSON.stringify(list)); window.dispatchEvent(new CustomEvent('sajawat:reviews-updated', { detail: { storageKey: review._storageKey } })); setReviews(getReviews()); notify('Review removed.')
  }
  const updateReview = (review, changes) => {
    if (review.id) {
      api(`/admin/reviews/${review.id}`, { method: 'PATCH', body: changes }).then(() => {
        setReviews((current) => current.map((item) => item.id === review.id ? { ...item, ...changes } : item))
        setActiveReview((current) => current?.id === review.id ? { ...current, ...changes } : current)
        notify(changes.status ? `Review ${changes.status.toLowerCase()}.` : changes.featured ? 'Review featured on storefront.' : 'Review updated.')
      }).catch((error) => notify(`Review was not updated: ${error.message}`))
      return
    }
    const list = readJson(review._storageKey, []).map((item) => item.createdAt === review.createdAt && item.email === review.email ? { ...item, ...changes } : item)
    localStorage.setItem(review._storageKey, JSON.stringify(list)); window.dispatchEvent(new CustomEvent('sajawat:reviews-updated', { detail: { storageKey: review._storageKey } })); setReviews(getReviews()); setActiveReview((current) => current?.createdAt === review.createdAt ? { ...current, ...changes } : current); notify(changes.status ? `Review ${changes.status.toLowerCase()}.` : changes.featured ? 'Review featured on storefront.' : 'Review updated.')
  }
  const exportReviews = () => {
    const rows = [['Customer', 'Email', 'Product', 'Rating', 'Title', 'Review', 'Status', 'Featured', 'Date'], ...reviews.map((review) => [review.name, review.email, catalog.find((product) => product.id === review._storageKey.replace('sajawat-reviews-', ''))?.name || review._storageKey.replace('sajawat-reviews-', ''), review.rating, review.title, review.body, review.status || 'Approved', review.featured ? 'Yes' : 'No', new Date(review.createdAt).toLocaleString('en-IN')])]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'sajawat-reviews.csv'; link.click(); URL.revokeObjectURL(link.href)
  }
  const saveCustomer = (customer, changes) => {
    const profiles = readDemoProfiles()
    const current = profiles[customer.accountId] || customer
    let addresses = current.addresses || []
    let defaultAddressId = current.defaultAddressId || addresses[0]?.id
    if (changes.address?.trim()) {
      if (defaultAddressId && addresses.some((address) => address.id === defaultAddressId)) {
        addresses = addresses.map((address) => address.id === defaultAddressId ? { ...address, address: changes.address.trim() } : address)
      } else {
        const id = `address-${Date.now()}`
        addresses = [...addresses, { id, label: 'Primary', address: changes.address.trim() }]
        defaultAddressId = id
      }
    }
    const updated = { ...current, name: changes.name.trim(), phone: changes.phone.trim(), addresses, ...(defaultAddressId ? { defaultAddressId } : {}) }
    profiles[customer.accountId] = updated
    try {
      localStorage.setItem('sajawat-demo-profiles', JSON.stringify(profiles))
      sessionStorage.setItem('sajawat-demo-profiles', JSON.stringify(profiles))
      const activeProfile = JSON.parse(sessionStorage.getItem('sajawat-profile') || 'null')
      if (activeProfile?.accountId === customer.accountId) sessionStorage.setItem('sajawat-profile', JSON.stringify(updated))
      setCustomers(Object.values(profiles))
      setCustomerForm(null)
      setCustomerDetail((selected) => selected?.accountId === customer.accountId ? updated : selected)
      notify('Customer profile updated.')
    } catch { notify('Could not save the customer profile in this browser.') }
  }
  const deleteCustomer = (customer) => {
    if (!window.confirm(`Remove ${customer.name || customer.email || 'this customer'} from saved customer profiles? Their recorded orders will remain.`)) return
    const profiles = readDemoProfiles()
    delete profiles[customer.accountId]
    try {
      localStorage.setItem('sajawat-demo-profiles', JSON.stringify(profiles))
      sessionStorage.setItem('sajawat-demo-profiles', JSON.stringify(profiles))
      const activeProfile = JSON.parse(sessionStorage.getItem('sajawat-profile') || 'null')
      if (activeProfile?.accountId === customer.accountId) sessionStorage.removeItem('sajawat-profile')
      setCustomers(Object.values(profiles))
      if (customerDetail?.accountId === customer.accountId) setCustomerDetail(null)
      notify('Customer profile removed. Order history was kept.')
    } catch { notify('Could not remove the customer profile in this browser.') }
  }
  const filteredProducts = products.filter((product) => {
    const stock = Number(product.stock ?? 8)
    const matchesQuery = `${product.name} ${product.category} ${product.id} ${product.sku || ''}`.toLowerCase().includes(query.toLowerCase())
    const matchesCategory = categoryFilter === 'All categories' || product.category === categoryFilter
    const matchesStock = stockFilter === 'All stock' || (stockFilter === 'In stock' && stock > 5) || (stockFilter === 'Low stock' && stock > 0 && stock <= 5) || (stockFilter === 'Out of stock' && stock === 0)
    return matchesQuery && matchesCategory && matchesStock
  })
  const productCategories = [...new Set(products.map((product) => product.category).filter(Boolean))].sort()
  const filteredOrders = orders.filter((order) => {
    const customer = getOrderCustomer(order, customers)
    const searchable = `${order.id} ${customer.name} ${customer.email} ${customer.phone} ${order.items?.map((item) => item.name).join(' ')}`.toLowerCase()
    const date = new Date(order.createdAt)
    const from = orderFromDate ? new Date(`${orderFromDate}T00:00:00`) : null
    const to = orderToDate ? new Date(`${orderToDate}T23:59:59.999`) : null
    return searchable.includes(query.trim().toLowerCase()) &&
      (orderStatusFilter === 'All statuses' || (order.status || 'Order placed') === orderStatusFilter) &&
      (!from || date >= from) && (!to || date <= to)
  })
  const paymentMethods = [...new Set(orders.map((order) => order.paymentMethod).filter(Boolean))].sort()
  const paymentRows = orders.filter((order) => {
    const customer = getOrderCustomer(order, customers)
    const paymentStatus = getPaymentStatus(order)
    const searchText = `${order.id} ${customer.name} ${customer.email} ${customer.phone} ${order.paymentMethod || ''}`.toLowerCase()
    const date = new Date(order.createdAt)
    const from = paymentFromDate ? new Date(`${paymentFromDate}T00:00:00`) : null
    const to = paymentToDate ? new Date(`${paymentToDate}T23:59:59.999`) : null
    return searchText.includes(paymentQuery.trim().toLowerCase()) &&
      (paymentStatusFilter === 'All statuses' || paymentStatus === paymentStatusFilter) &&
      (paymentMethodFilter === 'All methods' || order.paymentMethod === paymentMethodFilter) &&
      (!from || date >= from) && (!to || date <= to)
  })
  const paymentPageCount = Math.max(1, Math.ceil(paymentRows.length / 10))
  const paginatedPayments = paymentRows.slice((paymentsPage - 1) * 10, paymentsPage * 10)
  const paidAmount = orders.filter((order) => getPaymentStatus(order) === 'Successful').reduce((sum, order) => sum + (Number(order.total) || 0), 0)
  const pendingPaymentCount = orders.filter((order) => getPaymentStatus(order) === 'Pending').length
  const successfulPaymentCount = orders.filter((order) => getPaymentStatus(order) === 'Successful').length
  const failedPaymentCount = orders.filter((order) => getPaymentStatus(order) === 'Failed').length
  const orderOnlyCustomers = new Map()
  orders.forEach((order) => {
    const details = getOrderCustomer(order, customers)
    const accountId = order._storageKey?.slice(ORDER_PREFIX.length)
    const alreadyLinked = customers.some((customer) => customer.accountId === accountId || (customer.email && details.email && customer.email.toLowerCase() === details.email.toLowerCase()) || (customer.phone && details.phone && customer.phone === details.phone))
    if (alreadyLinked) return
    const identity = details.email ? `email:${details.email.toLowerCase()}` : details.phone ? `phone:${details.phone}` : `order:${order.id}`
    const key = details.email ? `account:${details.email.toLowerCase()}` : details.phone ? `account:${details.phone}` : `order:${order.id}`
    const existing = orderOnlyCustomers.get(identity) || { accountId: key, name: details.name, email: details.email, phone: details.phone, addresses: [], orderIds: [], createdAt: order.createdAt, lastActiveAt: order.createdAt, isOrderOnly: true }
    existing.orderIds.push(order.id)
    existing.createdAt = Math.min(Number(existing.createdAt) || order.createdAt, order.createdAt)
    existing.lastActiveAt = Math.max(Number(existing.lastActiveAt) || 0, order.createdAt)
    if (details.address && !existing.addresses.some((address) => address.address === details.address)) existing.addresses.push({ id: `order-address-${order.id}`, label: details.addressLabel || 'Order address', address: details.address })
    orderOnlyCustomers.set(identity, existing)
  })
  const customerProfilesForPage = [...customers, ...orderOnlyCustomers.values()]
  const customerRecords = customerProfilesForPage.map((customer) => {
    const customerOrders = orders.filter((order) => {
      const orderAccount = order._storageKey?.slice(ORDER_PREFIX.length)
      const orderCustomer = getOrderCustomer(order, [customer])
      return orderAccount === customer.accountId || customer.orderIds?.includes(order.id) || (customer.email && orderCustomer.email.toLowerCase() === customer.email.toLowerCase()) || (customer.phone && orderCustomer.phone === customer.phone)
    }).sort((first, second) => second.createdAt - first.createdAt)
    const defaultAddress = customer.addresses?.find((address) => address.id === customer.defaultAddressId) || customer.addresses?.[0]
    const active = !customer.lastActiveAt || Date.now() - Number(customer.lastActiveAt) <= 30 * 24 * 60 * 60 * 1000
    return { ...customer, displayAddress: formatSavedAddress(defaultAddress), customerOrders, totalOrders: customerOrders.length, totalSpent: customerOrders.filter((order) => order.status !== 'Cancelled').reduce((sum, order) => sum + (Number(order.total) || 0), 0), latestOrder: customerOrders[0], status: active ? 'Active' : 'Inactive' }
  }).sort((first, second) => Number(second.createdAt || 0) - Number(first.createdAt || 0))
  const filteredCustomers = customerRecords.filter((customer) => `${customer.name} ${customer.email} ${customer.phone} ${customer.displayAddress} ${customer.latestOrder?.id || ''}`.toLowerCase().includes(customerQuery.trim().toLowerCase()))
  const activeCustomerCount = customerRecords.filter((customer) => customer.status === 'Active').length
  const customerRevenue = orders.filter((order) => order.status !== 'Cancelled').reduce((sum, order) => sum + (Number(order.total) || 0), 0)
  const orderPageCount = Math.max(1, Math.ceil(filteredOrders.length / ordersPerPage))
  const paginatedOrders = filteredOrders.slice((ordersPage - 1) * ordersPerPage, ordersPage * ordersPerPage)
  const revenue = orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0)
  const lowStock = products.filter((product) => { const stock = Number(product.stock ?? 8); return stock > 0 && stock <= 5 }).length
  const outOfStock = products.filter((product) => Number(product.stock ?? 8) === 0).length
  const unitsOnHand = products.reduce((sum, product) => sum + Number(product.stock ?? 8), 0)
  const stockRetailValue = products.reduce((sum, product) => sum + (Number(product.stock ?? 8) * (Number(product.price) || 0)), 0)
  const inventoryProducts = products.filter((product) => {
    const stock = Number(product.stock ?? 8)
    const matchesQuery = `${product.name} ${product.category} ${product.id} ${product.sku || ''}`.toLowerCase().includes(inventoryQuery.toLowerCase())
    const matchesStock = inventoryFilter === 'All stock' || (inventoryFilter === 'In stock' && stock > 5) || (inventoryFilter === 'Low stock' && stock > 0 && stock <= 5) || (inventoryFilter === 'Out of stock' && stock === 0)
    return matchesQuery && matchesStock
  })
  const exportOrders = () => {
    const rows = [['Order ID', 'Customer', 'Email', 'Phone', 'Delivery / saved address', 'Date', 'Items', 'Total', 'Payment method', 'Payment status', 'Order status'], ...orders.map((order) => { const customer = getOrderCustomer(order, customers); return [order.id, customer.name, customer.email, customer.phone, customer.address, new Date(order.createdAt).toLocaleString('en-IN'), order.items?.map((item) => `${item.name} × ${item.quantity}`).join('; '), order.total, order.paymentMethod, order.paymentStatus, order.status] })]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'sajawat-orders.csv'; link.click(); URL.revokeObjectURL(link.href)
  }
  const exportPayments = () => {
    const rows = [['Order ID', 'Customer', 'Email', 'Phone', 'Payment method', 'Payment status', 'Amount', 'Order status', 'Date'], ...paymentRows.map((order) => { const customer = getOrderCustomer(order, customers); return [order.id, customer.name, customer.email, customer.phone, order.paymentMethod || 'Not recorded', getPaymentStatus(order), order.total, order.status || 'Order placed', new Date(order.createdAt).toLocaleString('en-IN')] })]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'sajawat-payments.csv'; link.click(); URL.revokeObjectURL(link.href)
  }
  const exportCustomers = () => {
    const rows = [['Customer', 'Email', 'Phone', 'Saved address', 'Orders', 'Total spent', 'Latest order', 'Status', 'Joined'], ...customerRecords.map((customer) => [customer.name, customer.email, customer.phone, customer.displayAddress, customer.totalOrders, customer.totalSpent, customer.latestOrder?.id || '', customer.status, customer.createdAt ? new Date(customer.createdAt).toLocaleDateString('en-IN') : 'Not recorded'])]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'sajawat-customers.csv'; link.click(); URL.revokeObjectURL(link.href)
  }
  const pendingOrders = orders.filter((order) => !['Delivered', 'Cancelled'].includes(order.status)).length
  const heading = section === 'Dashboard' ? 'Welcome back, Admin! 👋' : section

  return <div className="admin-app">
    <aside className={`admin-sidebar ${drawer ? 'open' : ''}`}><div className="admin-logo"><span className="admin-brand-mark">SN</span><div><strong>Sajawat Niketan</strong><small>Admin workspace</small></div><button className="admin-drawer-close" onClick={() => setDrawer(false)} aria-label="Close menu"><X/></button></div>
      <nav>{NAV.map(([label, Icon]) => <button key={label} className={section === label ? 'active' : ''} onClick={() => { if (productForm && !window.confirm('Leave the product editor and discard changes?')) return; setProductForm(null); setSection(label); setQuery(''); setDrawer(false) }}><Icon size={18}/><span>{label}</span>{label === 'Messages' && messages.filter((message) => message.folder !== 'trash' && message.folder !== 'archived' && !message.isRead).length > 0 && <i>{messages.filter((message) => message.folder !== 'trash' && message.folder !== 'archived' && !message.isRead).length}</i>}</button>)}</nav>
      <div className="admin-sidebar-bottom">
        <button type="button" className="admin-sidebar-logout" onClick={onLogout}><LogOut size={17}/> Logout</button>
        <div className="admin-sidebar-status"><span className="admin-online-dot"/> Store management<span className="admin-version">v1.0</span></div>
      </div>
    </aside>
    {drawer && <button className="admin-scrim" aria-label="Close navigation" onClick={() => setDrawer(false)}/>}
    <section className="admin-main"><header className="admin-topbar"><button className="admin-menu-button" onClick={() => setDrawer(true)} aria-label="Open navigation"><Menu/></button><div className="admin-breadcrumb">Sajawat Niketan <ChevronRight size={14}/> <strong>{section}</strong></div><label className="admin-global-search"><Search size={17}/><input placeholder="Search products, orders…" value={query} onChange={(e) => setQuery(e.target.value)}/><kbd>⌘ K</kbd></label><button className="admin-notification" aria-label="Notifications" onClick={() => notify(`${orders.length} orders · ${messages.length} messages`)}><Bell size={19}/></button><div className="admin-avatar">A</div><div className="admin-user"><strong>Administrator</strong><small>Store owner</small></div><button className="admin-logout" onClick={onLogout} aria-label="Sign out"><LogOut size={18}/></button></header>
      <main className={`admin-content${section === 'Dashboard' ? ' admin-dashboard-content' : ''}`}>{productForm && section === 'Products' ? <ProductWorkspaceEditor key={productForm.id || 'new'} product={productForm} catalog={products} onClose={() => { setProductForm(null); window.scrollTo(0, 0) }} onSave={saveProduct}/> : <> <div className="admin-page-heading"><div><span className="admin-eyebrow">{section === 'Returns & Pickups' ? 'CUSTOMER CARE' : 'SAJAWAT NIKETAN · STORE MANAGEMENT'}</span><h1>{section === 'Orders' && <span className="admin-orders-title-icon"><ShoppingBag size={19}/></span>}{heading}</h1><p>{section === 'Dashboard' ? 'Live totals from your store.' : section === 'Inventory' ? 'Track available furniture, spot low stock, and record adjustments.' : section === 'Orders' ? 'Review customer orders, furniture details, and payment status.' : section === 'Customers' ? 'Manage customer profiles and their store activity.' : section === 'Payments' ? 'Review payment records saved by the furniture store checkout.' : section === 'Messages' ? 'Customer enquiries from your Sajawat Niketan contact form.' : section === 'Reviews & Ratings' ? 'Review customer feedback and choose what appears on your furniture storefront.' : section === 'Shipping' ? 'Prepare, dispatch, and follow deliveries for customer furniture orders.' : section === 'Returns & Pickups' ? 'Review product evidence, arrange collections and track every update.' : `Manage ${section.toLowerCase()} for your store.`}</p></div>{section === 'Products' && <button className="admin-primary admin-add" onClick={() => setProductForm({ name: '', category: 'Living room', price: '', image: '', detail: '', stock: '8' })}><Plus size={17}/> Add product</button>}{section === 'Orders' && <button className="admin-secondary" onClick={exportOrders}><ArrowDownToLine size={16}/> Export orders</button>}{section === 'Customers' && <div className="admin-customer-heading-search"><SearchFilter value={customerQuery} onChange={setCustomerQuery} placeholder="Search name, phone, email or order"/></div>}{section === 'Payments' && <button className="admin-secondary" onClick={exportPayments}><ArrowDownToLine size={16}/> Export payments</button>}{section === 'Messages' && <a className="admin-primary" href="mailto:vardhansingh38@gmail.com?subject=Sajawat%20Niketan%20customer%20enquiry"><Pencil size={16}/> Compose email</a>}{section === 'Reviews & Ratings' && <button className="admin-secondary admin-review-export" onClick={exportReviews}><ArrowDownToLine size={16}/> Export reviews</button>}</div>

      {section === 'Dashboard' && <>
        <div className="admin-metrics admin-dashboard-metrics"><Metric icon={CircleDollarSign} label="Total Revenue" value={money(revenue)} note="↑ Live · across all orders" tone="green"/><Metric icon={ShoppingBag} label="Total Orders" value={orders.length} note="↑ Live · all time" tone="red"/><Metric icon={Users} label="Total Customers" value={customers.length} note="↑ Live · this browser" tone="orange"/><Metric icon={Boxes} label="Total Products" value={products.length} note="↑ Live · in catalog" tone="green"/><Metric icon={ClipboardList} label="Pending Orders" value={pendingOrders} note="↑ Live · need attention" tone="red"/></div>
        <div className="admin-dashboard-grid admin-dashboard-panels">
          <section className="admin-panel admin-dashboard-products"><div className="admin-panel-head"><h2>Products</h2><button onClick={() => setSection('Products')}>Manage Products</button></div><div className="admin-dashboard-product-list">{products.slice(0, 5).map((product) => <article className="admin-dashboard-product" key={product.id}><img src={product.image} alt=""/><strong>{product.name}</strong><span>{product.stock ?? 8} in stock</span><b>{money(product.price)}</b></article>)}</div><div className="admin-dashboard-inventory"><div className="admin-panel-head"><h2>Inventory</h2><button onClick={() => setSection('Inventory')}>Manage Inventory</button></div><p>{lowStock} products are low on stock.</p></div></section>
          <section className="admin-panel admin-dashboard-orders"><div className="admin-panel-head"><h2>Recent Orders</h2><button onClick={() => setSection('Orders')}>View All Orders</button></div><div className="admin-table-wrap"><table className="admin-table admin-dashboard-order-table"><thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Amount</th><th>Status</th><th>Payment</th></tr></thead><tbody>{orders.slice(0, 6).map((order) => <tr key={`${order._storageKey}-${order.id}`}><td><button className="admin-order-link" onClick={() => setActiveOrder(order)}>{order.id}</button></td><td>{order._storageKey.replace(ORDER_PREFIX, '').replace('account:', '') || 'Guest'}</td><td>{new Date(order.createdAt).toLocaleDateString('en-IN')}</td><td><strong>{money(order.total)}</strong></td><td>{order.status || 'Order placed'}</td><td>{order.paymentStatus || order.paymentMethod || 'Pending'}</td></tr>)}</tbody></table>{!orders.length && <EmptyHint show text="No orders to show yet."/>}</div></section>
        </div>
      </>}
      {section === 'Products' && <section className="admin-panel admin-catalog-panel">
        <div className="admin-catalog-heading"><div><h2>Product catalog</h2><p>Furniture and home accents shown in your storefront.</p></div><span className="admin-catalog-total">{products.length} items</span></div>
        <div className="admin-catalog-toolbar"><SearchFilter value={query} onChange={setQuery} placeholder="Search product name or SKU"/><label className="admin-filter-field"><span>Category</span><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>All categories</option>{productCategories.map((category) => <option key={category}>{category}</option>)}</select></label><label className="admin-filter-field"><span>Stock</span><select value={stockFilter} onChange={(event) => setStockFilter(event.target.value)}><option>All stock</option><option>In stock</option><option>Low stock</option><option>Out of stock</option></select></label><button className="admin-secondary admin-reset" onClick={() => { setQuery(''); setCategoryFilter('All categories'); setStockFilter('All stock') }}>Reset</button></div>
        <div className="admin-catalog-table-wrap"><table className="admin-catalog-table"><thead><tr><th>Product</th><th>Category</th><th>Retail price</th><th>Stock</th><th>Storefront status</th><th>Actions</th></tr></thead><tbody>{filteredProducts.map((product) => {
          const stock = Number(product.stock ?? 8)
          const stockLabel = stock === 0 ? 'Out of stock' : stock < 5 ? 'Low stock' : 'In stock'
          return <tr key={product.id}><td><div className="admin-catalog-product"><img src={product.image} alt=""/><div><strong>{product.name}</strong><small>{product.tag || product.id}</small></div></div></td><td><span className="admin-category-pill">{product.category}</span></td><td><strong className="admin-catalog-price">{money(product.price)}</strong>{product.oldPrice && <small className="admin-old-price">{money(product.oldPrice)}</small>}</td><td><span className={`admin-stock-value ${stock <= 5 ? 'low' : ''}`}>{stock}</span><small className="admin-stock-unit">{product.stockUnit || 'Units'} available</small></td><td><span className={`admin-status-pill ${product.status === 'Draft' || product.status === 'Archived' ? 'inactive' : ''}`}><i/>{product.status || 'Active'}</span></td><td><div className="admin-catalog-actions"><button className="admin-icon-action" aria-label={`Edit ${product.name}`} title="Edit product" onClick={() => setProductForm({ ...product, stock })}><Pencil size={16}/></button><button className="admin-icon-action danger" aria-label={`Delete ${product.name}`} title="Delete product" onClick={() => { if (window.confirm(`Remove ${product.name} from the catalog?`)) persistProducts(products.filter((item) => item.id !== product.id)) }}><Trash2 size={17} strokeWidth={1.9}/></button></div></td></tr>
        })}</tbody></table>{!filteredProducts.length && <EmptyHint show text={products.length ? 'No products match these filters.' : 'Your catalog is empty. Add your first product to begin.'}/>}</div>
        <p className="admin-data-note">Catalog changes are saved in this browser and appear in the storefront after refresh.</p>
      </section>}
      {section === 'Inventory' && <>
        <div className="admin-metrics admin-inventory-metrics"><Metric icon={Boxes} label="Total products" value={products.length} note="All furniture pieces" tone="green"/><Metric icon={Package} label="Available stock" value={unitsOnHand.toLocaleString('en-IN')} note="Ready to sell" tone="blue"/><Metric icon={AlertTriangle} label="Low stock" value={lowStock} note="5 or fewer left" tone="gold"/><Metric icon={CircleX} label="Out of stock" value={outOfStock} note="None left" tone="red"/><Metric icon={IndianRupee} label="Stock value" value={money(stockRetailValue)} note="Total selling value" tone="violet"/></div>
        <section className="admin-panel admin-inventory-panel"><div className="admin-inventory-toolbar"><SearchFilter value={inventoryQuery} onChange={setInventoryQuery} placeholder="Search product name or SKU"/><label className="admin-filter-field"><span>Stock level</span><select value={inventoryFilter} onChange={(event) => setInventoryFilter(event.target.value)}><option>All stock</option><option>In stock</option><option>Low stock</option><option>Out of stock</option></select></label><span className="admin-inventory-count">{inventoryProducts.length} of {products.length} products</span></div>
          <div className="admin-inventory-table-wrap"><table className="admin-inventory-table"><thead><tr><th>Product</th><th>SKU</th><th>On hand</th><th>Unit retail price</th><th>Stock value</th><th>Updated</th><th>Action</th></tr></thead><tbody>{inventoryProducts.map((product) => {
            const stock = Number(product.stock ?? 8)
            const stockLabel = stock === 0 ? 'Out of stock' : stock <= 5 ? 'Low stock' : 'In stock'
            return <tr key={product.id}><td><div className="admin-inventory-product"><img src={product.image} alt=""/><div><strong>{product.name}</strong><small>{product.category} · {product.tag || 'Furniture'}</small></div></div></td><td><span className="admin-inventory-sku">{product.id}</span></td><td><strong className={`admin-inventory-units${stock <= 5 ? ' low' : ''}`}>{stock.toLocaleString('en-IN')} {product.stockUnit || 'Units'}</strong><span className={`admin-inventory-state${stock === 0 ? ' empty' : stock <= 5 ? ' warning' : ''}`}>{stockLabel}</span></td><td>{money(product.price)}</td><td><strong>{money(stock * (Number(product.price) || 0))}</strong></td><td className="admin-inventory-date">{product.stockUpdatedAt ? new Date(product.stockUpdatedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Not adjusted'}</td><td><button className="admin-secondary admin-adjust-button" onClick={() => setStockForm({ product, stock: stock, reason: '' })}><Pencil size={15}/> Adjust stock</button></td></tr>
          })}</tbody></table>{!inventoryProducts.length && <EmptyHint show text={products.length ? 'No products match this stock filter.' : 'Your catalog has no products yet.'}/>}</div>
        </section>
        <section className="admin-panel admin-stock-history"><div className="admin-inventory-history-heading"><div><h2><History size={19}/> Recent stock adjustments</h2><p>Manual stock corrections recorded on this browser.</p></div><span>{Math.min(stockMovements.length, 20)} latest</span></div>
          {stockMovements.length ? <div className="admin-inventory-table-wrap"><table className="admin-inventory-table admin-movement-table"><thead><tr><th>Product</th><th>Movement</th><th>Change</th><th>Stock after</th><th>Reason</th><th>Date</th></tr></thead><tbody>{stockMovements.slice(0, 20).map((movement) => <tr key={movement.id}><td><strong>{movement.productName}</strong></td><td><span className={`admin-movement-pill ${movement.change >= 0 ? 'positive' : 'negative'}`}>{movement.type}</span></td><td><strong className={movement.change >= 0 ? 'admin-change-positive' : 'admin-change-negative'}>{movement.change > 0 ? '+' : ''}{Number(movement.change).toLocaleString('en-IN')}</strong></td><td>{Number(movement.stockAfter).toLocaleString('en-IN')}</td><td>{movement.reason}</td><td className="admin-inventory-date">{new Date(movement.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td></tr>)}</tbody></table></div> : <div className="admin-history-empty"><span><History size={19}/></span><div><strong>No stock adjustments yet</strong><p>Choose “Adjust stock” on a product to record a correction or restock.</p></div></div>}
        </section>
      </>}
      {section === 'Orders' && <section className="admin-panel admin-orders-panel">
        <div className="admin-orders-toolbar"><SearchFilter value={query} onChange={(value) => { setQuery(value); setOrdersPage(1) }} placeholder="Search order ID, customer or product"/><label className="admin-filter-field"><span>Order status</span><select value={orderStatusFilter} onChange={(event) => { setOrderStatusFilter(event.target.value); setOrdersPage(1) }}><option>All statuses</option>{['Order placed', 'Packed', 'Shipped', 'Delivered', 'Return requested', 'Cancelled'].map((status) => <option key={status}>{status}</option>)}</select></label><label className="admin-filter-field"><span>From date</span><input type="date" value={orderFromDate} onChange={(event) => { setOrderFromDate(event.target.value); setOrdersPage(1) }}/></label><label className="admin-filter-field"><span>To date</span><input type="date" value={orderToDate} onChange={(event) => { setOrderToDate(event.target.value); setOrdersPage(1) }}/></label><button className="admin-secondary admin-order-reset" onClick={() => { setQuery(''); setOrderStatusFilter('All statuses'); setOrderFromDate(''); setOrderToDate(''); setOrdersPage(1) }}>Reset</button></div>
        <div className="admin-orders-table-wrap"><table className="admin-orders-table"><thead><tr><th>Order ID</th><th>Customer details</th><th>Furniture ordered</th><th>Date &amp; time</th><th>Amount</th><th>Status</th><th>Payment</th><th>Details</th></tr></thead><tbody>{paginatedOrders.map((order) => {
          const customer = getOrderCustomer(order, customers)
          const firstItem = order.items?.[0]
          const status = order.status || 'Order placed'
          return <tr key={`${order._storageKey}-${order.id}`}><td><button className="admin-order-id" onClick={() => setActiveOrder({ ...order, customerDetails: customer })}>{order.id}</button><small>{order.items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) || 0} pieces</small></td><td><div className="admin-order-customer"><span className="admin-order-customer-avatar">{initials(customer.name)}</span><div><strong>{customer.name}</strong><CustomerContactLines customer={customer}/></div></div></td><td><div className="admin-order-items-preview">{firstItem?.image && <img src={firstItem.image} alt=""/>}<div><strong>{firstItem?.name || 'Furniture order'}</strong><small>{firstItem ? `Qty ${firstItem.quantity}${order.items.length > 1 ? ` · +${order.items.length - 1} more item${order.items.length > 2 ? 's' : ''}` : ''}` : 'No item details saved'}</small></div></div></td><td><span className="admin-order-date"><CalendarDays size={13}/>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span><span className="admin-order-time"><Clock3 size={13}/>{new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</span></td><td><strong className="admin-order-amount">{money(order.total)}</strong></td><td><span className={`admin-order-status ${orderStatusClass(status)}`}>{status}</span></td><td><span className={`admin-payment-status ${order.paymentStatus === 'Paid' ? 'paid' : ''}`}>{order.paymentStatus || order.paymentMethod || 'Pending'}</span><small className="admin-payment-method">{order.paymentMethod || 'Payment pending'}</small></td><td><button className="admin-icon-action admin-view-order" aria-label={`View order ${order.id}`} title="View order details" onClick={() => setActiveOrder({ ...order, customerDetails: customer })}><Eye size={16}/></button></td></tr>
        })}</tbody></table>{!filteredOrders.length && <EmptyHint show text={orders.length ? 'No orders match these filters.' : 'No customer orders have been placed yet.'}/>}</div>
        <footer className="admin-orders-pagination"><span>Showing {filteredOrders.length ? (ordersPage - 1) * ordersPerPage + 1 : 0}–{Math.min(ordersPage * ordersPerPage, filteredOrders.length)} of {filteredOrders.length} orders</span><div><label>Rows per page<select value={ordersPerPage} onChange={(event) => { setOrdersPerPage(Number(event.target.value)); setOrdersPage(1) }}><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option></select></label><button className="admin-secondary" disabled={ordersPage <= 1} onClick={() => setOrdersPage((page) => Math.max(1, page - 1))}>Previous</button><span className="admin-page-count">{ordersPage} / {orderPageCount}</span><button className="admin-secondary" disabled={ordersPage >= orderPageCount} onClick={() => setOrdersPage((page) => Math.min(orderPageCount, page + 1))}>Next</button></div></footer>
      </section>}
      {section === 'Returns & Pickups' && <ReturnsManager orders={orders} customers={customers} onView={(order) => setActiveOrder({ ...order, customerDetails: getOrderCustomer(order, customers) })}/>}
      {section === 'Customers' && <>
        <div className="admin-metrics admin-customer-metrics"><Metric icon={Users} label="Total customers" value={customerRecords.length} note="Saved customer profiles" tone="green"/><Metric icon={ShoppingBag} label="Total orders" value={orders.length} note="Recorded checkouts" tone="gold"/><Metric icon={CircleDollarSign} label="Total revenue" value={money(customerRevenue)} note="Excludes cancelled orders" tone="blue"/><Metric icon={Users} label="Active customers" value={activeCustomerCount} note="Seen in the last 30 days" tone="green"/><Metric icon={Users} label="Inactive customers" value={customerRecords.length - activeCustomerCount} note="No recent sign-in" tone="violet"/></div>
        <section className="admin-panel admin-customers-panel"><div className="admin-customers-table-wrap"><table className="admin-customers-table"><thead><tr><th>Customer details</th><th>Contact details</th><th>Total orders</th><th>Total spent</th><th>Latest order</th><th>Status</th><th>Joined on</th><th>Actions</th></tr></thead><tbody>{filteredCustomers.map((customer) => <tr key={customer.accountId}><td><div className="admin-customer-identity"><span className="admin-customer-avatar">{initials(customer.name)}</span><div><strong>{customer.name || 'Customer'}</strong><small>{customer.accountId || 'Customer profile'}</small></div></div></td><td><CustomerContactLines customer={customer}/></td><td><strong className="admin-customer-number">{customer.totalOrders}</strong></td><td><strong className="admin-customer-spend">{money(customer.totalSpent)}</strong></td><td>{customer.latestOrder ? <div className="admin-customer-latest"><strong>{customer.latestOrder.id}</strong><small>{new Date(customer.latestOrder.createdAt).toLocaleDateString('en-IN')}</small></div> : <span className="admin-no-order">No orders yet</span>}</td><td><span className={`admin-customer-status ${customer.status.toLowerCase()}`}><i/>{customer.status}</span></td><td className="admin-customer-joined">{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString('en-IN') : 'Not recorded'}</td><td><div className="admin-customer-actions"><button className="admin-icon-action" aria-label={`View ${customer.name}`} title="View customer" onClick={() => setCustomerDetail(customer)}><Eye size={16}/></button><button className="admin-icon-action" aria-label={`Edit ${customer.name}`} title="Edit customer" onClick={() => setCustomerForm(customer)}><Pencil size={16}/></button><button className="admin-icon-action danger" aria-label={`Remove ${customer.name}`} title="Remove customer" onClick={() => deleteCustomer(customer)}><Trash2 size={17} strokeWidth={1.9}/></button></div></td></tr>)}</tbody></table>{!filteredCustomers.length && <EmptyHint show text={customerRecords.length ? 'No customers match this search.' : 'Customer profiles will appear here after sign in or checkout.'}/>}</div>
          <footer className="admin-customers-footer"><span>Showing {filteredCustomers.length} of {customerRecords.length} customers</span><button className="admin-secondary" onClick={exportCustomers}><ArrowDownToLine size={16}/> Export customers</button></footer>
        </section>
      </>}
      {section === 'Payments' && <>
        <div className="admin-metrics admin-payment-metrics"><Metric icon={ClipboardList} label="Payment records" value={orders.length} note="One record per order" tone="green"/><Metric icon={CircleDollarSign} label="Paid amount" value={money(paidAmount)} note="Successful checkout payments" tone="blue"/><Metric icon={Clock3} label="Pending payments" value={pendingPaymentCount} note="Includes cash on delivery" tone="gold"/><Metric icon={Check} label="Successful" value={successfulPaymentCount} note="Marked paid at checkout" tone="green"/><Metric icon={CircleX} label="Failed payments" value={failedPaymentCount} note="Recorded failures" tone="red"/></div>
        <section className="admin-panel admin-payments-panel"><div className="admin-payment-toolbar"><SearchFilter value={paymentQuery} onChange={setPaymentQuery} placeholder="Search order, customer, email or phone"/><label className="admin-filter-field"><span>Payment status</span><select value={paymentStatusFilter} onChange={(event) => setPaymentStatusFilter(event.target.value)}><option>All statuses</option>{['Successful', 'Pending', 'Failed', 'Refunded', 'Not recorded'].map((status) => <option key={status}>{status}</option>)}</select></label><label className="admin-filter-field"><span>Payment method</span><select value={paymentMethodFilter} onChange={(event) => setPaymentMethodFilter(event.target.value)}><option>All methods</option>{paymentMethods.map((method) => <option key={method}>{method}</option>)}</select></label><label className="admin-filter-field"><span>From date</span><input type="date" value={paymentFromDate} onChange={(event) => setPaymentFromDate(event.target.value)}/></label><label className="admin-filter-field"><span>To date</span><input type="date" value={paymentToDate} onChange={(event) => setPaymentToDate(event.target.value)}/></label><button className="admin-secondary admin-payment-reset" onClick={() => { setPaymentQuery(''); setPaymentStatusFilter('All statuses'); setPaymentMethodFilter('All methods'); setPaymentFromDate(''); setPaymentToDate('') }}>Reset</button></div>
          <div className="admin-payments-table-wrap"><table className="admin-payments-table"><thead><tr><th>Order payment</th><th>Customer</th><th>Payment method</th><th>Amount</th><th>Payment status</th><th>Order status</th><th>Date &amp; time</th><th>Details</th></tr></thead><tbody>{paginatedPayments.map((order) => {
            const customer = getOrderCustomer(order, customers)
            const status = getPaymentStatus(order)
            return <tr key={`${order._storageKey}-${order.id}`}><td><button className="admin-payment-order-id" onClick={() => setActiveOrder({ ...order, customerDetails: customer })}>{order.id}</button><small>{order.items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) || 0} furniture pieces</small></td><td><div className="admin-payment-customer"><span className="admin-customer-avatar">{initials(customer.name)}</span><div><strong>{customer.name}</strong><CustomerContactLines customer={customer}/></div></div></td><td><strong className="admin-payment-method-name">{order.paymentMethod || 'Not recorded'}</strong><small className="admin-payment-channel">Sajawat checkout</small></td><td><strong className="admin-payment-amount">{money(order.total)}</strong></td><td><span className={`admin-payment-state ${paymentStatusClass(status)}`}><i/>{status}</span></td><td><span className={`admin-order-status ${orderStatusClass(order.status || 'Order placed')}`}>{order.status || 'Order placed'}</span></td><td><span className="admin-order-date"><CalendarDays size={13}/>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span><span className="admin-order-time"><Clock3 size={13}/>{new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</span></td><td><button className="admin-icon-action admin-view-order" aria-label={`View payment for order ${order.id}`} onClick={() => setActiveOrder({ ...order, customerDetails: customer })}><Eye size={16}/></button></td></tr>
          })}</tbody></table>{!paymentRows.length && <EmptyHint show text={orders.length ? 'No payments match these filters.' : 'Payment records appear here after a customer places an order.'}/>}</div>
          <footer className="admin-payment-pagination"><span>Showing {paymentRows.length ? (paymentsPage - 1) * 10 + 1 : 0}–{Math.min(paymentsPage * 10, paymentRows.length)} of {paymentRows.length} payment records</span><div><button className="admin-secondary" disabled={paymentsPage <= 1} onClick={() => setPaymentsPage((page) => Math.max(1, page - 1))}>Previous</button><span>{paymentsPage} / {paymentPageCount}</span><button className="admin-secondary" disabled={paymentsPage >= paymentPageCount} onClick={() => setPaymentsPage((page) => Math.min(paymentPageCount, page + 1))}>Next</button></div></footer>
        </section>
        <p className="admin-payment-demo-note"><ShieldCheck size={15}/> These are local checkout records. No payment gateway is connected, and no card or bank details are stored.</p>
      </>}
      {section === 'Website Content' && <WebsiteContentManager notify={notify}/>}
      {section === 'Messages' && <MessageManager messages={messages} setMessages={(next) => { setMessages(next); localStorage.setItem('sajawat-admin-messages', JSON.stringify(next)) }} notify={notify}/>}
      {section === 'Reviews & Ratings' && <ReviewsManager reviews={reviews} products={products} query={reviewQuery} setQuery={setReviewQuery} ratingFilter={reviewRatingFilter} setRatingFilter={setReviewRatingFilter} statusFilter={reviewStatusFilter} setStatusFilter={setReviewStatusFilter} onUpdate={updateReview} onDelete={deleteReview} onOpen={setActiveReview} onRefresh={() => api('/admin/reviews').then((result) => setReviews(result.reviews.map((review) => ({ ...review, _storageKey: `sajawat-reviews-${review.productId}` })))).catch(() => setReviews(getReviews()))}/>}
      {section === 'Shipping' && <ShippingManager orders={orders} customers={customers} onUpdate={updateOrder} onView={(order) => setActiveOrder({ ...order, customerDetails: getOrderCustomer(order, customers) })}/>}
      {section === 'Settings' && <SettingsManager notify={notify}/>}
      </>} </main>
      <footer className="admin-footer"><span>© {new Date().getFullYear()} Sajawat Niketan</span><span><ShieldCheck size={14}/> Admin workspace</span></footer>
    </section>
    {stockForm && <StockAdjustmentDialog product={stockForm.product} initialStock={stockForm.stock} onClose={() => setStockForm(null)} onSave={(quantity, reason, unit) => saveStockAdjustment(stockForm.product, quantity, reason, unit)}/>}
    {customerForm && <CustomerEditor customer={customerForm} onClose={() => setCustomerForm(null)} onSave={(changes) => saveCustomer(customerForm, changes)}/>}
    {customerDetail && <CustomerDetailsDialog customer={customerDetail} onClose={() => setCustomerDetail(null)} onOpenOrder={(order) => { setCustomerDetail(null); setActiveOrder({ ...order, customerDetails: getOrderCustomer(order, customers) }) }}/>}
    {activeOrder && <OrderDialog order={activeOrder} customerProfiles={customers} onClose={() => setActiveOrder(null)} onUpdate={updateOrder}/>}
    {activeReview && <ReviewDetailsDialog review={reviews.find((review) => activeReview.id ? review.id === activeReview.id : review._storageKey === activeReview._storageKey && review.createdAt === activeReview.createdAt) || activeReview} product={products.find((product) => product.id === (activeReview.productId || activeReview._storageKey?.replace('sajawat-reviews-', '')))} onClose={() => setActiveReview(null)} onUpdate={updateReview}/>}
    {toast && <div className="admin-toast"><Check size={16}/>{toast}</div>}
  </div>
}

function SearchFilter({ value, onChange, placeholder = 'Search' }) { return <label className="admin-table-search"><Search size={16}/><input placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)}/></label> }
function PanelIntro({ title, text }) { return <div className="admin-section-intro"><div><h2>{title}</h2><p>{text}</p></div></div> }
function EmptyHint({ show, text }) { return show ? <div className="admin-empty"><span><ClipboardList size={22}/></span><strong>{text}</strong></div> : null }
function CustomerEditor({ customer, onClose, onSave }) {
  const [form, setForm] = useState({ name: customer.name || '', phone: customer.phone || '', address: customer.displayAddress || '' })
  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  return <div className="admin-modal-scrim" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><form className="admin-modal admin-customer-editor" onSubmit={(event) => { event.preventDefault(); onSave(form) }}>
    <header><div><span className="admin-eyebrow">CUSTOMER PROFILE</span><h2>Edit customer</h2></div><button type="button" className="admin-icon-action" onClick={onClose} aria-label="Close customer editor"><X/></button></header>
    <label className="admin-field">Customer name<input required value={form.name} onChange={(event) => change('name', event.target.value)}/></label>
    <label className="admin-field">Email address<input type="email" value={customer.email || ''} readOnly/><small className="admin-field-note">Email is the sign-in identifier for this demo account.</small></label>
    <label className="admin-field">Phone number<input value={form.phone} onChange={(event) => change('phone', event.target.value)} placeholder="Add phone number"/></label>
    <label className="admin-field">Default saved address<textarea rows="3" value={form.address} onChange={(event) => change('address', event.target.value)} placeholder="Add a saved delivery address"/></label>
    <div className="admin-modal-actions"><button type="button" className="admin-secondary" onClick={onClose}>Cancel</button><button className="admin-primary"><Check size={16}/> Save customer</button></div>
  </form></div>
}
function CustomerDetailsDialog({ customer, onClose, onOpenOrder }) {
  return <div className="admin-modal-scrim" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="admin-modal admin-customer-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="customer-dialog-title">
    <header><div className="admin-customer-dialog-title"><span className="admin-customer-avatar">{initials(customer.name)}</span><div><span className="admin-eyebrow">CUSTOMER PROFILE</span><h2 id="customer-dialog-title">{customer.name || 'Customer'}</h2></div></div><button type="button" className="admin-icon-action" onClick={onClose} aria-label="Close customer details"><X/></button></header>
    <div className="admin-customer-detail-grid"><section><h3>Contact details</h3>{customer.email && <p><Mail size={14}/>{customer.email}</p>}{customer.phone && <p><Phone size={14}/>{customer.phone}</p>}{!customer.email && !customer.phone && <p>Contact details not recorded.</p>}</section><section><h3>Account</h3><p><span>Status</span><strong className={`admin-customer-status ${customer.status.toLowerCase()}`}><i/>{customer.status}</strong></p><p><span>Joined</span><strong>{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString('en-IN') : 'Not recorded'}</strong></p></section></div>
    <section className="admin-customer-address-list"><h3>Saved addresses</h3>{customer.addresses?.length ? customer.addresses.map((address, index) => <article key={address.id || index}><MapPin size={14}/><div><strong>{address.label || `Address ${index + 1}`}</strong><span>{formatSavedAddress(address) || 'Address details not recorded'}</span></div></article>) : <p>No saved addresses.</p>}</section>
    <section className="admin-customer-order-history"><h3>Order history <span>{customer.customerOrders?.length || 0}</span></h3>{customer.customerOrders?.length ? customer.customerOrders.map((order) => <button type="button" key={`${order._storageKey}-${order.id}`} onClick={() => onOpenOrder(order)}><span><strong>{order.id}</strong><small>{new Date(order.createdAt).toLocaleDateString('en-IN')} · {order.status || 'Order placed'}</small></span><b>{money(order.total)}</b><ArrowRight size={15}/></button>) : <p>No orders placed yet.</p>}</section>
    <button type="button" className="admin-primary admin-wide" onClick={onClose}>Done</button>
  </section></div>
}
function OrderTable({ orders, onSelect, showActions = false }) { return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer / items</th><th>Payment</th><th>Total</th><th>Status</th><th>Date</th>{showActions && <th>Manage</th>}</tr></thead><tbody>{orders.map((order) => <tr key={`${order._storageKey}-${order.id}`}><td><button className="admin-order-link" onClick={() => onSelect(order)}>{order.id}</button></td><td><strong>{order.items?.[0]?.name || 'Order'}</strong><small>{order.items?.length || 0} item types · {order.paymentMethod || 'Payment pending'}</small></td><td>{order.paymentStatus || '—'}</td><td><strong>{money(order.total)}</strong></td><td><span className="admin-status">{order.status || 'Order placed'}</span></td><td>{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>{showActions && <td><button className="admin-secondary admin-row-action" onClick={() => onSelect(order)}>Update</button></td>}</tr>)}</tbody></table>{!orders.length && <EmptyHint show text="No orders to show."/>}</div> }
function OrderDialog({ order, customerProfiles, onClose, onUpdate }) {
  const customer = order.customerDetails || getOrderCustomer(order, customerProfiles)
  return <div className="admin-modal-scrim" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="admin-modal admin-order-dialog" role="dialog" aria-modal="true" aria-labelledby="order-dialog-title">
    <header><div><span className="admin-eyebrow">CUSTOMER ORDER</span><h2 id="order-dialog-title">{order.id}</h2></div><button type="button" className="admin-icon-action" onClick={onClose} aria-label="Close order details"><X/></button></header>
    <section className="admin-order-detail-card"><h3>Customer details</h3><strong>{customer.name}</strong>{customer.email && <span><Mail size={14}/>{customer.email}</span>}{customer.phone && <span><Phone size={14}/>{customer.phone}</span>}{customer.address && <span><MapPin size={14}/><b>{customer.addressLabel}:</b> {customer.address}</span>}{!customer.email && !customer.phone && !customer.address && <span>Contact details were not saved with this order.</span>}</section>
    <div className="admin-order-items">{order.items?.map((item, index) => <div key={`${item.id || item.name}-${index}`}><img src={item.image} alt=""/><span><strong>{item.name}</strong><small>Qty {item.quantity}{item.selectedStyle ? ` · ${item.selectedStyle}` : ''}{item.selectedFinish ? ` · ${item.selectedFinish}` : ''}</small></span><b>{money((item.unitPrice || 0) * (item.quantity || 0))}</b></div>)}</div>
    <div className="admin-order-detail-grid"><div><span>Order date</span><strong>{new Date(order.createdAt).toLocaleString('en-IN')}</strong></div><div><span>Delivery</span><strong>{(order.deliveryPreference || 'standard').replace(/^./, (letter) => letter.toUpperCase())}</strong></div><div><span>Payment method</span><strong>{order.paymentMethod || 'Not recorded'}</strong></div><div><span>Payment status</span><strong>{order.paymentStatus || 'Pending'}</strong></div></div>
    <label className="admin-field">Order status<select value={order.status || 'Order placed'} onChange={(event) => onUpdate(order, event.target.value)}>{['Order placed', 'Packed', 'Shipped', 'Delivered', 'Return requested', 'Cancelled'].map((status) => <option key={status}>{status}</option>)}</select></label>
    <div className="admin-modal-total"><span>Order total</span><strong>{money(order.total)}</strong></div><button className="admin-primary admin-wide" onClick={onClose}>Done</button>
  </section></div>
}
function StockAdjustmentDialog({ product, initialStock, onClose, onSave }) {
  const [mode, setMode] = useState('count')
  const [direction, setDirection] = useState('receive')
  const [quantity, setQuantity] = useState('')
  const [reason, setReason] = useState('')
  const [stockUnit, setStockUnit] = useState(product.stockUnit || 'Pieces')
  const unitChanged = stockUnit.trim() !== (product.stockUnit || 'Pieces')
  const amount = Number(quantity)
  const validAmount = quantity !== '' && Number.isSafeInteger(amount) && amount >= (mode === 'count' ? 0 : 1)
  const nextQuantity = quantity === '' ? initialStock : mode === 'count' ? amount : initialStock + (direction === 'receive' ? amount : -amount)
  const valid = Boolean(stockUnit.trim()) && ((validAmount && Number.isSafeInteger(nextQuantity) && nextQuantity >= 0 && (nextQuantity !== initialStock || unitChanged)) || (quantity === '' && unitChanged))
  return <div className="admin-modal-scrim" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><form className="admin-modal admin-stock-dialog" role="dialog" aria-modal="true" aria-labelledby="stock-dialog-title" onSubmit={(event) => { event.preventDefault(); if (valid) onSave(nextQuantity, reason, stockUnit.trim()) }}>
    <header><div className="admin-stock-dialog-heading"><span className="admin-stock-dialog-icon"><Layers3 size={21}/></span><div><h2 id="stock-dialog-title">Adjust product stock</h2><p>{product.name} · Currently {initialStock.toLocaleString('en-IN')} {product.stockUnit || 'Pieces'}</p></div></div><button type="button" className="admin-icon-action" onClick={onClose} aria-label="Close stock adjustment"><X size={18}/></button></header>
    <label className="admin-field">Adjustment type<select value={mode} onChange={(event) => { setMode(event.target.value); setQuantity('') }}><option value="count">Set exact stock count</option><option value="change">Add or remove stock</option></select></label>
    {mode === 'change' && <label className="admin-field">Direction<select value={direction} onChange={(event) => setDirection(event.target.value)}><option value="receive">Receive stock</option><option value="remove">Remove stock</option></select></label>}
    <label className="admin-field">{mode === 'count' ? 'New on-hand quantity' : 'Quantity to change'}<input type="number" min={mode === 'count' ? 0 : 1} step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)}/></label>
    <label className="admin-field">Stock unit<input value={stockUnit} maxLength={32} required list="stock-unit-options" onChange={(event) => setStockUnit(event.target.value)} placeholder="Enter unit name"/><datalist id="stock-unit-options">{['Pieces', 'Sets', 'Units', 'Boxes', 'Pairs'].map((unit) => <option key={unit} value={unit}/>)}</datalist></label>
    <div className="admin-stock-unit-note"><span>{valid ? `New stock: ${nextQuantity.toLocaleString('en-IN')} ${stockUnit.trim()}.` : validAmount && nextQuantity < 0 ? 'Cannot remove more than the available stock.' : 'Type your own unit name or choose a suggestion. The quantity uses this unit.'}</span></div>
    <label className="admin-field">Reason<textarea rows="3" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="e.g. New delivery, damaged item or stock correction"/></label>
    <div className="admin-modal-actions"><button type="button" className="admin-secondary" onClick={onClose}>Cancel</button><button className="admin-primary" disabled={!valid}><Check size={16}/> Save stock change</button></div>
  </form></div>
}
function MessageManager({ messages, setMessages, notify }) {
  const refreshMessages = async () => {
    try { const result = await api('/admin/messages'); setMessages(result.messages) }
    catch (error) { notify(`Could not refresh messages: ${error.message}`) }
  }
  useEffect(() => {
    if (localStorage.getItem('sajawat-demo-messages-added')) return
    const examples = [
      { id: 'demo-enquiry-sofa', name: 'Neha Sharma', email: 'neha@example.com', subject: '[Demo] Custom sofa enquiry', message: 'Hello Sajawat Niketan, I like the Sunday Linen Sofa. Can I order it in a different fabric colour? Please share the custom size options and delivery time to Purnia.' },
      { id: 'demo-enquiry-delivery', name: 'Aarav Kumar', email: 'aarav@example.com', subject: '[Demo] Dining table delivery', message: 'Hi, I am interested in the Willow Dining Table. Do you deliver to my area, and does the delivery include furniture assembly?' },
    ]
    const now = Date.now()
    const additions = examples.filter((example) => !messages.some((message) => message.id === example.id)).map((example, index) => ({ ...example, demo: true, folder: 'inbox', isRead: false, starred: false, createdAt: now - index * 60000 }))
    localStorage.setItem('sajawat-demo-messages-added', 'yes')
    if (additions.length) setMessages([...additions, ...messages])
  }, [])
  const [folder, setFolder] = useState('inbox')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const records = messages.map((message) => ({ ...message, folder: message.folder || 'inbox', isRead: Boolean(message.isRead), starred: Boolean(message.starred) }))
  const unread = records.filter((message) => message.folder !== 'trash' && message.folder !== 'archived' && !message.isRead).length
  const folderItems = [{ id: 'inbox', label: 'Inbox', icon: Inbox, count: records.filter((message) => message.folder === 'inbox').length }, { id: 'unread', label: 'Unread', icon: Mail, count: unread }, { id: 'starred', label: 'Starred', icon: Star, count: records.filter((message) => message.starred && message.folder !== 'trash').length }, { id: 'sent', label: 'Sent', icon: Send, count: records.filter((message) => message.folder === 'sent').length }, { id: 'archived', label: 'Archived', icon: Archive, count: records.filter((message) => message.folder === 'archived').length }, { id: 'trash', label: 'Trash', icon: Trash2, count: records.filter((message) => message.folder === 'trash').length }]
  const visible = records.filter((message) => {
    const matchesFolder = folder === 'unread' ? !message.isRead && message.folder === 'inbox' : folder === 'starred' ? message.starred && message.folder !== 'trash' : message.folder === folder
    const text = `${message.name} ${message.email} ${message.subject} ${message.message}`.toLowerCase()
    return matchesFolder && text.includes(search.trim().toLowerCase())
  }).sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
  const selected = records.find((message) => message.id === selectedId && visible.some((item) => item.id === message.id)) || visible[0]
  const update = (id, changes) => setMessages(records.map((message) => message.id === id ? { ...message, ...changes } : message))
  const selectMessage = (message) => { setSelectedId(message.id); if (!message.isRead) update(message.id, { isRead: true }) }
  const dateLabel = (value) => value ? new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : 'Date not recorded'
  const previews = (message) => String(message.message || '').replace(/\s+/g, ' ').trim()
  return <div className="admin-message-page">
    <div className="admin-metrics admin-message-metrics"><Metric icon={Inbox} label="Inbox" value={records.filter((message) => message.folder === 'inbox').length} note="Customer enquiries" tone="green"/><Metric icon={Mail} label="Unread" value={unread} note="Need a response" tone="red"/><Metric icon={Star} label="Starred" value={records.filter((message) => message.starred && message.folder !== 'trash').length} note="Saved for follow-up" tone="gold"/><Metric icon={Send} label="Sent conversations" value={records.filter((message) => message.folder === 'sent').length} note="Replies recorded here" tone="blue"/></div>
    <section className="admin-panel admin-message-workspace">
      <aside className="admin-message-folders"><a className="admin-primary admin-message-compose" href="mailto:vardhansingh38@gmail.com?subject=Sajawat%20Niketan%20customer%20enquiry"><Pencil size={16}/> New email</a><div className="admin-message-folder-list">{folderItems.map(({ id, label, icon: Icon, count }) => <button key={id} className={folder === id ? 'active' : ''} onClick={() => { setFolder(id); setSelectedId(null) }}><Icon size={17}/><span>{label}</span><b>{count}</b></button>)}</div><p className="admin-message-storage-note"><ShieldCheck size={14}/> Website enquiries are saved to the store inbox.</p></aside>
      <section className="admin-message-list-column"><div className="admin-message-list-tools"><label><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email or message"/></label><button className="admin-icon-action" title="Refresh messages" aria-label="Refresh messages" onClick={refreshMessages}><RefreshCw size={16}/></button></div><div className="admin-message-list">{visible.map((message) => <article key={message.id} className={`admin-message-item${selected?.id === message.id ? ' selected' : ''}${message.isRead ? '' : ' unread'}`}><button className="admin-message-open" onClick={() => selectMessage(message)}><span className="admin-message-avatar">{initials(message.name || 'Customer')}</span><span className="admin-message-preview"><strong>{message.name || 'Customer'}</strong><b>{message.subject || 'Website enquiry'}</b><span>{previews(message).slice(0, 86) || 'No message text'}{previews(message).length > 86 ? '…' : ''}</span><small>{message.email || 'No email recorded'} · {dateLabel(message.createdAt)}</small></span></button><button className={`admin-message-star${message.starred ? ' active' : ''}`} aria-label={message.starred ? 'Remove star' : 'Star message'} onClick={() => update(message.id, { starred: !message.starred })}><Star size={17} fill={message.starred ? 'currentColor' : 'none'}/></button>{!message.isRead && <i className="admin-message-unread-dot"/>}</article>)}{!visible.length && <div className="admin-message-empty"><Inbox size={23}/><strong>{records.length ? 'No conversations in this view' : 'Your inbox is clear'}</strong><span>{records.length ? 'Try another folder or search term.' : 'Customer enquiries submitted through your website will appear here.'}</span></div>}</div><footer className="admin-message-list-footer">{visible.length} conversation{visible.length === 1 ? '' : 's'} · {folderItems.find((item) => item.id === folder)?.label}</footer></section>
      <section className="admin-message-detail">{selected ? <><header className="admin-message-detail-head"><div><span className="admin-message-avatar">{initials(selected.name || 'Customer')}</span><div><h2>{selected.name || 'Customer'}</h2><a href={`mailto:${encodeURIComponent(selected.email || '')}`}>{selected.email || 'No email recorded'}</a><small>{dateLabel(selected.createdAt)}</small></div></div><div className="admin-message-actions"><button className={`admin-icon-action${selected.starred ? ' starred' : ''}`} title={selected.starred ? 'Unstar' : 'Star'} aria-label={selected.starred ? 'Unstar message' : 'Star message'} onClick={() => update(selected.id, { starred: !selected.starred })}><Star size={16} fill={selected.starred ? 'currentColor' : 'none'}/></button><button className="admin-icon-action" title={selected.isRead ? 'Mark unread' : 'Mark read'} aria-label={selected.isRead ? 'Mark unread' : 'Mark read'} onClick={() => update(selected.id, { isRead: !selected.isRead })}><Mail size={16}/></button>{selected.folder === 'trash' ? <button className="admin-icon-action" title="Restore to inbox" aria-label="Restore to inbox" onClick={() => update(selected.id, { folder: 'inbox' })}><Inbox size={16}/></button> : <button className="admin-icon-action" title="Archive" aria-label="Archive" onClick={() => update(selected.id, { folder: 'archived' })}><Archive size={16}/></button>}<button className="admin-icon-action danger" title={selected.folder === 'trash' ? 'Delete forever' : 'Move to trash'} aria-label={selected.folder === 'trash' ? 'Delete forever' : 'Move to trash'} onClick={() => selected.folder === 'trash' ? setMessages(records.filter((message) => message.id !== selected.id)) : update(selected.id, { folder: 'trash' })}><Trash2 size={16}/></button></div></header><div className="admin-message-body"><span className="admin-message-subject-label">CUSTOMER ENQUIRY</span><h3>{selected.subject || 'Website enquiry'}</h3><p>{selected.message || 'No message text was recorded.'}</p><div className="admin-message-customer-card"><span><Mail size={15}/><b>Email</b></span><a href={`mailto:${encodeURIComponent(selected.email || '')}`}>{selected.email || 'Not provided'}</a>{selected.phone && <span><Phone size={15}/><b>Phone</b>{selected.phone}</span>}</div>{selected.demo ? <p className="admin-message-reply-note">Sample enquiry for preview. No customer email will be sent.</p> : <a className="admin-primary admin-message-reply" href={`mailto:${encodeURIComponent(selected.email || '')}?subject=${encodeURIComponent(`Re: ${selected.subject || 'Website enquiry'}`)}`}><Mail size={16}/> Reply via email</a>}{!selected.demo && <p className="admin-message-reply-note">Your email app will open with the customer address. Replies are sent outside this admin demo.</p>}</div></> : <div className="admin-message-empty admin-message-detail-empty"><Mail size={25}/><strong>Select a conversation</strong><span>Choose an enquiry to see its full details and reply.</span></div>}</section>
    </section>
  </div>
}

function ReviewsManager({ reviews, products, query, setQuery, ratingFilter, setRatingFilter, statusFilter, setStatusFilter, onUpdate, onDelete, onOpen, onRefresh }) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  useEffect(() => { setPage(1) }, [query, ratingFilter, statusFilter, pageSize])
  const prepared = reviews.map((review) => ({ ...review, status: review.status || 'Approved', product: products.find((product) => product.id === (review.productId || review._storageKey?.replace('sajawat-reviews-', ''))) }))
  const approved = prepared.filter((review) => review.status === 'Approved')
  const pending = prepared.filter((review) => review.status === 'Pending')
  const featured = prepared.filter((review) => review.featured && review.status === 'Approved')
  const average = approved.length ? (approved.reduce((total, review) => total + Number(review.rating || 0), 0) / approved.length).toFixed(1) : '—'
  const filtered = prepared.filter((review) => {
    const text = `${review.name} ${review.email} ${review.title} ${review.body} ${review.product?.name || review._storageKey}`.toLowerCase()
    return text.includes(query.trim().toLowerCase()) && (ratingFilter === 'All ratings' || Number(review.rating) === Number(ratingFilter)) && (statusFilter === 'All statuses' || review.status === statusFilter)
  }).sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const pageReviews = filtered.slice((page - 1) * pageSize, page * pageSize)
  useEffect(() => { setPage((current) => Math.min(current, pageCount)) }, [pageCount])
  const exportFiltered = () => {
    const rows = [['Customer', 'Email', 'Product', 'Rating', 'Title', 'Review', 'Status', 'Featured', 'Date'], ...filtered.map((review) => [review.name, review.email, review.product?.name || review.productId || review._storageKey?.replace('sajawat-reviews-', ''), review.rating, review.title, review.body, review.status, review.featured ? 'Yes' : 'No', new Date(review.createdAt).toLocaleString('en-IN')])]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'sajawat-reviews-filtered.csv'; link.click(); URL.revokeObjectURL(link.href)
  }
  return <div className="admin-review-page">
    <div className="admin-review-summary"><section className="admin-panel admin-review-rating-overview"><div className="admin-review-average"><span>Approved rating</span><strong>{average}</strong><div className="admin-review-stars" aria-label={`${average} out of 5 stars`}>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={15} fill={Number(average) >= star ? 'currentColor' : 'none'}/>)}</div><small>{approved.length} published review{approved.length === 1 ? '' : 's'}</small></div><div className="admin-review-distribution">{[5, 4, 3, 2, 1].map((rating) => { const count = approved.filter((review) => Number(review.rating) === rating).length; return <div key={rating}><span>{rating}<Star size={12}/></span><i><b style={{ width: `${approved.length ? count / approved.length * 100 : 0}%` }}/></i><strong>{count}</strong></div> })}</div></section><Metric icon={MessageSquare} label="Total reviews" value={prepared.length} note="All customer feedback" tone="green"/><Metric icon={Check} label="Approved" value={approved.length} note="Visible on storefront" tone="blue"/><Metric icon={Clock3} label="Pending approval" value={pending.length} note="Awaiting moderation" tone="gold"/><Metric icon={Star} label="Featured" value={featured.length} note="Highlighted reviews" tone="violet"/></div>
    <section className="admin-panel admin-reviews-panel"><div className="admin-reviews-toolbar"><label className="admin-review-search"><Search size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customer, product, email or review"/></label><label className="admin-filter-field"><span>Rating</span><select value={ratingFilter} onChange={(event) => setRatingFilter(event.target.value)}><option>All ratings</option>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}</select></label><label className="admin-filter-field"><span>Review status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>Pending</option><option>Approved</option><option>Rejected</option></select></label><button className="admin-secondary" onClick={() => { onRefresh(); setQuery(''); setRatingFilter('All ratings'); setStatusFilter('All statuses'); setPage(1) }}><RefreshCw size={15}/> Refresh</button><button className="admin-secondary admin-review-export-inline" onClick={exportFiltered}><ArrowDownToLine size={15}/> Export filtered</button></div>
      <div className="admin-reviews-table-wrap"><table className="admin-reviews-table"><thead><tr><th>Customer &amp; review</th><th>Product</th><th>Rating</th><th>Status</th><th>Actions</th></tr></thead><tbody>{pageReviews.map((review, index) => <tr key={`${review._storageKey}-${review.createdAt}-${index}`}><td><div className="admin-review-customer"><span className="admin-customer-avatar">{initials(review.name || 'Customer')}</span><div><strong>{review.name || 'Customer'}</strong><small>{review.email || 'Email not recorded'}</small><button className="admin-review-title" onClick={() => onOpen(review)}>{review.title || 'Customer review'}</button><p>{review.body || 'No written review.'}</p><small>{review.createdAt ? new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date not recorded'}</small></div></div></td><td><div className="admin-review-product">{review.product?.image ? <img src={review.product.image} alt=""/> : <span><Package size={17}/></span>}<div><strong>{review.product?.name || 'Removed product'}</strong><small>{review.product?.category || review._storageKey.replace('sajawat-reviews-', '')}</small></div></div></td><td><div className="admin-review-rating"><span>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={14} fill={star <= Number(review.rating) ? 'currentColor' : 'none'}/>)}</span><strong>{Number(review.rating || 0).toFixed(1)}</strong></div></td><td><span className={`admin-review-status ${review.status.toLowerCase()}`}><i/>{review.status}</span>{review.featured && <span className="admin-review-featured-pill"><Star size={11} fill="currentColor"/> Featured</span>}</td><td><div className="admin-review-actions"><button className="admin-icon-action" title="View full review" aria-label="View full review" onClick={() => onOpen(review)}><Eye size={16}/></button>{review.status === 'Approved' ? <button className="admin-icon-action" title="Hide from storefront" aria-label="Hide review from storefront" onClick={() => onUpdate(review, { status: 'Pending', featured: false })}><Clock3 size={16}/></button> : <><button className="admin-icon-action admin-review-approve" title="Approve review" aria-label="Approve review" onClick={() => onUpdate(review, { status: 'Approved' })}><Check size={16}/></button>{review.status === 'Pending' && <button className="admin-icon-action danger" title="Reject review" aria-label="Reject review" onClick={() => onUpdate(review, { status: 'Rejected', featured: false })}><X size={15}/></button>}</>}{review.status === 'Approved' && <button className={`admin-icon-action${review.featured ? ' featured' : ''}`} title={review.featured ? 'Remove featured status' : 'Feature review'} aria-label={review.featured ? 'Remove featured review' : 'Feature review'} onClick={() => onUpdate(review, { featured: !review.featured })}><Star size={15} fill={review.featured ? 'currentColor' : 'none'}/></button>}<button className="admin-icon-action danger" title="Delete review" aria-label="Delete review" onClick={() => { if (window.confirm(`Permanently remove ${review.name || 'this customer'}’s review?`)) onDelete(review) }}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table>{!filtered.length && <EmptyHint show text={prepared.length ? 'No reviews match these filters.' : 'Customer reviews submitted on product pages will appear here.'}/>}</div><footer className="admin-reviews-footer"><span>Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)} of {filtered.length} reviews</span><div className="admin-review-pagination"><label>Rows<select value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option></select></label><button className="admin-secondary" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button><span>Page {page} of {pageCount}</span><button className="admin-secondary" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>Next</button></div></footer>
    </section>
  </div>
}

function ReviewDetailsDialog({ review, product, onClose, onUpdate }) {
  if (!review) return null
  const status = review.status || 'Approved'
  return <div className="admin-modal-scrim" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="admin-modal admin-review-detail-modal" role="dialog" aria-modal="true" aria-labelledby="admin-review-detail-title"><header><div><span className="admin-eyebrow">CUSTOMER FEEDBACK</span><h2 id="admin-review-detail-title">{review.title || 'Product review'}</h2></div><button className="admin-icon-action" aria-label="Close review details" onClick={onClose}><X size={17}/></button></header><div className="admin-review-detail-meta"><span className="admin-customer-avatar">{initials(review.name || 'Customer')}</span><div><strong>{review.name || 'Customer'}</strong><small>{review.email || 'Email not recorded'}</small><small>{review.createdAt ? new Date(review.createdAt).toLocaleString('en-IN') : 'Date not recorded'}</small></div><span className={`admin-review-status ${status.toLowerCase()}`}><i/>{status}</span></div><div className="admin-review-detail-rating">{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={18} fill={star <= Number(review.rating) ? 'currentColor' : 'none'}/>)}<strong>{Number(review.rating || 0).toFixed(1)} / 5</strong></div><p className="admin-review-detail-body">{review.body || 'No written review.'}</p>{review.photos?.length > 0 && <div className="admin-review-photo-grid" aria-label="Customer uploaded photos">{review.photos.map((photo, index) => <a key={photo.id || index} href={photo.url} target="_blank" rel="noreferrer"><img src={photo.url} alt={photo.alt || `Customer review photo ${index + 1}`}/></a>)}</div>}{product && <div className="admin-review-detail-product"><img src={product.image} alt=""/><span><small>REVIEWED PRODUCT</small><strong>{product.name}</strong><small>{product.category}</small></span></div>}<footer className="admin-modal-actions">{status !== 'Approved' && <button className="admin-primary" onClick={() => onUpdate(review, { status: 'Approved' })}><Check size={15}/> Approve review</button>}{status === 'Approved' && <button className="admin-secondary" onClick={() => onUpdate(review, { status: 'Pending', featured: false })}><Clock3 size={15}/> Hide review</button>}<button className="admin-secondary" onClick={onClose}>Close</button></footer></section></div>
}
function ShippingManager({ orders, customers, onUpdate, onView }) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const statusOf = (order) => order.status || 'Order placed'
  const inTransit = orders.filter((order) => statusOf(order) === 'Shipped').length
  const delivered = orders.filter((order) => statusOf(order) === 'Delivered').length
  const pendingDispatch = orders.filter((order) => ['Order placed', 'Packed'].includes(statusOf(order))).length
  const issues = orders.filter((order) => ['Cancelled', 'Return requested'].includes(statusOf(order))).length
  const visible = orders.filter((order) => {
    const customer = getOrderCustomer(order, customers)
    const text = `${order.id} ${customer.name} ${customer.email} ${customer.phone} ${customer.address} ${order.trackingNumber || order.trackingId || ''}`.toLowerCase()
    const date = new Date(order.createdAt)
    return text.includes(query.trim().toLowerCase()) && (statusFilter === 'All statuses' || statusOf(order) === statusFilter) && (!fromDate || date >= new Date(`${fromDate}T00:00:00`)) && (!toDate || date <= new Date(`${toDate}T23:59:59`))
  })
  const progress = (status) => status === 'Delivered' ? 100 : status === 'Shipped' ? 75 : status === 'Packed' ? 45 : status === 'Order placed' ? 15 : 0
  const exportVisible = () => {
    const rows = [['Order ID', 'Customer', 'Email', 'Phone', 'Delivery address', 'Items', 'Order date', 'Delivery preference', 'Carrier', 'Tracking number', 'Order status'], ...visible.map((order) => { const customer = getOrderCustomer(order, customers); return [order.id, customer.name, customer.email, customer.phone, customer.address, (order.items || []).map((item) => `${item.name} x ${item.quantity}`).join('; '), new Date(order.createdAt).toLocaleString('en-IN'), order.deliveryPreference || 'Not recorded', order.carrier || order.shippingCarrier || 'Not configured', order.trackingNumber || order.trackingId || 'Not recorded', statusOf(order)] })]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'sajawat-shipping-orders.csv'; link.click(); URL.revokeObjectURL(link.href)
  }
  return <div className="admin-shipping-page">
    <div className="admin-metrics admin-shipping-metrics"><Metric icon={Package} label="Total orders" value={orders.length} note="Orders to fulfil" tone="green"/><Metric icon={Truck} label="In transit" value={inTransit} note="Marked as shipped" tone="blue"/><Metric icon={Check} label="Delivered" value={delivered} note="Delivery complete" tone="violet"/><Metric icon={Clock3} label="Pending dispatch" value={pendingDispatch} note="Placed or packed" tone="gold"/><Metric icon={CircleX} label="Delivery issues" value={issues} note="Cancelled or return requested" tone="red"/></div>
    <section className="admin-panel admin-shipping-panel"><div className="admin-shipping-toolbar"><label className="admin-shipping-search"><Search size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order, customer, email or phone"/></label><label className="admin-filter-field"><span>From date</span><input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)}/></label><label className="admin-filter-field"><span>To date</span><input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)}/></label><label className="admin-filter-field"><span>Delivery status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option>{['Order placed', 'Packed', 'Shipped', 'Delivered', 'Return requested', 'Cancelled'].map((status) => <option key={status}>{status}</option>)}</select></label><button className="admin-secondary" onClick={() => { setQuery(''); setStatusFilter('All statuses'); setFromDate(''); setToDate('') }}><Filter size={15}/> Reset</button><button className="admin-secondary admin-shipping-export" onClick={exportVisible}><ArrowDownToLine size={15}/> Export orders</button></div>
      <div className="admin-shipping-table-wrap"><table className="admin-shipping-table"><thead><tr><th>Order</th><th>Customer &amp; delivery address</th><th>Items / delivery</th><th>Delivery progress</th><th>Status</th><th>Actions</th></tr></thead><tbody>{visible.map((order) => { const customer = getOrderCustomer(order, customers); const status = statusOf(order); const amount = progress(status); const tracking = order.trackingNumber || order.trackingId; const carrier = order.carrier || order.shippingCarrier; return <tr key={`${order._storageKey}-${order.id}`}><td><button className="admin-shipping-order-link" onClick={() => onView(order)}>{order.id}</button><small>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {money(order.total)}</small><span className="admin-shipping-payment">{order.paymentMethod || 'Payment not recorded'} · {order.paymentStatus || 'Status not recorded'}</span></td><td><div className="admin-shipping-customer"><span className="admin-customer-avatar">{initials(customer.name)}</span><div><strong>{customer.name}</strong><CustomerContactLines customer={customer}/></div></div></td><td><strong>{order.items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) || 0} furniture pieces</strong><small>{order.items?.map((item) => `${item.name} × ${item.quantity}`).join(', ') || 'Item details not recorded'}</small><small>Delivery: {(order.deliveryPreference || 'Standard').replace(/^./, (letter) => letter.toUpperCase())}</small></td><td><div className="admin-shipping-progress"><div><i style={{ width: `${amount}%` }}/></div><span>{amount}% · {status === 'Delivered' ? 'Delivered' : status === 'Shipped' ? (order.estimatedDelivery ? `ETA ${new Date(order.estimatedDelivery).toLocaleDateString('en-IN')}` : 'ETA not recorded') : status === 'Cancelled' || status === 'Return requested' ? 'No active delivery' : 'Awaiting dispatch'}</span><small>{carrier || tracking ? `${carrier || 'Carrier not recorded'}${tracking ? ` · ${tracking}` : ''}` : 'Carrier tracking not configured'}</small></div></td><td><label className={`admin-shipping-status ${orderStatusClass(status)}`}><select aria-label={`Update delivery status for ${order.id}`} value={status} onChange={(event) => onUpdate(order, event.target.value)}>{['Order placed', 'Packed', 'Shipped', 'Delivered', 'Return requested', 'Cancelled'].map((option) => <option key={option}>{option}</option>)}</select></label></td><td><button className="admin-icon-action admin-view-order" title="View full order" aria-label={`View order ${order.id}`} onClick={() => onView(order)}><Eye size={16}/></button></td></tr> })}</tbody></table>{!visible.length && <EmptyHint show text={orders.length ? 'No deliveries match these filters.' : 'Orders will appear here when customers place them.'}/>}</div><footer className="admin-shipping-footer"><span>Showing {visible.length} of {orders.length} orders</span><span>Delivery status is saved with each order.</span></footer>
    </section><p className="admin-shipping-note"><Truck size={15}/> Status updates are saved to local order history. Carrier integration and live tracking are not configured.</p>
  </div>
}
function ReturnsManager({ orders, customers, onView }) {
  const [tab, setTab] = useState('requests')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All statuses')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [workflow, setWorkflow] = useState(() => readJson('sajawat-return-workflow', {}))
  const [settings, setSettings] = useState(() => ({ minPhotos: 1, maxPhotos: 5, photoSizeMb: 5, videoSizeMb: 20, ...readJson('sajawat-return-settings', {}) }))
  const [verification, setVerification] = useState({ orderId: '', date: '', reason: '' })
  const [verificationMessage, setVerificationMessage] = useState('')
  const [activeCase, setActiveCase] = useState(null)
  const [saved, setSaved] = useState(false)
  const statuses = ['Requested', 'Under Review', 'Approved', 'Pickup Scheduled', 'Pickup in Progress', 'Product Collected', 'Return Completed', 'Rejected', 'Pickup Failed']
  const normalizeStatus = normalizeReturnStatus
  const caseKey = (order) => `${order._storageKey}::${order.id}`
  const hasReturnRecord = (order) => order.status === 'Return requested' || Boolean(workflow[caseKey(order)])
  const returns = orders.filter(hasReturnRecord)
  const currentStatus = (order) => normalizeStatus(workflow[caseKey(order)]?.status || order.returnRequestStatus || 'Requested')
  const filtered = returns.filter((order) => {
    const customer = getOrderCustomer(order, customers)
    const returnInfo = order.returnRequest || {}
    const text = `${order.id} ${customer.name} ${customer.email} ${customer.phone} ${returnInfo.reason || ''} ${order.items?.map((item) => item.name).join(' ') || ''}`.toLowerCase()
    return text.includes(query.trim().toLowerCase()) && (filter === 'All statuses' || currentStatus(order) === filter)
  }).sort((a, b) => Number(workflow[caseKey(b)]?.updatedAt || b.returnRequestedAt || b.createdAt || 0) - Number(workflow[caseKey(a)]?.updatedAt || a.returnRequestedAt || a.createdAt || 0))
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize)
  useEffect(() => { setPage(1) }, [query, filter, pageSize])
  useEffect(() => { setPage((current) => Math.min(current, pageCount)) }, [pageCount])
  const persistWorkflow = (next) => { setWorkflow(next); localStorage.setItem('sajawat-return-workflow', JSON.stringify(next)) }
  const updateCase = (order, changes) => {
    const key = caseKey(order)
    const existing = workflow[key] || { status: order.returnRequestStatus || 'Requested', requestedAt: order.returnRequestedAt || null }
    const next = { ...workflow, [key]: { ...existing, ...changes, updatedAt: Date.now() } }
    persistWorkflow(next)
    setActiveCase((current) => current?.id === order.id ? { ...order, ...next[key] } : current)
  }
  const refresh = () => { setWorkflow(readJson('sajawat-return-workflow', {})); setQuery(''); setFilter('All statuses'); setPage(1) }
  const saveSettings = () => {
    if (!Number.isInteger(settings.minPhotos) || !Number.isInteger(settings.maxPhotos) || settings.minPhotos < 0 || settings.maxPhotos < settings.minPhotos || settings.maxPhotos > 10 || settings.photoSizeMb < 1 || settings.videoSizeMb < 1) return
    localStorage.setItem('sajawat-return-settings', JSON.stringify(settings)); setSaved(true); window.setTimeout(() => setSaved(false), 2400)
  }
  const verifyDelivery = (event) => {
    event.preventDefault()
    const matches = orders.filter((order) => order.id === verification.orderId.trim())
    const date = new Date(verification.date).getTime()
    if (matches.length !== 1 || !Number.isFinite(date) || date > Date.now() || date < Number(matches[0]?.createdAt || 0) || !verification.reason.trim()) {
      setVerificationMessage('Enter a unique existing order ID, a valid past delivery date and a reason.'); return
    }
    const order = matches[0]
    const updated = { ...order, deliveredAt: date, deliveryVerification: { reason: verification.reason.trim(), recordedAt: Date.now() } }
    saveOrders(orders.map((item) => item.id === order.id && item._storageKey === order._storageKey ? updated : item))
    setVerification({ orderId: '', date: '', reason: '' })
    setVerificationMessage('Verified delivery date saved to the order.')
  }
  const exportRows = () => {
    const rows = [['Order ID', 'Customer', 'Email', 'Phone', 'Product items', 'Request reason', 'Return status', 'Order date', 'Request date', 'Pickup date', 'Staff notes'], ...filtered.map((order) => { const record = workflow[caseKey(order)] || {}; const customer = getOrderCustomer(order, customers); return [order.id, customer.name, customer.email, customer.phone, order.items?.map((item) => `${item.name} x ${item.quantity}`).join('; '), record.reason || order.returnRequest?.reason || 'Not provided', record.status || order.returnRequestStatus || 'Requested', new Date(order.createdAt).toLocaleString('en-IN'), record.requestedAt ? new Date(record.requestedAt).toLocaleString('en-IN') : 'Not recorded', record.pickupDate || 'Not scheduled', record.notes || ''] })]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'sajawat-return-requests.csv'; link.click(); URL.revokeObjectURL(link.href)
  }
  return <div className="admin-returns-page">
    <div className="admin-returns-tabs"><div><button className={tab === 'requests' ? 'active' : ''} onClick={() => setTab('requests')}><RotateCcw size={16}/> Return requests <b>{returns.length}</b></button><button className={tab === 'policy' ? 'active' : ''} onClick={() => setTab('policy')}><SlidersHorizontal size={16}/> Policy &amp; upload settings</button></div><button className="admin-secondary" onClick={refresh}><RefreshCw size={15}/> Refresh requests</button></div>
    {tab === 'requests' ? <section className="admin-panel admin-returns-panel"><div className="admin-returns-toolbar"><label className="admin-returns-search"><Search size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search return, order or customer"/></label><label className="admin-filter-field"><span>Request status</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label><button className="admin-secondary" onClick={exportRows}><ArrowDownToLine size={15}/> Export requests</button></div>
      <div className="admin-returns-table-wrap"><table className="admin-returns-table"><thead><tr><th>Request / order</th><th>Customer / product</th><th>Status</th><th>Requested</th><th>Action</th></tr></thead><tbody>{pageRows.map((order) => { const record = workflow[caseKey(order)] || {}; const customer = getOrderCustomer(order, customers); const info = order.returnRequest || {}; const status = currentStatus(order); const firstItem = order.items?.[0]; const requestedDate = record.requestedAt || order.returnRequestedAt; return <tr key={caseKey(order)}><td><button className="admin-return-order-id" onClick={() => onView(order)}>{order.id}</button><small>Order placed {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</small><strong className="admin-return-reason">{record.reason || info.reason || 'Reason not provided'}</strong></td><td><div className="admin-return-customer"><span className="admin-customer-avatar">{initials(customer.name)}</span><div><strong>{customer.name}</strong><CustomerContactLines customer={customer}/><span>{firstItem?.name || 'Product not recorded'}{order.items?.length > 1 ? ` + ${order.items.length - 1} more item(s)` : ''}</span></div>{firstItem?.image && <img src={firstItem.image} alt=""/>}</div></td><td><select className={`admin-return-status ${status === 'Approved' || status === 'Return Completed' || status === 'Product Collected' ? 'approved' : status === 'Rejected' || status === 'Pickup Failed' ? 'declined' : status === 'Requested' ? 'requested' : 'active'}`} aria-label={`Update return status for ${order.id}`} value={status} onChange={(event) => updateCase(order, { status: event.target.value })}>{statuses.map((option) => <option key={option}>{option}</option>)}</select></td><td>{requestedDate ? new Date(requestedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date not recorded'}{record.pickupDate && <small className="admin-return-pickup-date">Pickup: {new Date(`${record.pickupDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</small>}</td><td><button className="admin-secondary admin-return-review-button" onClick={() => setActiveCase({ ...order, ...record })}><Eye size={15}/> Review request</button></td></tr> })}</tbody></table>{!filtered.length && <div className="admin-return-empty"><RotateCcw size={24}/><strong>{returns.length ? 'No return requests match these filters.' : 'No return requests yet.'}</strong><span>{returns.length ? 'Try clearing the search or choosing another status.' : 'Orders marked “Return requested” will appear here for review.'}</span></div>}</div><footer className="admin-returns-footer"><span>Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)} of {filtered.length} requests</span><div><label>Rows<select value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option></select></label><button className="admin-secondary" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button><span>Page {page} of {pageCount}</span><button className="admin-secondary" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>Next</button></div></footer>
    </section> : <ReturnPolicySettings settings={settings} setSettings={setSettings} saved={saved} onSave={saveSettings} verification={verification} setVerification={setVerification} verificationMessage={verificationMessage} onVerify={verifyDelivery}/>}
    {activeCase && <ReturnRequestDialog order={activeCase} customer={getOrderCustomer(activeCase, customers)} record={workflow[caseKey(activeCase)] || {}} statuses={statuses} onClose={() => setActiveCase(null)} onSave={(changes) => { updateCase(activeCase, changes); setActiveCase(null) }} onViewOrder={() => { setActiveCase(null); onView(activeCase) }}/>}
  </div>
}

function normalizeReturnStatus(status) {
  return ({ 'Reviewing evidence': 'Under Review', 'Pickup scheduled': 'Pickup Scheduled', 'Picked up': 'Product Collected', 'Resolution complete': 'Return Completed', Declined: 'Rejected' })[status] || status
}

function ReturnPolicySettings({ settings, setSettings, saved, onSave, verification, setVerification, verificationMessage, onVerify }) {
  const field = (key, label, min, max) => <label className="admin-field">{label}<input type="number" min={min} max={max} step="1" required value={settings[key]} onChange={(event) => setSettings({ ...settings, [key]: Number(event.target.value) })}/></label>
  return <section className="admin-panel admin-return-policy-panel">
    <div><h2>Evidence requirements</h2><p>For furniture returns, ask for clear photos of the item and packaging where relevant. A video can help show damage or a fault.</p></div>
    <form className="admin-return-settings-form" onSubmit={(event) => { event.preventDefault(); onSave() }}>
      <div className="admin-form-row">{field('minPhotos', 'Minimum photos', 0, 10)}{field('maxPhotos', 'Maximum photos', 0, 10)}</div>
      {settings.maxPhotos < settings.minPhotos && <p role="alert">Maximum photos must be at least the minimum.</p>}
      <div className="admin-form-row">{field('photoSizeMb', 'Photo size limit (MB)', 1, 25)}{field('videoSizeMb', 'Video size limit (MB)', 1, 100)}</div>
      <p>Suggested formats are JPG, PNG and WebP for photos, and MP4 or WebM for video. Video is optional.</p>
      <p>These settings are saved in this browser for staff guidance. Customer uploads are not connected yet.</p>
      <button className="admin-primary" type="submit"><Check size={15}/> {saved ? 'Settings saved' : 'Save requirements'}</button>
    </form>
    <form className="admin-return-verification" onSubmit={onVerify}>
      <h3>Verify a delivery date</h3><p>Use a delivery record to correct a missing or incorrect date. The source is saved with the order.</p>
      <label className="admin-field">Order ID<input required value={verification.orderId} onChange={(event) => setVerification({ ...verification, orderId: event.target.value })}/></label>
      <label className="admin-field">Verified delivery date and time<input type="datetime-local" required value={verification.date} onChange={(event) => setVerification({ ...verification, date: event.target.value })}/></label>
      <label className="admin-field">Verification source / reason<textarea required rows="3" value={verification.reason} onChange={(event) => setVerification({ ...verification, reason: event.target.value })}/></label>
      <button type="submit" className="admin-secondary">Record verified date</button>
      {verificationMessage && <p role="status">{verificationMessage}</p>}
    </form>
  </section>
}

function ReturnRequestDialog({ order, customer, record, statuses, onClose, onSave, onViewOrder }) {
  const [request, setRequest] = useState(order.returnRequest || null)
  const [requestLoading, setRequestLoading] = useState(true)
  const [requestError, setRequestError] = useState('')
  const [form, setForm] = useState({ status: normalizeReturnStatus(record.status || order.returnRequestStatus || 'Requested'), reason: record.reason || order.returnRequest?.reason || '', pickupDate: record.pickupDate || '', notes: record.notes || '' })
  useEffect(() => {
    let active = true
    setRequestLoading(true); setRequestError('')
    api(`/admin/returns/${encodeURIComponent(order.id)}`).then(({ request: saved }) => {
      if (!active) return
      setRequest(saved)
      setForm((current) => ({ ...current, reason: saved.reason || current.reason, status: normalizeReturnStatus(saved.status || current.status), pickupDate: saved.pickupDate ? String(saved.pickupDate).slice(0, 10) : current.pickupDate, notes: saved.notes || current.notes }))
    }).catch((error) => { if (active) setRequestError(error.message || 'Could not load return details.') }).finally(() => { if (active) setRequestLoading(false) })
    return () => { active = false }
  }, [order.id])
  const evidence = request?.evidence || []
  const returnDate = request?.requestedAt || record.requestedAt || order.returnRequestedAt
  return <div className="admin-modal-scrim" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="admin-modal admin-return-dialog" role="dialog" aria-modal="true" aria-labelledby="return-dialog-title"><header><div><span className="admin-eyebrow">RETURN REQUEST · {order.id}</span><h2 id="return-dialog-title">Review collection</h2></div><button className="admin-icon-action" aria-label="Close return request" onClick={onClose}><X size={17}/></button></header><div className="admin-return-dialog-customer"><span className="admin-customer-avatar">{initials(customer.name)}</span><div><strong>{customer.name}</strong><CustomerContactLines customer={customer}/></div><button className="admin-secondary" onClick={onViewOrder}>View order</button></div><div className="admin-return-dialog-product">{order.items?.map((item, index) => <article key={`${item.id || item.name}-${index}`}>{item.image && <img src={item.image} alt=""/>}<div><strong>{item.name}</strong><small>Quantity {item.quantity} · {money(item.price)}</small></div></article>)}</div><div className="admin-return-dialog-meta"><span>Order date<strong>{new Date(order.createdAt).toLocaleDateString('en-IN')}</strong></span><span>Order total<strong>{money(order.total)}</strong></span><span>Request date<strong>{returnDate ? new Date(returnDate).toLocaleDateString('en-IN') : 'Not recorded'}</strong></span></div>
    <section className="admin-return-submission" aria-label="Customer return details"><h3>Customer return details</h3>{requestLoading && <p className="admin-return-loading">Loading submitted details…</p>}{requestError && <p className="admin-return-load-error" role="alert">{requestError}</p>}<div className="admin-return-submission-grid"><article><span>Return reason</span><strong>{request?.reason || form.reason || 'Not provided'}</strong></article><article><span>Affected product area</span><strong>{request?.affectedRegion || 'Not provided'}</strong></article><article className="wide"><span>Problem description</span><p>{request?.problemDescription || 'No problem description was saved with this request.'}</p></article></div><div className="admin-return-evidence"><div><strong>Photos and videos</strong><span>{evidence.length} file{evidence.length === 1 ? '' : 's'}</span></div>{evidence.length ? <div className="admin-return-evidence-grid">{evidence.map((file) => <a key={file.id} href={file.url} target="_blank" rel="noreferrer" aria-label={`Open evidence ${file.fileName}`}>{file.mimeType?.startsWith('video/') ? <video src={file.url} controls preload="metadata"/> : <img src={file.url} alt={file.altText || file.fileName || 'Customer return evidence'}/>}<small>{file.fileName || 'Uploaded evidence'}</small></a>)}</div> : !requestLoading && <p>No photo or video is attached.</p>}</div></section>
    <label className="admin-field">Return reason<textarea rows="2" value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} placeholder="Return reason"/></label><div className="admin-form-row"><label className="admin-field">Request status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label><label className="admin-field">Pickup date<input type="date" value={form.pickupDate} onChange={(event) => setForm({ ...form, pickupDate: event.target.value })}/></label></div><label className="admin-field">Internal handling notes<textarea rows="3" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Inspection, pickup coordination or agreed resolution"/></label><footer className="admin-modal-actions"><button className="admin-secondary" onClick={onClose}>Cancel</button><button className="admin-primary" onClick={() => onSave(form)}><Check size={15}/> Save return update</button></footer></section></div>
}
function SettingsManager({ notify }) { const [settings, setSettings] = useState(() => readJson('sajawat-store-settings', { storeName: 'Sajawat Niketan', supportEmail: '', supportPhone: '', currency: 'INR' })); return <section className="admin-panel"><PanelIntro title="Store settings" text="Basic store information for this browser demo."/><div className="admin-content-form"><label className="admin-field">Store name<input value={settings.storeName} onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}/></label><div className="admin-form-row"><label className="admin-field">Support email<input type="email" value={settings.supportEmail} onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}/></label><label className="admin-field">Support phone<input value={settings.supportPhone} onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}/></label></div><label className="admin-field">Currency<select value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })}><option value="INR">Indian Rupee (INR)</option></select></label><button className="admin-primary" onClick={() => { localStorage.setItem('sajawat-store-settings', JSON.stringify(settings)); notify('Settings saved.') }}><Check size={16}/> Save settings</button></div></section> }

export function AdminPage() {
  const [authenticated, setAuthenticated] = useState(() => sessionStorage.getItem(ADMIN_SESSION_KEY) === 'active')
  const logout = () => { sessionStorage.removeItem(ADMIN_SESSION_KEY); setAuthenticated(false) }
  if (!authenticated) return <Navigate to="/login" replace />
  return <AdminWorkspace onLogout={logout}/>
}

