import { useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ShoppingBag, Minus, Plus, Trash2 } from 'lucide-react'
import useCartStore from '../store/cartStore'

const formatPrice = (price) => `$${price.toFixed(2)}`

const FREE_SHIPPING_THRESHOLD = 75

export default function CartDrawer() {
  const isOpen = useCartStore(state => state.isOpen)
  const closeDrawer = useCartStore(state => state.closeDrawer)
  const items = useCartStore(state => state.items)
  const removeItem = useCartStore(state => state.removeItem)
  const updateQty = useCartStore(state => state.updateQty)

  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0)

  // Trap focus inside drawer when open
  const drawerRef = useRef(null)
  const closeButtonRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      // Focus the close button when drawer opens
      setTimeout(() => closeButtonRef.current?.focus(), 50)

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') closeDrawer()
      }
      document.addEventListener('keydown', handleKeyDown)
      return () => document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, closeDrawer])

  // Prevent body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* ── Dark backdrop ── */}
          <motion.div
            key="cart-backdrop"
            className="fixed inset-0 z-[85] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            aria-hidden="true"
          />

          {/* ── Drawer panel ── */}
          <motion.aside
            key="cart-drawer"
            ref={drawerRef}
            role="dialog"
            aria-label="Shopping cart"
            aria-modal="true"
            className="fixed top-0 right-0 bottom-0 z-[86] w-full md:w-[420px] flex flex-col bg-surface border-l border-border-brand shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            {/* ── Header ── */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border-brand shrink-0">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-xl tracking-[0.15em] text-text-brand leading-none">
                  YOUR CART
                </h2>
                {totalItems > 0 && (
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-gold text-bg-brand text-[11px] font-body font-semibold leading-none">
                    {totalItems}
                  </span>
                )}
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeDrawer}
                className="p-1.5 text-muted hover:text-text-brand transition-colors duration-200 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                aria-label="Close cart"
              >
                <X size={20} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            {/* ── Body ── */}
            {items.length === 0 ? (
              /* Empty state */
              <div className="flex flex-col items-center justify-center flex-1 gap-5 px-6 text-center">
                <div className="w-16 h-16 rounded-full bg-card flex items-center justify-center">
                  <ShoppingBag size={28} strokeWidth={1} className="text-muted" aria-hidden="true" />
                </div>
                <div className="space-y-2">
                  <p className="font-display text-2xl tracking-widest text-text-brand">
                    YOUR CART IS EMPTY
                  </p>
                  <p className="font-body text-sm text-muted">
                    Looks like you haven't added anything yet.
                  </p>
                </div>
                <Link
                  to="/collection"
                  onClick={closeDrawer}
                  className="inline-block mt-2 px-8 py-3 bg-gold text-bg-brand font-body font-semibold text-sm tracking-widest uppercase transition-opacity duration-200 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  aria-label="Go to collection to start shopping"
                >
                  Start Shopping
                </Link>
              </div>
            ) : (
              /* Item list */
              <ul
                className="flex-1 overflow-y-auto divide-y divide-border-brand px-4 py-2"
                role="list"
                aria-label="Cart items"
              >
                {items.map((item) => (
                  <motion.li
                    key={item.cartId}
                    layout
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
                    className="flex gap-3 py-4"
                  >
                    {/* Thumbnail */}
                    <div className="w-12 h-12 shrink-0 rounded bg-card overflow-hidden border border-border-brand">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingBag size={16} className="text-muted" aria-hidden="true" />
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-body font-medium text-sm text-text-brand leading-snug truncate">
                          {item.name}
                        </p>
                        <p className="font-body font-semibold text-sm text-gold shrink-0">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>

                      {/* Size + colour */}
                      <div className="flex items-center gap-2 mt-1">
                        {item.size && (
                          <span className="font-body text-xs text-muted uppercase tracking-wide">
                            {item.size}
                          </span>
                        )}
                        {item.color && (
                          <span className="flex items-center gap-1">
                            <span
                              className="inline-block w-3 h-3 rounded-full border border-border-brand shrink-0"
                              style={{ backgroundColor: item.color }}
                              aria-label={`Colour: ${item.color}`}
                              role="img"
                            />
                          </span>
                        )}
                      </div>

                      {/* Qty stepper + remove */}
                      <div className="flex items-center justify-between mt-2">
                        <div
                          className="flex items-center border border-border-brand rounded"
                          role="group"
                          aria-label={`Quantity for ${item.name}`}
                        >
                          <button
                            type="button"
                            onClick={() => updateQty(item.cartId, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center text-muted hover:text-text-brand transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus size={12} strokeWidth={2} aria-hidden="true" />
                          </button>
                          <span
                            className="w-7 h-7 flex items-center justify-center font-body text-sm text-text-brand border-x border-border-brand select-none"
                            aria-live="polite"
                            aria-label={`Current quantity: ${item.quantity}`}
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.cartId, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center text-muted hover:text-text-brand transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus size={12} strokeWidth={2} aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.cartId)}
                          className="p-1 text-muted hover:text-red-brand transition-colors duration-150 rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-brand"
                          aria-label={`Remove ${item.name} from cart`}
                        >
                          <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </ul>
            )}

            {/* ── Footer (only shown when cart has items) ── */}
            {items.length > 0 && (
              <div className="shrink-0 px-6 py-5 border-t border-border-brand bg-surface space-y-4">
                {/* Free shipping nudge */}
                <AnimatePresence mode="wait">
                  {totalPrice < FREE_SHIPPING_THRESHOLD ? (
                    <motion.p
                      key="nudge"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="font-body text-xs text-muted text-center"
                      role="status"
                      aria-live="polite"
                    >
                      Add{' '}
                      <span className="text-gold font-medium">
                        {formatPrice(FREE_SHIPPING_THRESHOLD - totalPrice)}
                      </span>{' '}
                      more for{' '}
                      <span className="text-text-brand font-medium">FREE SHIPPING</span>
                    </motion.p>
                  ) : (
                    <motion.p
                      key="free"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="font-body text-xs text-gold text-center font-medium tracking-wide"
                      role="status"
                      aria-live="polite"
                    >
                      ✓ FREE SHIPPING on orders over ${FREE_SHIPPING_THRESHOLD}
                    </motion.p>
                  )}
                </AnimatePresence>

                {/* Subtotal */}
                <div className="flex items-center justify-between">
                  <span className="font-body text-sm text-muted uppercase tracking-widest">
                    Subtotal
                  </span>
                  <span className="font-display text-xl text-text-brand tracking-wide">
                    {formatPrice(totalPrice)}
                  </span>
                </div>

                <p className="font-body text-xs text-muted text-center -mt-1">
                  Taxes and shipping calculated at checkout
                </p>

                {/* Checkout CTA */}
                <Link
                  to="/checkout"
                  onClick={closeDrawer}
                  className="block w-full py-4 bg-gold text-bg-brand font-body font-semibold text-sm tracking-[0.2em] uppercase text-center transition-opacity duration-200 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  aria-label={`Proceed to checkout — total ${formatPrice(totalPrice)}`}
                >
                  Checkout
                </Link>

                {/* Continue shopping */}
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="block w-full text-center font-body text-xs text-muted hover:text-text-brand transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-sm py-1"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
