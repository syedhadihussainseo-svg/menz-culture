import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import useCartStore from '../store/cartStore'

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

export default function QuickViewModal({ product, onClose }) {
  const [selectedSize, setSelectedSize] = useState('M')
  const [selectedColor, setSelectedColor] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const addItem = useCartStore((s) => s.addItem)

  // Sync defaults when product changes
  useEffect(() => {
    if (product) {
      setSelectedSize('M')
      setSelectedColor(product.colors?.[0] ?? null)
      setQuantity(1)
    }
  }, [product?.id])

  // Escape key handler
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') onClose()
    },
    [onClose]
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  // Lock body scroll while modal is open
  useEffect(() => {
    if (product) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [product])

  const handleAddToCart = () => {
    if (!product) return
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      images: product.images,
      size: selectedSize,
      color: selectedColor,
      quantity,
    })
    onClose()
  }

  return (
    <AnimatePresence>
      {product && (
        <>
          {/* Backdrop */}
          <motion.div
            key="qv-backdrop"
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Modal panel */}
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${product.name}`}
          >
            <motion.div
              key="qv-panel"
              className="relative w-full max-w-3xl bg-card border border-border-brand rounded-sm overflow-hidden pointer-events-auto shadow-2xl"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center bg-surface border border-border-brand text-muted hover:text-text-brand hover:border-gold transition-colors rounded-sm"
                aria-label="Close quick view"
              >
                <X size={18} />
              </button>

              <div className="flex flex-col sm:flex-row">
                {/* ── Left column: Product image ── */}
                <div className="relative w-full sm:w-[45%] flex-shrink-0 bg-surface aspect-square overflow-hidden">
                  <img
                    src={product.images?.[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    loading="eager"
                  />
                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    {product.isNew && (
                      <span className="bg-gold text-[#080808] font-display text-xs px-2 py-0.5 tracking-widest">
                        NEW
                      </span>
                    )}
                    {product.isBestSeller && (
                      <span className="bg-red-brand text-white font-display text-xs px-2 py-0.5 tracking-widest">
                        BEST SELLER
                      </span>
                    )}
                  </div>
                </div>

                {/* ── Right column: Product info ── */}
                <div className="flex flex-col w-full sm:w-[55%] p-6 sm:p-8 overflow-y-auto max-h-[90vh] sm:max-h-none">
                  {/* Name */}
                  <h2
                    className="font-display text-text-brand leading-none mb-2"
                    style={{ fontSize: '2.5rem' }}
                  >
                    {product.name}
                  </h2>

                  {/* Price */}
                  <div className="flex items-baseline gap-3 mb-4">
                    <span className="font-body font-600 text-gold text-xl">
                      ${product.price?.toFixed(2)}
                    </span>
                    {product.originalPrice && (
                      <span className="font-body text-muted text-sm line-through">
                        ${product.originalPrice?.toFixed(2)}
                      </span>
                    )}
                  </div>

                  {/* Short description — 2-line clamp */}
                  {product.description && (
                    <p
                      className="font-body text-muted text-sm leading-relaxed mb-5 overflow-hidden"
                      style={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {product.description}
                    </p>
                  )}

                  {/* Color swatches */}
                  {product.colors?.length > 0 && (
                    <div className="mb-5">
                      <p className="font-body text-xs text-muted uppercase tracking-widest mb-2">
                        Color
                        {selectedColor && (
                          <span className="ml-2 text-text-brand normal-case tracking-normal capitalize">
                            — {selectedColor}
                          </span>
                        )}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {product.colors.map((color, i) => (
                          <button
                            key={i}
                            onClick={() => setSelectedColor(color)}
                            className="w-7 h-7 rounded-full border-2 transition-all duration-200 focus:outline-none"
                            style={{
                              backgroundColor: color,
                              borderColor:
                                selectedColor === color ? '#C9A84C' : '#222222',
                              boxShadow:
                                selectedColor === color
                                  ? '0 0 0 2px #080808, 0 0 0 4px #C9A84C'
                                  : 'none',
                            }}
                            title={color}
                            aria-label={`Select color ${color}`}
                            aria-pressed={selectedColor === color}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Size pills */}
                  <div className="mb-5">
                    <p className="font-body text-xs text-muted uppercase tracking-widest mb-2">
                      Size
                      <span className="ml-2 text-text-brand normal-case tracking-normal">
                        — {selectedSize}
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {SIZES.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`
                            min-w-[2.75rem] h-9 px-2 font-display text-sm tracking-wider border transition-all duration-200 rounded-sm
                            ${
                              selectedSize === size
                                ? 'bg-gold text-[#080808] border-gold'
                                : 'bg-transparent text-muted border-border-brand hover:border-gold hover:text-text-brand'
                            }
                          `}
                          aria-label={`Size ${size}`}
                          aria-pressed={selectedSize === size}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quantity stepper */}
                  <div className="mb-6">
                    <p className="font-body text-xs text-muted uppercase tracking-widest mb-2">
                      Quantity
                    </p>
                    <div className="inline-flex items-center border border-border-brand rounded-sm overflow-hidden">
                      <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1}
                        className="w-10 h-10 flex items-center justify-center text-muted hover:text-gold hover:bg-surface disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-12 text-center font-body font-600 text-text-brand text-sm select-none">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                        disabled={quantity >= 99}
                        className="w-10 h-10 flex items-center justify-center text-muted hover:text-gold hover:bg-surface disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  {/* CTA buttons */}
                  <div className="flex flex-col gap-3 mt-auto">
                    <motion.button
                      onClick={handleAddToCart}
                      disabled={!selectedSize}
                      className="w-full flex items-center justify-center gap-2 bg-red-brand text-white font-display tracking-widest text-sm py-4 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
                      whileTap={{ scale: 0.98 }}
                    >
                      <ShoppingBag size={16} />
                      ADD TO CART
                    </motion.button>

                    <Link
                      to={`/product/${product.id}`}
                      onClick={onClose}
                      className="w-full flex items-center justify-center gap-2 border border-border-brand text-muted hover:border-gold hover:text-gold font-display tracking-widest text-sm py-3.5 transition-all duration-200"
                    >
                      VIEW FULL DETAILS
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
