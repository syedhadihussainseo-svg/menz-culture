import { motion, useInView, useAnimation, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ChevronDown, Upload, Shirt, Truck } from 'lucide-react'
import { useRef, useEffect, useState, useMemo } from 'react'
import MarqueeStrip from '../components/MarqueeStrip'
import ProductCard from '../components/ProductCard'
import QuickViewModal from '../components/QuickViewModal'
import { useScrollReveal, useStaggerReveal } from '../hooks/useScrollReveal'
import { getFeaturedProducts } from '../data/products'

// ─── Seeded particle positions (index-based, SSR-safe) ───────────────────────
function generateParticles(count) {
  return Array.from({ length: count }, (_, i) => {
    const top = ((i * 37 + 13) % 97) + 1.5
    const left = ((i * 53 + 7) % 97) + 1.5
    const size = i % 3 === 0 ? 4 : i % 3 === 1 ? 3 : 2
    return { top, left, size, delay: i * 0.3 }
  })
}

// ─── SVG Star ─────────────────────────────────────────────────────────────────
function GoldStar() {
  return (
    <svg className="w-4 h-4 text-gold" fill="currentColor" viewBox="0 0 20 20">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  )
}

// ─── SECTION 1: HERO ──────────────────────────────────────────────────────────
function HeroSection() {
  const particles = useMemo(() => generateParticles(50), [])
  const particleLayerRef = useRef(null)

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!particleLayerRef.current) return
      const dx = (e.clientX - window.innerWidth / 2) * 0.02
      const dy = (e.clientY - window.innerHeight / 2) * 0.02
      particleLayerRef.current.style.transform = `translate(${dx}px, ${dy}px)`
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  const headlineVariants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.15, delayChildren: 0.1 },
    },
  }

  const wordVariants = {
    hidden: { opacity: 0, y: 60 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] },
    },
  }

  return (
    <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0A0A0A] to-[#1A1A1A]">
      {/* Particle field */}
      <div
        ref={particleLayerRef}
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{ willChange: 'transform', transition: 'transform 0.1s linear' }}
      >
        {particles.map((p, i) => (
          <div
            key={i}
            className="w-1 h-1 rounded-full bg-gold opacity-40 absolute animate-float"
            style={{
              top: `${p.top}%`,
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Center content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        {/* H1 with stagger */}
        <motion.div
          variants={headlineVariants}
          initial="hidden"
          animate="visible"
          className="mb-6"
        >
          {/* Line 1 */}
          <div className="flex flex-wrap justify-center gap-x-[0.3em] mb-1">
            {['DESIGN', 'YOUR'].map((word) => (
              <motion.span
                key={word}
                variants={wordVariants}
                className="font-display text-white inline-block"
                style={{
                  fontSize: 'clamp(4rem, 10vw, 9rem)',
                  letterSpacing: '0.05em',
                  lineHeight: 1,
                }}
              >
                {word}
              </motion.span>
            ))}
          </div>
          {/* Line 2 */}
          <div className="flex justify-center">
            <motion.span
              variants={wordVariants}
              className="font-display text-gold inline-block"
              style={{
                fontSize: 'clamp(4rem, 10vw, 9rem)',
                letterSpacing: '0.05em',
                lineHeight: 1,
              }}
            >
              LEGACY
            </motion.span>
          </div>
        </motion.div>

        {/* Subheadline */}
        <motion.p
          className="font-body text-muted text-lg md:text-xl tracking-wide mb-10 max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6, ease: 'easeOut' }}
        >
          Custom shirts. Your vision. Delivered worldwide.
        </motion.p>

        {/* CTAs */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.85, ease: 'easeOut' }}
        >
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
            <Link
              to="/design-tool"
              className="animate-pulse-glow inline-block bg-gold text-bg-brand font-display tracking-widest px-8 py-4 text-lg hover:bg-gold-light transition-colors"
            >
              START DESIGNING
            </Link>
          </motion.div>

          <Link
            to="/collection"
            className="inline-block border border-gold text-gold font-display tracking-widest px-8 py-4 text-lg hover:bg-gold hover:text-bg-brand transition-colors"
          >
            SHOP COLLECTION
          </Link>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1">
        <span className="font-body text-xs text-gold/50 tracking-widest uppercase">
          Scroll
        </span>
        <ChevronDown size={24} className="text-gold/50 animate-bounce" />
      </div>
    </section>
  )
}

// ─── SECTION 3: FEATURED PRODUCTS ────────────────────────────────────────────
function FeaturedProductsSection() {
  const [selectedProduct, setSelectedProduct] = useState(null)
  const featuredProducts = getFeaturedProducts()

  // Title underline animation
  const titleRef = useRef(null)
  const isTitleInView = useInView(titleRef, { once: true, margin: '0px 0px -60px 0px' })

  // Stagger grid
  const { ref: gridRef, controls: gridControls, containerVariants, itemVariants } =
    useStaggerReveal(featuredProducts.length, { stagger: 0.1, delay: 0.15 })

  return (
    <section className="section-padding bg-brand">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section title */}
        <div ref={titleRef} className="mb-12 text-center">
          <h2
            className="font-display text-text-brand inline-block"
            style={{ fontSize: '3.5rem', letterSpacing: '0.05em' }}
          >
            FEATURED DROPS
          </h2>
          {/* Gold underline */}
          <div className="flex justify-center mt-2">
            <motion.div
              className="h-0.5 bg-gold"
              initial={{ width: 0 }}
              animate={{ width: isTitleInView ? '100%' : 0 }}
              transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
              style={{ maxWidth: '220px' }}
            />
          </div>
        </div>

        {/* Product grid */}
        <motion.div
          ref={gridRef}
          variants={containerVariants}
          initial="hidden"
          animate={gridControls}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {featuredProducts.map((product) => (
            <motion.div key={product.id} variants={itemVariants}>
              <ProductCard
                product={product}
                onQuickView={() => setSelectedProduct(product)}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* View all CTA */}
        <div className="mt-12 text-center">
          <Link
            to="/collection"
            className="inline-block border border-gold text-gold font-display tracking-widest px-10 py-4 text-base hover:bg-gold hover:text-bg-brand transition-colors"
          >
            VIEW ALL DROPS
          </Link>
        </div>
      </div>

      {/* Quick view modal */}
      <QuickViewModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  )
}

// ─── SECTION 4: HOW IT WORKS ──────────────────────────────────────────────────
const HOW_IT_WORKS_STEPS = [
  {
    icon: Upload,
    num: '01',
    title: 'Upload Your Design',
    desc: 'PNG, JPG, or SVG — your artwork, your rules.',
  },
  {
    icon: Shirt,
    num: '02',
    title: 'Customize Your Shirt',
    desc: 'Pick style, color, size. Preview in real-time.',
  },
  {
    icon: Truck,
    num: '03',
    title: 'We Print & Ship',
    desc: 'Premium DTF print, worldwide delivery in 5-7 days.',
  },
]

function HowItWorksSection() {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, margin: '0px 0px -80px 0px' })

  const { ref: titleRef, controls: titleControls, variants: titleVariants } =
    useScrollReveal({ y: 40, duration: 0.6 })

  return (
    <section className="section-padding bg-surface" ref={sectionRef}>
      <div className="max-w-7xl mx-auto px-6">
        {/* Title */}
        <motion.div
          ref={titleRef}
          variants={titleVariants}
          initial="hidden"
          animate={titleControls}
          className="text-center mb-16"
        >
          <h2
            className="font-display text-text-brand"
            style={{ fontSize: 'clamp(2.5rem,6vw,4rem)', letterSpacing: '0.05em' }}
          >
            HOW IT WORKS
          </h2>
        </motion.div>

        {/* Steps + SVG connector lines */}
        <div className="relative flex flex-col md:flex-row gap-8 md:gap-0 items-stretch">
          {/* SVG connecting lines (desktop only) */}
          <svg
            className="hidden md:block absolute top-1/2 left-0 w-full pointer-events-none"
            style={{ transform: 'translateY(-50%)' }}
            height="2"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.line
              x1="33.33%"
              y1="1"
              x2="66.66%"
              y2="1"
              stroke="#C9A84C"
              strokeWidth="1"
              strokeDasharray="200"
              initial={{ strokeDashoffset: 200 }}
              animate={{ strokeDashoffset: isInView ? 0 : 200 }}
              transition={{ duration: 0.9, delay: 0.5, ease: 'easeInOut' }}
            />
          </svg>

          {HOW_IT_WORKS_STEPS.map((step, idx) => {
            const Icon = step.icon
            return (
              <motion.div
                key={step.num}
                className="relative flex-1 bg-card border border-border-brand p-8 overflow-hidden"
                initial={{ opacity: 0, y: 50 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
                transition={{ duration: 0.6, delay: 0.2 + idx * 0.2, ease: 'easeOut' }}
              >
                {/* Large background number */}
                <span
                  className="absolute top-0 right-4 font-display text-gold/10 leading-none select-none pointer-events-none"
                  style={{ fontSize: '8rem' }}
                  aria-hidden="true"
                >
                  {step.num}
                </span>

                {/* Icon */}
                <div className="relative z-10 mb-5">
                  <Icon size={32} className="text-gold" strokeWidth={1.5} />
                </div>

                {/* Title */}
                <h3
                  className="font-display text-xl text-text-brand mb-3 relative z-10"
                  style={{ letterSpacing: '0.04em' }}
                >
                  {step.title}
                </h3>

                {/* Description */}
                <p className="font-body text-muted text-sm leading-relaxed relative z-10">
                  {step.desc}
                </p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 5: TESTIMONIALS ──────────────────────────────────────────────────
const TESTIMONIALS = [
  {
    name: 'Marcus T.',
    location: 'London, UK',
    quote:
      'Ordered a custom tee with my brand logo and the print quality was insane. Crisp edges, no fade after washing. MENZ CULTURE is on a different level.',
    rating: 5,
  },
  {
    name: 'Jordan K.',
    location: 'New York, USA',
    quote:
      'The design tool is actually fun to use. I mocked up something at 2am and by day 7 it was on my doorstep looking better than I imagined.',
    rating: 5,
  },
  {
    name: 'Amir S.',
    location: 'Dubai, UAE',
    quote:
      'Premium doesn\'t even cover it. The heavyweight cotton, the packaging, the whole experience — I\'ve placed three orders in a month.',
    rating: 5,
  },
  {
    name: 'Levi R.',
    location: 'Toronto, Canada',
    quote:
      'Got the Obsidian Hoodie and the Phantom Hoodie in the same order. Both fit perfectly. Sizing chart is accurate and the customer service is top tier.',
    rating: 5,
  },
  {
    name: 'Dev P.',
    location: 'Melbourne, Australia',
    quote:
      'Shipped to Australia in 6 days flat. The Gold Rush Tee turned heads at an event — had strangers asking where I got it. Worth every cent.',
    rating: 5,
  },
]

function TestimonialsSection() {
  const constraintsRef = useRef(null)

  const { ref: titleRef, controls: titleControls, variants: titleVariants } =
    useScrollReveal({ y: 40, duration: 0.6 })

  return (
    <section className="section-padding bg-brand overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        {/* Title */}
        <motion.div
          ref={titleRef}
          variants={titleVariants}
          initial="hidden"
          animate={titleControls}
          className="text-center mb-12"
        >
          <h2
            className="font-display text-text-brand"
            style={{ fontSize: 'clamp(2.5rem,6vw,4rem)', letterSpacing: '0.05em' }}
          >
            WHAT THEY SAY
          </h2>
        </motion.div>
      </div>

      {/* Drag-scroll carousel */}
      <div ref={constraintsRef} className="overflow-hidden px-6 max-w-7xl mx-auto">
        <motion.div
          drag="x"
          dragConstraints={constraintsRef}
          dragElastic={0.05}
          className="flex gap-6 cursor-grab active:cursor-grabbing"
          style={{ width: 'max-content' }}
        >
          {TESTIMONIALS.map((t, i) => (
            <div
              key={i}
              className="bg-card border border-border-brand p-6 flex-shrink-0 select-none"
              style={{ minWidth: '380px', maxWidth: '380px' }}
            >
              {/* Stars */}
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: t.rating }).map((_, si) => (
                  <GoldStar key={si} />
                ))}
              </div>

              {/* Quote */}
              <p className="font-accent italic text-text-brand leading-relaxed mb-5 text-base">
                "{t.quote}"
              </p>

              {/* Name + location */}
              <div>
                <p className="font-body font-semibold text-text-brand text-sm">
                  {t.name}
                </p>
                <p className="font-body text-muted text-sm">{t.location}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// ─── SECTION 6: GALLERY GRID ──────────────────────────────────────────────────
const GALLERY_IMAGES = [
  'https://images.unsplash.com/photo-1523398002811-999ca8dec234',
  'https://images.unsplash.com/photo-1529720317453-c8da503f2051',
  'https://images.unsplash.com/photo-1516826957135-700dedea698c',
  'https://images.unsplash.com/photo-1488161628813-04466f872be2',
  'https://images.unsplash.com/photo-1503341504253-dff4815485f1',
  'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d',
  'https://images.unsplash.com/photo-1617196034183-421b4040ed20',
  'https://images.unsplash.com/photo-1583744946564-b52ac1c389c8',
]

function GallerySection() {
  const { ref: titleRef, controls: titleControls, variants: titleVariants } =
    useScrollReveal({ y: 40, duration: 0.6 })

  return (
    <section className="section-padding bg-surface">
      <div className="max-w-7xl mx-auto px-6">
        {/* Title */}
        <motion.div
          ref={titleRef}
          variants={titleVariants}
          initial="hidden"
          animate={titleControls}
          className="text-center mb-12"
        >
          <h2
            className="font-display text-text-brand"
            style={{ fontSize: 'clamp(2.5rem,6vw,4rem)', letterSpacing: '0.05em' }}
          >
            THE CULTURE
          </h2>
          <p className="font-body text-muted mt-2 text-base tracking-wide">
            Real people. Real streets. Real culture.
          </p>
        </motion.div>

        {/* Masonry grid */}
        <div className="masonry">
          {GALLERY_IMAGES.map((url, i) => (
            <div
              key={i}
              className="relative overflow-hidden group mb-4 break-inside-avoid"
            >
              <img
                src={`${url}?w=600&q=80`}
                alt={`The Culture ${i + 1}`}
                className="object-cover w-full block"
                loading="lazy"
              />
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <Link
                  to="/collection"
                  className="font-display text-gold tracking-widest text-sm hover:text-gold-light transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  SHOP THIS LOOK →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <main className="bg-brand min-h-screen">
      {/* Section 1: Hero */}
      <HeroSection />

      {/* Section 2: Marquee Strip */}
      <MarqueeStrip />

      {/* Section 3: Featured Products */}
      <FeaturedProductsSection />

      {/* Section 4: How It Works */}
      <HowItWorksSection />

      {/* Section 5: Testimonials */}
      <TestimonialsSection />

      {/* Section 6: Gallery Grid */}
      <GallerySection />
    </main>
  )
}
