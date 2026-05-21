import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Heart, ChevronDown, ChevronUp, Truck, RotateCcw, Shield } from 'lucide-react'
import useCartStore from '../store/cartStore'
import PageTransition from '../components/PageTransition'
import ProductCard from '../components/ProductCard'
import QuickViewModal from '../components/QuickViewModal'
import { getProductById, products as allProducts } from '../data/products'
import { fetchProductReviews } from '../api/index'
import { formatPrice, generateInitials } from '../utils/helpers'

// ─── Star row ─────────────────────────────────────────────────────────────────

function StarRow({ rating, size = 16, className = '' }) {
  return (
    <span
      className={`inline-flex gap-0.5 ${className}`}
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map(n => (
        <Star
          key={n}
          size={size}
          className={n <= Math.round(rating) ? 'text-gold fill-gold' : 'text-muted'}
        />
      ))}
    </span>
  )
}

// ─── Accordion item ───────────────────────────────────────────────────────────

function AccordionItem({ icon: Icon, title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="border-b border-border-brand">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-4 text-left group"
        aria-expanded={open}
      >
        <span className="flex items-center gap-3 font-body text-sm font-semibold text-text-brand tracking-wide group-hover:text-gold transition-colors duration-200">
          {Icon && <Icon size={15} className="text-gold shrink-0" />}
          {title}
        </span>
        {open
          ? <ChevronUp size={15} className="text-muted shrink-0" />
          : <ChevronDown size={15} className="text-muted shrink-0" />
        }
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="pb-5 font-body text-sm text-muted leading-relaxed">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Size guide table (reused in accordion + modal) ───────────────────────────

function SizeGuideTable() {
  const rows = [
    { size: 'XS',  chest: '34–36"', waist: '28–30"', hip: '35–37"' },
    { size: 'S',   chest: '36–38"', waist: '30–32"', hip: '37–39"' },
    { size: 'M',   chest: '38–40"', waist: '32–34"', hip: '39–41"' },
    { size: 'L',   chest: '40–42"', waist: '34–36"', hip: '41–43"' },
    { size: 'XL',  chest: '42–44"', waist: '36–38"', hip: '43–45"' },
    { size: 'XXL', chest: '44–46"', waist: '38–40"', hip: '45–47"' },
  ]
  return (
    <table className="w-full text-xs border-collapse mt-1">
      <thead>
        <tr className="border-b border-border-brand">
          {['Size', 'Chest', 'Waist', 'Hip'].map(h => (
            <th key={h} className="text-left py-2 pr-4 font-display tracking-widest text-muted">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(r => (
          <tr key={r.size} className="border-b border-border-brand/40 hover:bg-surface/50">
            <td className="py-2 pr-4 text-gold font-display tracking-wider">{r.size}</td>
            <td className="py-2 pr-4 text-text-brand">{r.chest}</td>
            <td className="py-2 pr-4 text-text-brand">{r.waist}</td>
            <td className="py-2 pr-4 text-text-brand">{r.hip}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// ─── Qty stepper ─────────────────────────────────────────────────────────────

function QtyInput({ value, onChange }) {
  return (
    <div className="inline-flex items-center border border-border-brand rounded-sm overflow-hidden">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        className="w-10 h-10 flex items-center justify-center text-muted hover:text-gold hover:bg-surface transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-lg leading-none"
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span className="w-12 text-center font-body font-semibold text-text-brand text-sm select-none">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(99, value + 1))}
        disabled={value >= 99}
        className="w-10 h-10 flex items-center justify-center text-muted hover:text-gold hover:bg-surface transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-lg leading-none"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  )
}

// ─── Size Guide Modal ─────────────────────────────────────────────────────────

function SizeGuideModal({ onClose }) {
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return (
    <>
      <motion.div
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6 pointer-events-none">
        <motion.div
          className="bg-card border border-border-brand w-full max-w-md p-8 rounded-sm shadow-2xl pointer-events-auto"
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 16 }}
          transition={{ duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-display text-2xl text-text-brand tracking-widest">SIZE GUIDE</h3>
            <button
              onClick={onClose}
              className="text-muted hover:text-text-brand transition-colors text-xl leading-none w-8 h-8 flex items-center justify-center"
              aria-label="Close size guide"
            >
              ✕
            </button>
          </div>
          <p className="font-body text-muted text-xs mb-4 leading-relaxed">
            All measurements in inches. Recommend sizing up for an oversized fit.
          </p>
          <SizeGuideTable />
        </motion.div>
      </div>
    </>
  )
}

// ─── Write a Review Modal ─────────────────────────────────────────────────────

function WriteReviewModal({ onClose, onSubmit }) {
  const [authorName, setAuthorName] = useState('')
  const [rating, setRating]         = useState(5)
  const [text, setText]             = useState('')
  const [hovered, setHovered]       = useState(0)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!authorName.trim() || !text.trim()) return
    onSubmit({ name: authorName, rating, text })
  }

  return (
    <>
      <motion.div
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6 pointer-events-none">
        <motion.div
          className="bg-card border border-border-brand w-full max-w-lg p-8 rounded-sm shadow-2xl pointer-events-auto"
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 16 }}
          transition={{ duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-display text-2xl text-text-brand tracking-widest">WRITE A REVIEW</h3>
            <button
              onClick={onClose}
              className="text-muted hover:text-text-brand text-xl leading-none w-8 h-8 flex items-center justify-center"
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Star picker */}
            <div>
              <label className="font-body text-xs text-muted tracking-widest uppercase block mb-2">
                Your Rating
              </label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    type="button"
                    onMouseEnter={() => setHovered(n)}
                    onMouseLeave={() => setHovered(0)}
                    onClick={() => setRating(n)}
                    className="transition-transform hover:scale-110"
                    aria-label={`${n} star${n > 1 ? 's' : ''}`}
                  >
                    <Star
                      size={22}
                      className={n <= (hovered || rating) ? 'text-gold fill-gold' : 'text-muted'}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="review-name" className="font-body text-xs text-muted tracking-widest uppercase block mb-1.5">
                Name
              </label>
              <input
                id="review-name"
                type="text"
                value={authorName}
                onChange={e => setAuthorName(e.target.value)}
                placeholder="Your name"
                className="w-full bg-surface border border-border-brand text-text-brand font-body text-sm px-4 py-2.5 focus:outline-none focus:border-gold transition-colors placeholder:text-muted/50 rounded-sm"
                required
              />
            </div>

            <div>
              <label htmlFor="review-text" className="font-body text-xs text-muted tracking-widest uppercase block mb-1.5">
                Review
              </label>
              <textarea
                id="review-text"
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Share your experience with this product..."
                rows={4}
                className="w-full bg-surface border border-border-brand text-text-brand font-body text-sm px-4 py-2.5 focus:outline-none focus:border-gold transition-colors placeholder:text-muted/50 resize-none rounded-sm"
                required
              />
            </div>

            <div className="flex gap-3 pt-1">
              <motion.button
                type="submit"
                className="flex-1 bg-red-brand text-white font-display tracking-widest text-sm py-3 hover:brightness-110 transition-all"
                whileTap={{ scale: 0.98 }}
              >
                SUBMIT REVIEW
              </motion.button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 border border-border-brand text-muted font-display tracking-widest text-sm hover:border-gold hover:text-gold transition-colors"
              >
                CANCEL
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </>
  )
}

// ─── Rating distribution bar ──────────────────────────────────────────────────

function RatingBar({ star, count, total }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0
  return (
    <div className="flex items-center gap-3">
      <span className="font-body text-xs text-muted w-7 shrink-0 text-right">{star}</span>
      <Star size={11} className="text-gold fill-gold shrink-0" />
      <div className="flex-1 h-1.5 bg-surface rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gold rounded-full"
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: 'easeOut', delay: star * 0.06 }}
        />
      </div>
      <span className="font-body text-xs text-muted w-8 text-right shrink-0">{pct}%</span>
    </div>
  )
}

// ─── Review card ──────────────────────────────────────────────────────────────

function ReviewCard({ review }) {
  const { name, rating, date, text, verified, avatar } = review
  const initials = avatar || generateInitials(name)
  const formatted = new Date(date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <motion.article
      className="bg-card border border-border-brand p-5 rounded-sm"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full bg-gold flex items-center justify-center shrink-0">
          <span className="font-display text-sm text-bg-brand leading-none">{initials}</span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="font-body font-semibold text-text-brand text-sm leading-none">{name}</span>
            {verified && (
              <span className="inline-flex items-center gap-1 text-[10px] font-body text-gold border border-gold/40 px-1.5 py-0.5 rounded-full">
                <Shield size={9} /> Verified
              </span>
            )}
            <span className="font-body text-muted text-xs ml-auto shrink-0">{formatted}</span>
          </div>
          <StarRow rating={rating} size={12} className="mb-2" />
          <p className="font-body text-muted text-sm leading-relaxed">{text}</p>
        </div>
      </div>
    </motion.article>
  )
}

// ─── Main ProductPage ─────────────────────────────────────────────────────────

export default function ProductPage() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const addItem    = useCartStore(s => s.addItem)
  const openDrawer = useCartStore(s => s.openDrawer)

  const product = getProductById(id)

  // Gallery state
  const [selectedImage, setSelectedImage] = useState(0)
  const [viewSide, setViewSide]           = useState('front')

  // Selection state
  const [selectedColor, setSelectedColor] = useState(null)
  const [selectedSize, setSelectedSize]   = useState(null)
  const [qty, setQty]                     = useState(1)
  const [wishlisted, setWishlisted]       = useState(false)

  // Modal state
  const [showSizeGuide, setShowSizeGuide]     = useState(false)
  const [showWriteReview, setShowWriteReview] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState(null)

  // Review state
  const [reviews, setReviews] = useState([])

  // Init defaults on product change
  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors?.[0] ?? null)
      setSelectedSize(null)
      setSelectedImage(0)
      setViewSide('front')
      setQty(1)
    }
  }, [product?.id])

  // Fetch reviews
  useEffect(() => {
    if (!product) return
    fetchProductReviews(product.id)
      .then(setReviews)
      .catch(() => setReviews([]))
  }, [product?.id])

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [id])

  // 404
  if (!product) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-bg-brand flex flex-col items-center justify-center gap-5 px-4 text-center">
          <p className="font-display text-5xl text-muted tracking-widest">404</p>
          <p className="font-display text-2xl text-text-brand tracking-widest">PRODUCT NOT FOUND</p>
          <p className="font-body text-muted text-sm">This drop may have sold out or been removed.</p>
          <Link
            to="/collection"
            className="mt-2 border border-gold text-gold font-display tracking-widest px-6 py-2.5 text-sm hover:bg-gold hover:text-bg-brand transition-colors"
          >
            BACK TO COLLECTION
          </Link>
        </div>
      </PageTransition>
    )
  }

  const {
    name, price, originalPrice, rating, reviewCount,
    colors, sizes, images, description, isNew, isBestSeller, category,
  } = product

  // Build 4 thumbnails (cycle images if fewer than 4)
  const thumbnails = Array.from({ length: 4 }, (_, i) => images[i % images.length])

  // Related products
  const related = allProducts
    .filter(p => p.id !== product.id && p.category === category)
    .concat(allProducts.filter(p => p.id !== product.id && p.category !== category))
    .slice(0, 4)

  const handleAddToCart = () => {
    if (!selectedSize) return
    addItem({
      id:       product.id,
      name,
      price,
      images,
      size:     selectedSize,
      color:    selectedColor,
      quantity: qty,
    })
    openDrawer()
  }

  // Rating distribution counts
  const dist = reviews.reduce(
    (acc, r) => { acc[r.rating] = (acc[r.rating] || 0) + 1; return acc },
    {}
  )

  const handleReviewSubmit = (data) => {
    const newReview = {
      id:       Date.now(),
      name:     data.name,
      rating:   data.rating,
      date:     new Date().toISOString().slice(0, 10),
      text:     data.text,
      verified: false,
      avatar:   generateInitials(data.name),
    }
    setReviews(r => [newReview, ...r])
    setShowWriteReview(false)
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-bg-brand">

        {/* ═══════════════════════════════════════════════════════════════════
            TWO-COLUMN LAYOUT
        ═══════════════════════════════════════════════════════════════════ */}
        <div className="md:grid md:grid-cols-[55%_45%]">

          {/* ── LEFT: IMAGE GALLERY ──────────────────────────────────────── */}
          <div className="bg-surface md:sticky md:top-[64px] md:self-start md:max-h-[calc(100vh-64px)] md:overflow-y-auto">

            {/* Front / Back toggle pills */}
            <div className="flex items-center gap-2 px-6 pt-6 pb-3">
              {['front', 'back'].map(side => (
                <button
                  key={side}
                  onClick={() => {
                    setViewSide(side)
                    setSelectedImage(side === 'back' ? (images.length > 1 ? 1 : 0) : 0)
                  }}
                  className={`px-4 py-1.5 rounded-full font-display text-xs tracking-widest border transition-colors duration-200
                    ${viewSide === side
                      ? 'bg-gold text-bg-brand border-gold'
                      : 'bg-transparent border-border-brand text-muted hover:border-gold hover:text-gold'
                    }`}
                >
                  {side.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Main image with CSS magnifier on hover */}
            <div className="group relative aspect-[4/5] overflow-hidden mx-6 rounded-sm bg-card">
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  src={images[selectedImage] || images[0]}
                  alt={`${name} — view ${selectedImage + 1}`}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110 cursor-crosshair"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  loading="eager"
                  draggable={false}
                />
              </AnimatePresence>

              {/* Badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
                {isNew && (
                  <span className="bg-gold text-bg-brand font-display text-xs px-2 py-0.5 tracking-widest">
                    NEW
                  </span>
                )}
                {isBestSeller && (
                  <span className="bg-red-brand text-white font-display text-xs px-2 py-0.5 tracking-widest">
                    BEST SELLER
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail strip */}
            <div className="flex gap-3 px-6 py-4">
              {thumbnails.map((src, i) => {
                const imgIdx = i % images.length
                const active = selectedImage === imgIdx
                return (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(imgIdx)}
                    className={`w-20 h-20 shrink-0 rounded-sm overflow-hidden border-2 transition-all duration-200
                      ${active ? 'border-gold' : 'border-border-brand hover:border-gold/50'}`}
                    aria-label={`View image ${i + 1}`}
                    aria-pressed={active}
                  >
                    <img
                      src={src}
                      alt={`${name} thumbnail ${i + 1}`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </button>
                )
              })}
            </div>
          </div>
          {/* ── END LEFT ─────────────────────────────────────────────────── */}

          {/* ── RIGHT: PRODUCT INFO ──────────────────────────────────────── */}
          <div className="p-8 lg:p-12 border-l border-border-brand">

            {/* Breadcrumb */}
            <nav
              className="flex items-center gap-1.5 font-body text-xs text-muted mb-5"
              aria-label="Breadcrumb"
            >
              <Link to="/" className="hover:text-gold transition-colors">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to="/collection" className="hover:text-gold transition-colors">Collection</Link>
              <span aria-hidden="true">/</span>
              <span className="text-text-brand truncate">{name}</span>
            </nav>

            {/* Product name */}
            <h1
              className="font-display text-text-brand leading-none uppercase tracking-wider mb-3"
              style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
            >
              {name}
            </h1>

            {/* Stars + count */}
            <div className="flex items-center gap-3 mb-4">
              <StarRow rating={rating} size={15} />
              <span className="font-body text-muted text-sm">
                {rating.toFixed(1)}&nbsp;
                <span className="text-muted/60">({reviewCount} reviews)</span>
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-2">
              {originalPrice ? (
                <>
                  <span className="font-body font-bold text-red-brand text-2xl">
                    {formatPrice(price)}
                  </span>
                  <span className="font-body text-muted text-base line-through">
                    {formatPrice(originalPrice)}
                  </span>
                  <span className="font-display text-[10px] text-gold border border-gold px-2 py-0.5 tracking-widest">
                    SALE
                  </span>
                </>
              ) : (
                <span className="font-body font-bold text-gold text-2xl">
                  {formatPrice(price)}
                </span>
              )}
            </div>

            {/* Divider */}
            <div className="h-px bg-gold/30 my-6" />

            {/* Description */}
            <p className="font-body text-muted leading-relaxed text-sm mb-8">
              {description}
            </p>

            {/* Color selection */}
            {colors?.length > 0 && (
              <div className="mb-6">
                <p className="font-display text-xs tracking-widest text-muted uppercase mb-3">
                  Select Color
                </p>
                <div className="flex flex-wrap gap-3">
                  {colors.map((color, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedColor(color)}
                      className="w-8 h-8 rounded-full transition-all duration-200 focus:outline-none"
                      style={{
                        backgroundColor: color,
                        border: selectedColor === color
                          ? '2px solid #C9A84C'
                          : '2px solid #2A2A2A',
                        boxShadow: selectedColor === color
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

            {/* Size selection */}
            {sizes?.length > 0 && (
              <div className="mb-3">
                <div className="flex items-center justify-between mb-3">
                  <p className="font-display text-xs tracking-widest text-muted uppercase">
                    Select Size
                    {selectedSize && (
                      <span className="ml-2 text-gold normal-case tracking-normal">
                        — {selectedSize}
                      </span>
                    )}
                  </p>
                  <button
                    onClick={() => setShowSizeGuide(true)}
                    className="font-body text-xs text-muted hover:text-gold underline underline-offset-2 transition-colors"
                  >
                    Size Guide
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[3rem] h-10 px-3 font-display text-sm tracking-wider border rounded-sm transition-all duration-200
                        ${selectedSize === size
                          ? 'bg-gold text-bg-brand border-gold'
                          : 'bg-transparent text-muted border-border-brand hover:border-gold hover:text-text-brand'
                        }`}
                      aria-pressed={selectedSize === size}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                {!selectedSize && (
                  <p className="font-body text-xs text-muted/60 mt-2 italic">
                    Please select a size to continue
                  </p>
                )}
              </div>
            )}

            {/* Quantity */}
            <div className="mt-6 mb-6">
              <p className="font-display text-xs tracking-widest text-muted uppercase mb-3">
                Quantity
              </p>
              <QtyInput value={qty} onChange={setQty} />
            </div>

            {/* Add to cart */}
            <motion.button
              type="button"
              onClick={handleAddToCart}
              disabled={!selectedSize}
              className="w-full h-14 bg-red-brand text-white font-display text-xl tracking-widest mb-3 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              whileHover={selectedSize ? {
                scale: 1.01,
                filter: 'brightness(1.1)',
                boxShadow: '0 0 28px rgba(192,57,43,0.5)',
              } : {}}
              whileTap={selectedSize ? { scale: 0.99 } : {}}
            >
              ADD TO CART
            </motion.button>

            {/* Customize */}
            <motion.button
              type="button"
              onClick={() => navigate('/design-tool')}
              className="w-full h-14 border border-gold text-gold font-display tracking-widest mb-5 hover:bg-gold hover:text-bg-brand transition-colors duration-200"
              whileHover={{ scale: 1.005 }}
              whileTap={{ scale: 0.995 }}
            >
              CUSTOMIZE THIS SHIRT
            </motion.button>

            {/* Wishlist */}
            <button
              type="button"
              onClick={() => setWishlisted(w => !w)}
              className="flex items-center gap-2.5 font-body text-sm text-muted hover:text-red-brand transition-colors duration-200 mb-8"
              aria-pressed={wishlisted}
            >
              <motion.span
                animate={{ scale: wishlisted ? [1, 1.4, 1] : 1 }}
                transition={{ type: 'spring', stiffness: 400 }}
              >
                <Heart
                  size={16}
                  className={wishlisted ? 'fill-red-brand text-red-brand' : ''}
                />
              </motion.span>
              {wishlisted ? 'Saved to Wishlist' : 'Add to Wishlist'}
            </button>

            {/* Perks */}
            <div className="grid grid-cols-3 gap-3 border-t border-border-brand pt-6 mb-8">
              {[
                { icon: Truck,     label: 'Free Shipping', sub: 'Orders $80+' },
                { icon: RotateCcw, label: 'Easy Returns',  sub: '30-day policy' },
                { icon: Shield,    label: 'Quality Seal',  sub: 'Built to last' },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="flex flex-col items-center text-center gap-1.5">
                  <Icon size={20} className="text-gold" />
                  <span className="font-display text-[10px] tracking-widest text-text-brand leading-tight">
                    {label}
                  </span>
                  <span className="font-body text-[10px] text-muted">{sub}</span>
                </div>
              ))}
            </div>

            {/* ── ACCORDION ────────────────────────────────────────────── */}
            <div className="border-t border-border-brand">
              <AccordionItem icon={Truck} title="Shipping & Delivery">
                <p>
                  All orders are made to order and dispatched within{' '}
                  <strong className="text-text-brand">3–5 business days</strong>.
                  Standard shipping: 5–10 days. Express options available at checkout.
                </p>
                <p className="mt-2">
                  Free standard shipping on orders over $80. International orders may attract
                  customs duties.
                </p>
              </AccordionItem>

              <AccordionItem icon={RotateCcw} title="Returns & Exchanges">
                <p>
                  We accept returns within{' '}
                  <strong className="text-text-brand">30 days</strong> of delivery — items
                  must be unworn, unwashed, and in original packaging with tags attached.
                </p>
                <p className="mt-2">
                  Custom and personalized items are final sale. Email support@menzculture.com
                  with your order number to begin a return.
                </p>
              </AccordionItem>

              <AccordionItem icon={Shield} title="Size Guide">
                <SizeGuideTable />
              </AccordionItem>

              <AccordionItem title="Care Instructions">
                <ul className="space-y-1.5 list-disc list-inside">
                  <li>Machine wash cold, gentle cycle</li>
                  <li>Do not bleach or tumble dry</li>
                  <li>Hang dry or lay flat — do not wring</li>
                  <li>Iron on reverse at low heat only</li>
                  <li>Do not dry clean</li>
                </ul>
                <p className="mt-3 text-xs">
                  Proper care significantly extends garment and print quality.
                </p>
              </AccordionItem>
            </div>

          </div>
          {/* ── END RIGHT ────────────────────────────────────────────────── */}

        </div>
        {/* ── END TWO-COLUMN ─────────────────────────────────────────────── */}

        {/* ═══════════════════════════════════════════════════════════════════
            REVIEWS SECTION
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="border-t border-border-brand px-6 lg:px-12 py-12">
          <div className="max-w-screen-xl mx-auto">

            {/* Section header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 mb-10">
              <div>
                <h2 className="font-display text-4xl text-text-brand tracking-widest uppercase mb-3">
                  Customer Reviews
                </h2>
                <div className="flex items-center gap-3 flex-wrap">
                  <StarRow rating={rating} size={18} />
                  <span className="font-body text-text-brand font-semibold">
                    {rating.toFixed(1)}
                  </span>
                  <span className="font-body text-muted text-sm">/ 5.0</span>
                  <span className="font-body text-muted text-sm">
                    ({reviewCount} total reviews)
                  </span>
                </div>
              </div>

              <motion.button
                onClick={() => setShowWriteReview(true)}
                className="self-start sm:self-center shrink-0 border border-gold text-gold font-display tracking-widest px-6 py-3 text-sm hover:bg-gold hover:text-bg-brand transition-colors duration-200"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                WRITE A REVIEW
              </motion.button>
            </div>

            <div className="grid md:grid-cols-[260px_1fr] gap-10 items-start">

              {/* Rating distribution */}
              <div>
                <h3 className="font-display text-xs tracking-widest text-muted uppercase mb-4">
                  Rating Breakdown
                </h3>
                <div className="space-y-3">
                  {[5, 4, 3, 2, 1].map(star => (
                    <RatingBar
                      key={star}
                      star={star}
                      count={dist[star] || 0}
                      total={reviews.length}
                    />
                  ))}
                </div>
              </div>

              {/* Review cards grid */}
              <div className="grid sm:grid-cols-2 gap-4">
                {reviews.map(review => (
                  <ReviewCard key={review.id} review={review} />
                ))}
                {reviews.length === 0 && (
                  <p className="font-body text-muted text-sm col-span-2 py-10 text-center">
                    No reviews yet — be the first to share your experience.
                  </p>
                )}
              </div>

            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════
            YOU MIGHT ALSO LIKE
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="border-t border-border-brand px-6 lg:px-12 py-12">
          <div className="max-w-screen-xl mx-auto">
            <h2 className="font-display text-3xl text-text-brand tracking-widest uppercase mb-8">
              You Might Also Like
            </h2>

            {/* Horizontal scroll on mobile, grid on md+ */}
            <div className="flex gap-5 overflow-x-auto pb-2 scrollbar-none md:overflow-visible md:grid md:grid-cols-4 md:gap-6">
              {related.map(p => (
                <div key={p.id} className="min-w-[220px] md:min-w-0 shrink-0 md:shrink">
                  <ProductCard
                    product={p}
                    onQuickView={() => setQuickViewProduct(p)}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>

      {/* ── Size Guide Modal ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {showSizeGuide && (
          <SizeGuideModal onClose={() => setShowSizeGuide(false)} />
        )}
      </AnimatePresence>

      {/* ── Write Review Modal ────────────────────────────────────────────── */}
      <AnimatePresence>
        {showWriteReview && (
          <WriteReviewModal
            onClose={() => setShowWriteReview(false)}
            onSubmit={handleReviewSubmit}
          />
        )}
      </AnimatePresence>

      {/* ── Quick View Modal (You Might Also Like) ────────────────────────── */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

    </PageTransition>
  )
}
