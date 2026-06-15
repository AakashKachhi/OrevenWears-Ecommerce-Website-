import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { demoCoupons } from '../lib/demoData'

/**
 * Cart Store — Zustand with localStorage persistence
 *
 * Each cart item shape:
 * { id, productId, name, price, image, size, quantity }
 *
 * `id` is derived as `${productId}-${size}` so the same product
 * in different sizes occupies separate line-items.
 */
const useCartStore = create(
  persist(
    (set, get) => ({
      // ── State ────────────────────────────────────────────
      items: [],
      couponCode: null,
      discount: 0, // dollar amount
      _discountType: null, // 'percentage' | 'fixed'
      _discountValue: 0,

      // ── Actions ──────────────────────────────────────────

      /**
       * Add a product to the cart.
       * If the same product + size already exists, the quantity is incremented.
       */
      addItem: (product, size, quantity = 1) => {
        set((state) => {
          const cartItemId = `${product.id}-${size}`
          const existingIndex = state.items.findIndex((i) => i.id === cartItemId)

          if (existingIndex > -1) {
            // Update quantity of existing item
            const updatedItems = [...state.items]
            updatedItems[existingIndex] = {
              ...updatedItems[existingIndex],
              quantity: updatedItems[existingIndex].quantity + quantity,
            }
            return { items: updatedItems }
          }

          // Add new line-item
          const effectivePrice = product.discountPrice ?? product.price
          const newItem = {
            id: cartItemId,
            productId: product.id,
            name: product.name,
            price: effectivePrice,
            image: product.images?.[0] || '/placeholder-product.jpg',
            size,
            quantity,
          }
          return { items: [...state.items, newItem] }
        })

        // Recalculate discount if a coupon is applied
        const { couponCode } = get()
        if (couponCode) get().applyCoupon(couponCode)
      },

      /**
       * Remove a single line-item by its cart id.
       */
      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }))
        // Recalculate discount
        const { couponCode } = get()
        if (couponCode) get().applyCoupon(couponCode)
      },

      /**
       * Set the quantity of a specific cart item.
       * If quantity <= 0 the item is removed.
       */
      updateQuantity: (id, quantity) => {
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter((item) => item.id !== id) }
          }
          return {
            items: state.items.map((item) =>
              item.id === id ? { ...item, quantity } : item
            ),
          }
        })
        // Recalculate discount
        const { couponCode } = get()
        if (couponCode) get().applyCoupon(couponCode)
      },

      /**
       * Remove every item from the cart and clear any applied coupon.
       */
      clearCart: () =>
        set({
          items: [],
          couponCode: null,
          discount: 0,
          _discountType: null,
          _discountValue: 0,
        }),

      /**
       * Validate and apply a coupon code.
       * Returns { success: boolean, message: string }
       */
      applyCoupon: (code) => {
        const upperCode = code.toUpperCase().trim()
        const coupon = demoCoupons.find((c) => c.code === upperCode)

        if (!coupon) {
          return { success: false, message: 'Invalid coupon code.' }
        }

        const subtotal = get().getSubtotal()

        if (subtotal < coupon.minOrder) {
          return {
            success: false,
            message: `Minimum order of $${coupon.minOrder.toFixed(2)} required for this coupon.`,
          }
        }

        let discountAmount = 0
        if (coupon.discountType === 'percentage') {
          discountAmount = (subtotal * coupon.discountValue) / 100
        } else {
          discountAmount = coupon.discountValue
        }

        // Cap discount at subtotal
        discountAmount = Math.min(discountAmount, subtotal)

        set({
          couponCode: upperCode,
          discount: Math.round(discountAmount * 100) / 100,
          _discountType: coupon.discountType,
          _discountValue: coupon.discountValue,
        })

        return { success: true, message: coupon.description }
      },

      /**
       * Remove the currently applied coupon.
       */
      removeCoupon: () =>
        set({
          couponCode: null,
          discount: 0,
          _discountType: null,
          _discountValue: 0,
        }),

      // ── Computed / Getters ───────────────────────────────

      /**
       * Sum of (price × quantity) for every item.
       */
      getSubtotal: () => {
        const { items } = get()
        return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      },

      /**
       * Subtotal minus discount.
       */
      getTotal: () => {
        const subtotal = get().getSubtotal()
        const { discount } = get()
        return Math.max(0, Math.round((subtotal - discount) * 100) / 100)
      },

      /**
       * Total number of individual items (sum of quantities).
       */
      getItemCount: () => {
        const { items } = get()
        return items.reduce((count, item) => count + item.quantity, 0)
      },
    }),
    {
      name: 'orven-cart', // localStorage key
      storage: createJSONStorage(() => localStorage),
      // Only persist items & coupon — computed values are derived
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
        discount: state.discount,
        _discountType: state._discountType,
        _discountValue: state._discountValue,
      }),
    }
  )
)

export default useCartStore
