import { useState, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Heart, ShoppingBag, Menu, X } from 'lucide-react'
import useCartStore from '../store/cartStore'

const NAV_LINKS = [
  { label: 'Collection', to: '/collection' },
  { label: 'Design Tool', to: '/design-tool' },
  { label: 'About', to: '#about' },
  { label: 'Contact', to: '#contact' },
]

const WISHLIST_COUNT = 0

export default function Navbar() {
  const location = useLocation()
  const [hoveredLink, setHoveredLink] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  const totalItems = useCartStore(state =>
    state.items.reduce((sum, i) => sum + i.quantity, 0)
  )
  const toggleDrawer = useCartStore(state => state.toggleDrawer)

  const activePath = NAV_LINKS.find(l => l.to === location.pathname)?.to || null

  const closeMobile = () => setMobileOpen(false)

  return (
    <>
      {/* ── Main navbar ── */}
      <header
        className="glass fixed top-0 left-0 right-0 z-[80] h-16 border-b border-border-brand"
        role="banner"
      >
        <nav
          className="flex items-center justify-between h-full px-4 md:px-8 max-w-[1440px] mx-auto"
          aria-label="Main navigation"
        >
          {/* ── Logo ── */}
          <Link
            to="/"
            className="flex items-center gap-1 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-sm"
            aria-label="MENZ CULTURE — home"
          >
            {/* MENZ CULTURE LOGO */}
            <span className="font-display text-2xl tracking-widest text-text-brand leading-none">
              MENZ
            </span>
            <span className="text-gold font-display text-2xl leading-none" aria-hidden="true">
              •
            </span>
          </Link>

          {/* ── Desktop centre links ── */}
          <ul
            className="hidden md:flex items-center gap-8 list-none m-0 p-0"
            role="list"
          >
            {NAV_LINKS.map(link => {
              const isActive = location.pathname === link.to
              const isHovered = hoveredLink === link.to
              return (
                <li key={link.to} className="relative">
                  <Link
                    to={link.to}
                    className={`relative font-body font-medium text-sm tracking-wide transition-colors duration-200 pb-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-sm ${
                      isActive ? 'text-gold' : 'text-text-brand hover:text-gold'
                    }`}
                    onMouseEnter={() => setHoveredLink(link.to)}
                    onMouseLeave={() => setHoveredLink(null)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {link.label}

                    {/* Animated gold underline */}
                    <AnimatePresence>
                      {(isActive || isHovered) && (
                        <motion.span
                          layoutId="nav-underline"
                          className="absolute left-0 -bottom-0.5 h-px bg-gold w-full"
                          initial={{ opacity: 0, scaleX: 0 }}
                          animate={{ opacity: 1, scaleX: 1 }}
                          exit={{ opacity: 0, scaleX: 0 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          style={{ transformOrigin: 'left' }}
                          aria-hidden="true"
                        />
                      )}
                    </AnimatePresence>
                  </Link>
                </li>
              )
            })}
          </ul>

          {/* ── Right icons ── */}
          <div className="flex items-center gap-1 md:gap-2 shrink-0">
            {/* Search */}
            <button
              type="button"
              className="relative p-2 text-text-brand hover:text-gold transition-colors duration-200 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              aria-label="Open search"
            >
              <Search size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>

            {/* Wishlist */}
            <button
              type="button"
              className="relative p-2 text-text-brand hover:text-gold transition-colors duration-200 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              aria-label={`Wishlist — ${WISHLIST_COUNT} item${WISHLIST_COUNT !== 1 ? 's' : ''}`}
            >
              <Heart size={20} strokeWidth={1.5} aria-hidden="true" />
              {WISHLIST_COUNT > 0 && (
                <motion.span
                  key={WISHLIST_COUNT}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-0.5 right-0.5 flex items-center justify-center w-4 h-4 rounded-full bg-gold text-bg-brand text-[10px] font-body font-600 leading-none"
                  aria-hidden="true"
                >
                  {WISHLIST_COUNT}
                </motion.span>
              )}
            </button>

            {/* Cart */}
            <button
              type="button"
              onClick={toggleDrawer}
              className="relative p-2 text-text-brand hover:text-gold transition-colors duration-200 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              aria-label={`Open cart — ${totalItems} item${totalItems !== 1 ? 's' : ''}`}
            >
              <ShoppingBag size={20} strokeWidth={1.5} aria-hidden="true" />
              <AnimatePresence>
                {totalItems > 0 && (
                  <motion.span
                    key={totalItems}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    className="absolute top-0.5 right-0.5 flex items-center justify-center w-4 h-4 rounded-full bg-gold text-bg-brand text-[10px] font-body font-semibold leading-none"
                    aria-hidden="true"
                  >
                    {totalItems > 99 ? '99+' : totalItems}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Hamburger — mobile only */}
            <button
              type="button"
              className="md:hidden relative p-2 text-text-brand hover:text-gold transition-colors duration-200 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ml-1"
              onClick={() => setMobileOpen(o => !o)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
            >
              {mobileOpen
                ? <X size={22} strokeWidth={1.5} aria-hidden="true" />
                : <Menu size={22} strokeWidth={1.5} aria-hidden="true" />
              }
            </button>
          </div>
        </nav>
      </header>

      {/* ── Mobile full-screen overlay ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="mobile-backdrop"
              className="fixed inset-0 z-[75] bg-bg-brand/80 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMobile}
              aria-hidden="true"
            />

            {/* Panel */}
            <motion.div
              key="mobile-panel"
              id="mobile-nav"
              role="dialog"
              aria-label="Mobile navigation"
              aria-modal="true"
              className="fixed inset-0 z-[76] flex flex-col bg-bg-brand pt-16"
              initial={{ opacity: 0, y: -24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              {/* Close button top-right */}
              <button
                type="button"
                className="absolute top-4 right-4 p-2 text-text-brand hover:text-gold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-sm"
                onClick={closeMobile}
                aria-label="Close menu"
              >
                <X size={22} strokeWidth={1.5} aria-hidden="true" />
              </button>

              <nav aria-label="Mobile navigation links" className="flex flex-col items-center justify-center flex-1 gap-2">
                {NAV_LINKS.map((link, i) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ delay: 0.05 * i, type: 'spring', stiffness: 300, damping: 30 }}
                  >
                    <Link
                      to={link.to}
                      onClick={closeMobile}
                      aria-current={location.pathname === link.to ? 'page' : undefined}
                      className={`block font-display text-5xl tracking-widest text-center py-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-sm ${
                        location.pathname === link.to
                          ? 'text-gold'
                          : 'text-text-brand hover:text-gold'
                      }`}
                    >
                      {link.label.toUpperCase()}
                    </Link>
                  </motion.div>
                ))}
              </nav>

              {/* Bottom brand mark */}
              <div className="flex items-center justify-center pb-10 gap-1" aria-hidden="true">
                <span className="font-display text-lg tracking-widest text-muted">MENZ</span>
                <span className="text-gold font-display text-lg">•</span>
                <span className="font-display text-lg tracking-widest text-muted">CULTURE</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
