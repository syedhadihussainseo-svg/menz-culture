import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { SlidersHorizontal, ChevronDown } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import QuickViewModal from '../components/QuickViewModal'
import PageTransition from '../components/PageTransition'
import { products } from '../data/products'
import { useScrollReveal } from '../hooks/useScrollReveal'

// ─── Constants ────────────────────────────────────────────────────────────────

const FILTER_TABS = [
  { label: 'ALL',          key: 'all'        },
  { label: 'T-SHIRTS',     key: 'tshirt'     },
  { label: 'HOODIES',      key: 'hoodie'     },
  { label: 'POLOS',        key: 'polo'       },
  { label: 'NEW ARRIVALS', key: 'new'        },
  { label: 'BEST SELLERS', key: 'bestseller' },
]

const SORT_OPTIONS = [
  { label: 'Newest',             value: 'newest'       },
  { label: 'Price Low → High',   value: 'price-asc'    },
  { label: 'Price High → Low',   value: 'price-desc'   },
  { label: 'Best Selling',       value: 'best-selling' },
]

const INITIAL_COUNT   = 8
const LOAD_MORE_CHUNK = 6

// ─── Helpers ──────────────────────────────────────────────────────────────────

function applyFilter(all, key) {
  switch (key) {
    case 'tshirt':     return all.filter(p => p.category === 'tshirt')
    case 'hoodie':     return all.filter(p => p.category === 'hoodie')
    case 'polo':       return all.filter(p => p.category === 'polo')
    case 'new':        return all.filter(p => p.isNew === true)
    case 'bestseller': return all.filter(p => p.isBestSeller === true)
    default:           return [...all]
  }
}

function applySort(list, key) {
  const copy = [...list]
  switch (key) {
    case 'price-asc':    return copy.sort((a, b) => a.price - b.price)
    case 'price-desc':   return copy.sort((a, b) => b.price - a.price)
    case 'best-selling': return copy.sort((a, b) => b.reviewCount - a.reviewCount)
    case 'newest':
    default:             return copy.sort((a, b) => Number(b.isNew) - Number(a.isNew))
  }
}

// ─── Mini spinner ─────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <motion.span
      className="inline-block w-4 h-4 border-2 border-gold/30 border-t-gold rounded-full"
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
      aria-hidden="true"
    />
  )
}

// ─── Page header ──────────────────────────────────────────────────────────────

function CollectionHeader() {
  const { ref, controls, variants } = useScrollReveal({ once: true, y: 30, duration: 0.7 })

  return (
    <header
      className="h-[280px] relative overflow-hidden flex flex-col items-center justify-center"
      style={{
        background:
          'repeating-linear-gradient(45deg, #111 0px, #111 10px, #0D0D0D 10px, #0D0D0D 20px)',
      }}
    >
      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(8,8,8,0.55) 0%, transparent 45%, rgba(8,8,8,0.85) 100%)',
        }}
      />

      <motion.div
        ref={ref}
        variants={variants}
        initial="hidden"
        animate={controls}
        className="relative z-10 text-center px-4"
      >
        <h1
          className="font-display text-text-brand leading-none tracking-wider uppercase"
          style={{ fontSize: 'clamp(3.5rem, 9vw, 6rem)' }}
        >
          Our Collection
        </h1>
        <p className="font-body text-muted mt-3 text-base tracking-widest">
          Every piece. Made to order. Built to last.
        </p>
      </motion.div>
    </header>
  )
}

// ─── Filter / sort bar ────────────────────────────────────────────────────────

function FilterSortBar({ activeFilter, onFilterChange, sortKey, onSortChange, count }) {
  return (
    <div className="sticky top-[64px] z-40 bg-surface border-b border-border-brand">
      <div className="max-w-screen-2xl mx-auto px-4 lg:px-8 flex items-stretch justify-between gap-2 overflow-x-auto scrollbar-none">

        {/* Filter tabs */}
        <nav
          className="flex items-stretch shrink-0"
          aria-label="Product category filters"
        >
          {FILTER_TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => onFilterChange(tab.key)}
              className={`relative font-display tracking-widest text-sm px-4 py-4 cursor-pointer whitespace-nowrap transition-colors duration-200
                ${activeFilter === tab.key
                  ? 'text-text-brand'
                  : 'text-muted hover:text-text-brand'
                }`}
              aria-current={activeFilter === tab.key ? 'page' : undefined}
            >
              {tab.label}
              {activeFilter === tab.key && (
                <motion.div
                  layoutId="filter-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold"
                  transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                />
              )}
            </button>
          ))}
        </nav>

        {/* Right: count + sort */}
        <div className="flex items-center gap-4 shrink-0 py-2">
          <span className="hidden sm:block font-body text-xs text-muted whitespace-nowrap">
            Showing{' '}
            <span className="text-text-brand font-semibold">{count}</span>{' '}
            {count === 1 ? 'product' : 'products'}
          </span>

          {/* Sort */}
          <div className="relative flex items-center">
            <SlidersHorizontal size={13} className="absolute left-2.5 text-muted pointer-events-none" />
            <select
              value={sortKey}
              onChange={e => onSortChange(e.target.value)}
              className="appearance-none bg-card border border-border-brand text-muted font-body text-xs pl-8 pr-8 py-2 cursor-pointer hover:border-gold focus:outline-none focus:border-gold transition-colors rounded-sm"
              aria-label="Sort products"
            >
              {SORT_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value} className="bg-card text-text-brand">
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={12}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
            />
          </div>
        </div>

      </div>
    </div>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ onReset }) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center py-32 gap-4"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <SlidersHorizontal size={44} className="text-muted opacity-30" />
      <p className="font-display text-muted text-2xl tracking-widest">NO DROPS FOUND</p>
      <p className="font-body text-muted text-sm">Try a different filter.</p>
      <button
        onClick={onReset}
        className="mt-2 border border-gold text-gold font-display tracking-widest px-6 py-2.5 text-sm hover:bg-gold hover:text-bg-brand transition-colors duration-200"
      >
        VIEW ALL
      </button>
    </motion.div>
  )
}

// ─── Main export ─────────────────────────────────────────────────────────────

export default function Collection() {
  const [activeFilter, setActiveFilter] = useState('all')
  const [sortKey, setSortKey]           = useState('newest')
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT)
  const [loadingMore, setLoadingMore]   = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)

  // Derived product list
  const filtered = applySort(applyFilter(products, activeFilter), sortKey)

  // Build displayed slice — cycle products when Load More is clicked beyond real count
  const maxToShow = Math.min(visibleCount, Math.max(filtered.length, 1) * 10)
  const displayedProducts = filtered.length === 0
    ? []
    : Array.from({ length: Math.min(visibleCount, maxToShow) }, (_, i) => ({
        ...filtered[i % filtered.length],
        _displayKey: `${filtered[i % filtered.length].id}-${i}`,
      }))

  // Reset visible count on filter / sort change
  const handleFilterChange = (key) => {
    setActiveFilter(key)
    setVisibleCount(INITIAL_COUNT)
  }

  const handleSortChange = (key) => {
    setSortKey(key)
    setVisibleCount(INITIAL_COUNT)
  }

  const handleLoadMore = () => {
    setLoadingMore(true)
    setTimeout(() => {
      setVisibleCount(v => v + LOAD_MORE_CHUNK)
      setLoadingMore(false)
    }, 1500)
  }

  // Show "Load More" as long as there are real products
  const canLoadMore = filtered.length > 0

  return (
    <PageTransition>
      <div className="min-h-screen bg-bg-brand">

        <CollectionHeader />

        <FilterSortBar
          activeFilter={activeFilter}
          onFilterChange={handleFilterChange}
          sortKey={sortKey}
          onSortChange={handleSortChange}
          count={filtered.length}
        />

        {/* ── Product Grid ─────────────────────────────────────────────────── */}
        <main className="max-w-screen-2xl mx-auto px-4 lg:px-8 py-8">
          {filtered.length === 0 ? (
            <EmptyState onReset={() => handleFilterChange('all')} />
          ) : (
            <motion.div
              layout
              className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {displayedProducts.map(product => (
                  <motion.div
                    key={product._displayKey}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ProductCard
                      product={product}
                      onQuickView={() => setSelectedProduct(product)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {/* ── Load More ──────────────────────────────────────────────────── */}
          {canLoadMore && (
            <div className="text-center py-12">
              <motion.button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-3 border border-gold text-gold font-display tracking-widest px-8 py-3 text-sm hover:bg-gold hover:text-bg-brand transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                whileHover={loadingMore ? {} : { scale: 1.02 }}
                whileTap={loadingMore ? {} : { scale: 0.98 }}
                aria-busy={loadingMore}
              >
                {loadingMore ? (
                  <>
                    <Spinner />
                    LOADING DROPS...
                  </>
                ) : (
                  'LOAD MORE DROPS'
                )}
              </motion.button>
            </div>
          )}
        </main>

        {/* ── Quick View Modal ─────────────────────────────────────────────── */}
        <QuickViewModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />

      </div>
    </PageTransition>
  )
}
