import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (item) => {
        const existing = get().items.find(
          i => i.id === item.id && i.size === item.size && i.color === item.color
        )
        if (existing) {
          set(state => ({
            items: state.items.map(i =>
              i.id === item.id && i.size === item.size && i.color === item.color
                ? { ...i, quantity: i.quantity + (item.quantity || 1) }
                : i
            ),
          }))
        } else {
          set(state => ({
            items: [...state.items, { ...item, quantity: item.quantity || 1, cartId: Date.now() }],
          }))
        }
        set({ isOpen: true })
      },

      removeItem: (cartId) => {
        set(state => ({ items: state.items.filter(i => i.cartId !== cartId) }))
      },

      updateQty: (cartId, qty) => {
        if (qty < 1) {
          get().removeItem(cartId)
          return
        }
        set(state => ({
          items: state.items.map(i => i.cartId === cartId ? { ...i, quantity: qty } : i),
        }))
      },

      clearCart: () => set({ items: [] }),

      toggleDrawer: () => set(state => ({ isOpen: !state.isOpen })),

      openDrawer: () => set({ isOpen: true }),

      closeDrawer: () => set({ isOpen: false }),

      get totalItems() {
        return get().items.reduce((sum, i) => sum + i.quantity, 0)
      },

      get totalPrice() {
        return get().items.reduce((sum, i) => sum + i.price * i.quantity, 0)
      },
    }),
    {
      name: 'menz-cart',
      partialize: state => ({ items: state.items }),
    }
  )
)

export default useCartStore
