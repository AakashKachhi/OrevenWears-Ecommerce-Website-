import { supabase, isSupabaseConfigured } from '../lib/supabase'

// ─────────────────────────────────────────────────────────────
// Order Service
//
// Uses Supabase when available; otherwise stores orders in
// localStorage so the storefront remains fully functional
// during development / demo mode.
// ─────────────────────────────────────────────────────────────

const LOCAL_ORDERS_KEY = 'orven-orders'

// ── Helpers ──────────────────────────────────────────────────

function getLocalOrders() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]')
  } catch {
    return []
  }
}

function saveLocalOrders(orders) {
  localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders))
}

/**
 * Generate a human-friendly tracking ID.
 * Format: ORV-XXXXXX (6-char alphanumeric)
 */
function generateTrackingId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // omit ambiguous 0/O, 1/I
  let id = 'ORV-'
  for (let i = 0; i < 6; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return id
}

// ── Order Statuses ───────────────────────────────────────────

export const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending', color: '#f59e0b' },
  { value: 'confirmed', label: 'Confirmed', color: '#3b82f6' },
  { value: 'processing', label: 'Processing', color: '#8b5cf6' },
  { value: 'shipped', label: 'Shipped', color: '#06b6d4' },
  { value: 'delivered', label: 'Delivered', color: '#22c55e' },
  { value: 'cancelled', label: 'Cancelled', color: '#ef4444' },
]

// ── Public API ───────────────────────────────────────────────

/**
 * Create a new order.
 *
 * @param {Object} orderData
 * @param {Array}  orderData.items       - Cart items
 * @param {Object} orderData.customer    - { fullName, email, phone, address, city, state, zip, country }
 * @param {string} orderData.shippingMethod - Shipping option id
 * @param {number} orderData.shippingCost
 * @param {number} orderData.subtotal
 * @param {number} orderData.discount
 * @param {string} [orderData.couponCode]
 * @param {number} orderData.total
 * @param {string} [orderData.notes]
 * @returns {Promise<{ success: boolean, order?: Object, error?: string }>}
 */
export async function createOrder(orderData) {
  const trackingId = generateTrackingId()

  const order = {
    id: trackingId,
    trackingId,
    status: 'pending',
    items: orderData.items,
    customer: orderData.customer,
    shippingMethod: orderData.shippingMethod,
    shippingCost: orderData.shippingCost,
    subtotal: orderData.subtotal,
    discount: orderData.discount || 0,
    couponCode: orderData.couponCode || null,
    total: orderData.total,
    notes: orderData.notes || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    statusHistory: [
      {
        status: 'pending',
        timestamp: new Date().toISOString(),
        note: 'Order placed successfully.',
      },
    ],
  }

  // ── Supabase path ────────────────────────────────────────
  if (isSupabaseConfigured && supabase) {
    try {
      // Get current user if logged in
      let userId = null
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          userId = session.user.id
        }
      } catch (e) {
        console.warn('Failed to get session:', e)
      }

      const { data, error } = await supabase
        .from('orders')
        .insert([
          {
            tracking_id: order.trackingId,
            status: order.status,
            items: order.items,
            customer: order.customer,
            shipping_method: order.shippingMethod,
            shipping_cost: order.shippingCost,
            subtotal: order.subtotal,
            discount: order.discount,
            coupon_code: order.couponCode,
            total: order.total,
            notes: order.notes,
            status_history: order.statusHistory,
            user_id: userId,
          },
        ])
        .select()
        .single()

      if (error) {
        console.error('Order creation error:', error)
        return { success: false, error: error.message }
      }

      return { success: true, order: { ...order, ...data } }
    } catch (err) {
      console.error('Order creation error:', err)
      return { success: false, error: 'Failed to create order.' }
    }
  }

  // ── localStorage path ────────────────────────────────────
  try {
    const orders = getLocalOrders()
    orders.unshift(order) // newest first
    saveLocalOrders(orders)
    return { success: true, order }
  } catch {
    return { success: false, error: 'Failed to save order locally.' }
  }
}

/**
 * Track an order by its tracking ID and the customer phone number.
 *
 * @param {string} trackingId - e.g. 'ORV-A3K9F2'
 * @param {string} phone      - Customer phone for verification
 * @returns {Promise<Object|null>}
 */
export async function getOrderByTrackingId(trackingId, phone) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('tracking_id', trackingId.toUpperCase())
        .single()

      if (!error && data) {
        // Verify phone
        const orderPhone = data.customer?.phone?.replace(/\D/g, '')
        const inputPhone = phone.replace(/\D/g, '')
        if (orderPhone && inputPhone && orderPhone.endsWith(inputPhone.slice(-10))) {
          return normaliseOrder(data)
        }
        return null // phone mismatch
      }
    } catch {
      // fall through
    }
  }

  // ── localStorage fallback ────────────────────────────────
  const orders = getLocalOrders()
  const order = orders.find(
    (o) => o.trackingId?.toUpperCase() === trackingId.toUpperCase()
  )

  if (!order) return null

  const orderPhone = order.customer?.phone?.replace(/\D/g, '') || ''
  const inputPhone = phone.replace(/\D/g, '')
  if (orderPhone && inputPhone && orderPhone.endsWith(inputPhone.slice(-10))) {
    return order
  }

  return null
}

/**
 * Get all orders (admin).
 * Sorted newest-first.
 */
export async function getOrders() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data) return data.map(normaliseOrder)
    } catch {
      // fall through
    }
  }

  return getLocalOrders()
}

/**
 * Update an order's status (admin).
 *
 * @param {string} orderId - Tracking ID or row id
 * @param {string} status  - New status value
 * @param {string} [note]  - Optional note for the status change
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export async function updateOrderStatus(orderId, status, note = '') {
  const historyEntry = {
    status,
    timestamp: new Date().toISOString(),
    note: note || `Order status updated to ${status}.`,
  }

  if (isSupabaseConfigured && supabase) {
    try {
      // Fetch existing status_history
      const { data: existing } = await supabase
        .from('orders')
        .select('status_history')
        .eq('tracking_id', orderId)
        .single()

      const history = [...(existing?.status_history || []), historyEntry]

      const { error } = await supabase
        .from('orders')
        .update({
          status,
          status_history: history,
          updated_at: new Date().toISOString(),
        })
        .eq('tracking_id', orderId)

      if (error) return { success: false, error: error.message }
      return { success: true }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }

  // ── localStorage fallback ────────────────────────────────
  try {
    const orders = getLocalOrders()
    const index = orders.findIndex(
      (o) => o.trackingId === orderId || o.id === orderId
    )
    if (index === -1) return { success: false, error: 'Order not found.' }

    orders[index].status = status
    orders[index].updatedAt = new Date().toISOString()
    orders[index].statusHistory = [
      ...(orders[index].statusHistory || []),
      historyEntry,
    ]

    saveLocalOrders(orders)
    return { success: true }
  } catch {
    return { success: false, error: 'Failed to update order.' }
  }
}

// ── Normalise Supabase row → app shape ───────────────────────
function normaliseOrder(row) {
  if (!row) return null
  return {
    id: row.id || row.tracking_id,
    trackingId: row.tracking_id || row.trackingId,
    status: row.status,
    items: row.items,
    customer: row.customer,
    shippingMethod: row.shipping_method || row.shippingMethod,
    shippingCost: row.shipping_cost ?? row.shippingCost,
    subtotal: row.subtotal,
    discount: row.discount,
    couponCode: row.coupon_code || row.couponCode,
    total: row.total,
    notes: row.notes,
    createdAt: row.created_at || row.createdAt,
    updatedAt: row.updated_at || row.updatedAt,
    statusHistory: row.status_history || row.statusHistory || [],
  }
}
