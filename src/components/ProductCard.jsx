import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Eye, Sliders } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import useCartStore from '../store/cartStore'
import { formatPrice, formatDiscount } from '../utils/helpers'

export default function ProductCard({ product, onQuickView }) {
  const { id, name, price, originalPrice, images, colors, isNew, isBestSeller, rating, reviewCount } = product
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [imgIndex, setImgIndex] = useState(0)
  const [showActions, setShowActions] = useState(false)
  const navigate = useNavigate()
  const addItem = useCartStore(s => s.addItem)
  const discount = formatDiscount(originalPrice, price)

  const handleAddToCart = (e) => {
    e.stopPropagation()
    addItem({ ...product, size: 'M', color: colors[0] })
  }

  const handleWishlist = (e) => {
    e.stopPropagation()
    setIsWishlisted(w => !w)
  }

  const handleQuickView = (e) => {
    e.stopPropagation()
    onQuickView?.(product)
  }

  const handleCustomize = (e) => {
    e.stopPropagation()
    navigate('/design-tool')
  }

  return (
    <motion.article
      className="group relative bg-card border border-border-brand rounded-sm overflow-hidden cursor-pointer"
      whileHover={{ y: -6, borderColor: '#C9A84C' }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      onClick={() => navigate(`/product/${id}`)}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => { setShowActions(false); setImgIndex(0) }}
      role="link"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && navigate(`/product/${id}`)}
      aria-label={`View ${name}`}
    >
      {/* Image Container */}
      <div
        className="relative aspect-[4/5] overflow-hidden bg-surface"
        onMouseEnter={() => images[1] && setImgIndex(1)}
        onMouseLeave={() => setImgIndex(0)}
      >
        <motion.img
          key={imgIndex}
          src={images[imgIndex] || images[0]}
          alt={name}
          className="w-full h-full object-cover"
          loading="lazy"
          initial={{ opacity: 0.8, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          width={400}
          height={500}
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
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
          {discount && (
            <span className="bg-surface text-gold font-body text-xs font-600 px-2 py-0.5 border border-gold">
              -{discount}%
            </span>
          )}
        </div>

        {/* Wishlist */}
        <motion.button
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-bg-brand/80 rounded-full backdrop-blur-sm"
          onClick={handleWishlist}
          whileTap={{ scale: 0.9 }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <motion.div
            animate={{ scale: isWishlisted ? [1, 1.4, 1] : 1 }}
            transition={{ type: 'spring', stiffness: 400 }}
          >
            <Heart
              size={16}
              className={isWishlisted ? 'fill-red-brand text-red-brand' : 'text-muted'}
            />
          </motion.div>
        </motion.button>

        {/* Hover Actions */}
        <AnimatePresence>
          {showActions && (
            <motion.div
              className="absolute bottom-0 left-0 right-0 flex gap-0"
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <button
                className="flex-1 flex items-center justify-center gap-2 bg-bg-brand/90 backdrop-blur-sm py-3 text-muted hover:text-gold hover:bg-surface transition-colors text-xs font-body font-500 tracking-wider border-t border-border-brand"
                onClick={handleQuickView}
              >
                <Eye size={14} />
                QUICK VIEW
              </button>
              <div className="w-px bg-border-brand" />
              <button
                className="flex-1 flex items-center justify-center gap-2 bg-bg-brand/90 backdrop-blur-sm py-3 text-muted hover:text-gold hover:bg-surface transition-colors text-xs font-body font-500 tracking-wider border-t border-border-brand"
                onClick={handleCustomize}
              >
                <Sliders size={14} />
                CUSTOMIZE
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Card Body */}
      <div className="p-4">
        {/* Color swatches */}
        <div className="flex gap-1.5 mb-3">
          {colors.slice(0, 5).map((color, i) => (
            <span
              key={i}
              className="w-3.5 h-3.5 rounded-full border border-border-brand"
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
          {colors.length > 5 && (
            <span className="text-muted text-xs self-center">+{colors.length - 5}</span>
          )}
        </div>

        {/* Name */}
        <h3 className="font-body font-600 text-text-brand text-sm mb-1 truncate tracking-wide">
          {name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-2">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <svg key={i} className={`w-3 h-3 ${i < Math.floor(rating) ? 'text-gold' : 'text-muted'}`} fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-muted text-xs">({reviewCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2">
          <span className={`font-body font-600 text-sm ${originalPrice ? 'text-red-brand' : 'text-gold'}`}>
            {formatPrice(price)}
          </span>
          {originalPrice && (
            <span className="font-body text-muted text-xs line-through">
              {formatPrice(originalPrice)}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  )
}
