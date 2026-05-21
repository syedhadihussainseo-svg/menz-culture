import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Heart, ChevronDown, ChevronUp, Truck, RotateCcw, Shield, Check } from 'lucide-react'
import useCartStore from '../store/cartStore'
import PageTransition from '../components/PageTransition'
import ProductCard from '../components/ProductCard'
import QuickViewModal from '../components/QuickViewModal'
import { getProductById, products as allProducts } from '../data/products'
import { fetchProductReviews } from '../api/index'
import { formatPrice, generateInitials } from '../utils/helpers'

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

const SIZE_CHART = [
  { size: 'XS', chest: '34-36"', length: '27"', shoulder: '16"' },
  { size: 'S',  chest: '36-38"', length: '28"', shoulder: '17"' },
  { size: 'M',  chest: '38-40"', length: '29"', shoulder: '18"' },
  { size: 'L',  chest: '40-42"', length: '30"', shoulder: '19"' },
  { size: 'XL', chest: '42-44"', length: '31"', shoulder: '20"' },
  { size: 'XXL',chest: '44-46"', length: '32"', shoulder: '21"' },
]

function StarRating({ rating, size = 16 }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={size}
          className={i <= Math.round(rating) ? 'text-gold fill-gold' : 'text-muted'}
        />
      ))}
    </div>
  )
}

function AccordionItem({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-border-brand">
      <button
        className="flex items-center justify-between w-full py-4 text-left font-body font-500 text-text-brand hover:text-gold transition-colors"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
      >
        <span className="text-sm tracking-wide">{title}</span>
        {open ? <ChevronUp size={16} className="text-gold" /> : <ChevronDown size={16} className="text-muted" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            <div className="pb-4 text-muted text-sm font-body leading-relaxed">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ReviewCard({ review }) {
  return (
    <div className="bg-card border border-border-brand p-5 rounded-sm">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-gold flex items-center justify-center flex-shrink-0">
          <span className="font-display text-bg-brand text-sm">{review.avatar}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-body font-600 text-text-brand text-sm">{review.name}</span>
            {review.verified && (
              <span className="flex items-center gap-1 text-xs text-gold">
                <Check size={10} />
                Verified
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <StarRating rating={review.rating} size={12} />
            <span className="text-muted text-xs">{review.date}</span>
          </div>
        </div>
      </div>
      <p className="font-accent italic text-text-brand/80 text-sm leading-relaxed">
        "{review.text}"
      </p>
    </div>
  )
}

function SizeGuideModal({ onClose }) {
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[90] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          className="relative bg-card border border-border-brand p-8 w-full max-w-lg z-10"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-muted hover:text-text-brand"
            aria-label="Close size guide"
          >
            ✕
          </button>
          <h3 className="font-display text-2xl text-text-brand mb-6 tracking-widest">SIZE GUIDE</h3>
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="border-b border-border-brand">
                <th className="text-left py-2 text-gold font-600">SIZE</th>
                <th className="text-left py-2 text-gold font-600">CHEST</th>
                <th className="text-left py-2 text-gold font-600">LENGTH</th>
                <th className="text-left py-2 text-gold font-600">SHOULDER</th>
              </tr>
            </thead>
            <tbody>
              {SIZE_CHART.map(row => (
                <tr key={row.size} className="border-b border-border-brand/50">
                  <td className="py-2 text-text-brand font-600">{row.size}</td>
                  <td className="py-2 text-muted">{row.chest}</td>
                  <td className="py-2 text-muted">{row.length}</td>
                  <td className="py-2 text-muted">{row.shoulder}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-muted text-xs mt-4">All measurements in inches. For best fit, measure your chest at its widest point.</p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const product = getProductById(id)

  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedColor, setSelectedColor] = useState(product?.colors?.[0] || '#FFFFFF')
  const [selectedSize, setSelectedSize] = useState('M')
  const [quantity, setQuantity] = useState(1)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [viewSide, setViewSide] = useState('front')
  const [reviews, setReviews] = useState([])
  const [showSizeGuide, setShowSizeGuide] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState(null)
  const [addedToCart, setAddedToCart] = useState(false)

  const addItem = useCartStore(s => s.addItem)
  const openDrawer = useCartStore(s => s.openDrawer)

  useEffect(() => {
    fetchProductReviews(id).then(setReviews)
    window.scrollTo(0, 0)
  }, [id])

  if (!product) {
    return (
      <PageTransition>
        <div className="min-h-screen flex items-center justify-center bg-bg-brand">
          <div className="text-center">
            <h1 className="font-display text-4xl text-text-brand mb-4">PRODUCT NOT FOUND</h1>
            <Link to="/collection" className="text-gold hover:text-gold-light font-body">
              Back to Collection
            </Link>
          </div>
        </div>
      </PageTransition>
    )
  }

  const { name, price, originalPrice, rating, reviewCount, colors, images, description, category } = product

  const relatedProducts = allProducts
    .filter(p => p.id !== product.id && p.category === category)
    .slice(0, 4)

  const handleAddToCart = () => {
    addItem({ ...product, size: selectedSize, color: selectedColor, quantity })
    openDrawer()
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  const ratingBars = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    pct: reviews.length ? (reviews.filter(r => r.rating === star).length / reviews.length) * 100 : 0,
  }))

  return (
    <PageTransition>
      <div className="bg-bg-brand min-h-screen">
        <div className="max-w-[1440px] mx-auto">
          {/* Main layout */}
          <div className="grid md:grid-cols-[55%_45%]">

            {/* LEFT: IMAGE GALLERY */}
            <div className="p-4 md:p-8 md:sticky md:top-16 md:h-[calc(100vh-64px)] md:overflow-y-auto">
              {/* Front/Back toggle */}
              <div className="flex gap-2 mb-4">
                {['front', 'back'].map(side => (
                  <button
                    key={side}
                    onClick={() => setViewSide(side)}
                    className={`px-4 py-1.5 text-xs font-display tracking-widest border transition-all ${
                      viewSide === side
                        ? 'border-gold text-gold bg-gold/10'
                        : 'border-border-brand text-muted hover:border-gold/50'
                    }`}
                  >
                    {side.toUpperCase()}
                  </button>
                ))}
              </div>

              {/* Main image */}
              <div className="group relative aspect-[4/5] overflow-hidden bg-surface mb-4 cursor-crosshair">
                <motion.img
                  key={selectedImage}
                  src={images[selectedImage] || images[0]}
                  alt={name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  loading="lazy"
                  width={600}
                  height={750}
                />
              </div>

              {/* Thumbnails */}
              <div className="flex gap-2">
                {[...images, ...images].slice(0, 4).map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i % images.length)}
                    className={`w-20 aspect-[4/5] overflow-hidden border-2 transition-all ${
                      selectedImage === i % images.length
                        ? 'border-gold'
                        : 'border-border-brand hover:border-muted'
                    }`}
                    aria-label={`View image ${i + 1}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" width={80} height={100} />
                  </button>
                ))}
              </div>
            </div>

            {/* RIGHT: PRODUCT INFO */}
            <div className="p-4 md:p-8 lg:p-12 border-l border-border-brand">
              {/* Breadcrumb */}
              <nav className="flex items-center gap-2 text-xs font-body text-muted mb-6" aria-label="Breadcrumb">
                <Link to="/" className="hover:text-gold transition-colors">Home</Link>
                <span>/</span>
                <Link to="/collection" className="hover:text-gold transition-colors">Collection</Link>
                <span>/</span>
                <span className="text-text-brand truncate">{name}</span>
              </nav>

              {/* Name */}
              <h1
                className="font-display text-text-brand leading-none mb-3"
                style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
              >
                {name}
              </h1>

              {/* Stars */}
              <div className="flex items-center gap-3 mb-4">
                <StarRating rating={rating} size={16} />
                <span className="font-body text-sm text-muted">{rating}/5 ({reviewCount} reviews)</span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-4">
                <span className={`font-body font-600 text-xl ${originalPrice ? 'text-red-brand' : 'text-gold'}`}>
                  {formatPrice(price)}
                </span>
                {originalPrice && (
                  <span className="font-body text-muted text-sm line-through">{formatPrice(originalPrice)}</span>
                )}
              </div>

              {/* Divider */}
              <div className="h-px bg-gold/20 my-5" />

              {/* Description */}
              <p className="font-body text-muted text-sm leading-relaxed mb-6">{description}</p>

              {/* Color */}
              <div className="mb-5">
                <p className="font-display text-xs text-muted tracking-widest mb-3">SELECT COLOR</p>
                <div className="flex gap-2 flex-wrap">
                  {colors.map((color, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedColor(color)}
                      className="w-8 h-8 rounded-full border-2 transition-all"
                      style={{
                        backgroundColor: color,
                        borderColor: selectedColor === color ? '#C9A84C' : 'transparent',
                        boxShadow: selectedColor === color ? '0 0 0 1px #C9A84C' : 'none',
                      }}
                      aria-label={`Select color ${color}`}
                      aria-pressed={selectedColor === color}
                    />
                  ))}
                </div>
              </div>

              {/* Size */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="font-display text-xs text-muted tracking-widest">SELECT SIZE</p>
                  <button
                    className="text-xs font-body text-gold underline hover:text-gold-light"
                    onClick={() => setShowSizeGuide(true)}
                  >
                    Size Guide
                  </button>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {SIZES.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 text-xs font-display tracking-widest border transition-all ${
                        selectedSize === size
                          ? 'bg-gold text-bg-brand border-gold'
                          : 'border-border-brand text-muted hover:border-gold/50'
                      }`}
                      aria-pressed={selectedSize === size}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Qty */}
              <div className="flex items-center gap-4 mb-6">
                <p className="font-display text-xs text-muted tracking-widest">QUANTITY</p>
                <div className="flex items-center border border-border-brand">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center text-muted hover:text-gold transition-colors"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="w-12 text-center font-body text-text-brand text-sm">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    className="w-10 h-10 flex items-center justify-center text-muted hover:text-gold transition-colors"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col gap-3 mb-8">
                <motion.button
                  className="w-full h-14 font-display text-xl tracking-widest text-white flex items-center justify-center gap-2 transition-all"
                  style={{ backgroundColor: addedToCart ? '#2D5A27' : '#E63946' }}
                  onClick={handleAddToCart}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  aria-label="Add to cart"
                >
                  {addedToCart ? (
                    <><Check size={20} /> ADDED TO CART</>
                  ) : (
                    'ADD TO CART'
                  )}
                </motion.button>

                <motion.button
                  className="w-full h-14 font-display text-xl tracking-widest text-gold border border-gold hover:bg-gold hover:text-bg-brand transition-all"
                  onClick={() => navigate('/design-tool')}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                >
                  CUSTOMIZE THIS SHIRT
                </motion.button>

                <button
                  onClick={() => setIsWishlisted(w => !w)}
                  className="flex items-center justify-center gap-2 text-sm font-body text-muted hover:text-gold transition-colors py-2"
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <Heart size={16} className={isWishlisted ? 'fill-red-brand text-red-brand' : ''} />
                  {isWishlisted ? 'Saved to wishlist' : 'Add to wishlist'}
                </button>
              </div>

              {/* Trust badges */}
              <div className="flex gap-4 mb-8 flex-wrap">
                {[
                  { icon: Truck, text: 'Free shipping over $75' },
                  { icon: RotateCcw, text: '30-day returns' },
                  { icon: Shield, text: 'Secure checkout' },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-1.5 text-xs font-body text-muted">
                    <Icon size={12} className="text-gold" />
                    {text}
                  </div>
                ))}
              </div>

              {/* Accordion */}
              <div className="border-t border-border-brand">
                <AccordionItem title="Shipping & Delivery" defaultOpen>
                  <p>Orders are processed within 1-2 business days. Standard delivery takes 5-7 business days worldwide. Express options available at checkout. Free shipping on orders over $75.</p>
                </AccordionItem>
                <AccordionItem title="Returns & Exchanges">
                  <p>We offer 30-day returns on unworn items in original condition. Custom-printed pieces are final sale. To start a return, contact us at returns@menzculture.com.</p>
                </AccordionItem>
                <AccordionItem title="Size Guide">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border-brand">
                        <th className="text-left py-1.5 text-gold">SIZE</th>
                        <th className="text-left py-1.5 text-gold">CHEST</th>
                        <th className="text-left py-1.5 text-gold">LENGTH</th>
                      </tr>
                    </thead>
                    <tbody>
                      {SIZE_CHART.map(row => (
                        <tr key={row.size} className="border-b border-border-brand/30">
                          <td className="py-1.5 text-text-brand font-600">{row.size}</td>
                          <td className="py-1.5 text-muted">{row.chest}</td>
                          <td className="py-1.5 text-muted">{row.length}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </AccordionItem>
                <AccordionItem title="Care Instructions">
                  <ul className="space-y-1 text-xs">
                    <li>• Machine wash cold (30°C / 86°F)</li>
                    <li>• Do not bleach</li>
                    <li>• Tumble dry low</li>
                    <li>• Cool iron — do not iron print directly</li>
                    <li>• Do not dry clean</li>
                  </ul>
                </AccordionItem>
              </div>
            </div>
          </div>

          {/* YOU MIGHT ALSO LIKE */}
          {relatedProducts.length > 0 && (
            <section className="section-padding border-t border-border-brand">
              <h2 className="font-display text-text-brand text-center mb-10" style={{ fontSize: '2.5rem', letterSpacing: '0.05em' }}>
                YOU MIGHT ALSO LIKE
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-4 lg:px-8">
                {relatedProducts.map(p => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>
            </section>
          )}

          {/* REVIEWS */}
          <section className="section-padding border-t border-border-brand">
            <div className="px-4 lg:px-8 max-w-5xl mx-auto">
              <div className="flex items-start gap-12 mb-10 flex-wrap">
                <div>
                  <h2 className="font-display text-text-brand mb-2" style={{ fontSize: '2.5rem' }}>
                    CUSTOMER REVIEWS
                  </h2>
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-gold" style={{ fontSize: '4rem', lineHeight: 1 }}>
                      {rating}
                    </span>
                    <div>
                      <StarRating rating={rating} size={20} />
                      <p className="text-muted text-sm mt-1">Based on {reviewCount} reviews</p>
                    </div>
                  </div>
                </div>
                {/* Rating bars */}
                <div className="flex-1 min-w-[200px]">
                  {ratingBars.map(({ star, pct, count }) => (
                    <div key={star} className="flex items-center gap-3 mb-2">
                      <span className="text-xs font-body text-muted w-4">{star}</span>
                      <Star size={10} className="text-gold fill-gold flex-shrink-0" />
                      <div className="flex-1 h-1.5 bg-border-brand rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gold rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.8, delay: (5 - star) * 0.1 }}
                        />
                      </div>
                      <span className="text-xs font-body text-muted w-4">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-8">
                {reviews.map(review => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>

              <div className="text-center">
                <button className="border border-gold text-gold font-display tracking-widest px-8 py-3 hover:bg-gold hover:text-bg-brand transition-all">
                  WRITE A REVIEW
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Modals */}
        {showSizeGuide && <SizeGuideModal onClose={() => setShowSizeGuide(false)} />}
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      </div>
    </PageTransition>
  )
}
