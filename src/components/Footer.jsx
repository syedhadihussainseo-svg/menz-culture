import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, AtSign, Play } from 'lucide-react'

// Social icon placeholders (lucide-react doesn't ship brand icons)
const Instagram = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
  </svg>
)
const Twitter = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
)
const Youtube = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
)
import { subscribeNewsletter } from '../api/index.js'

const SHOP_LINKS = [
  { label: 'Collection', to: '/collection' },
  { label: 'Design Tool', to: '/design-tool' },
  { label: 'New Arrivals', to: '/collection?sort=newest' },
  { label: 'Best Sellers', to: '/collection?sort=best-selling' },
]

const HELP_LINKS = [
  { label: 'Shipping & Delivery', to: '/shipping' },
  { label: 'Returns', to: '/returns' },
  { label: 'Size Guide', to: '/size-guide' },
  { label: 'Contact Us', to: '/contact' },
]

const SOCIAL_LINKS = [
  { Icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
  { Icon: Twitter, label: 'Twitter / X', href: 'https://twitter.com' },
  { Icon: Youtube, label: 'YouTube', href: 'https://youtube.com' },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // 'idle' | 'loading' | 'success' | 'error'

  const handleSubscribe = async (e) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) return
    setStatus('loading')
    try {
      await subscribeNewsletter(trimmed)
      setStatus('success')
      setEmail('')
    } catch {
      setStatus('error')
    }
  }

  return (
    <footer
      style={{
        backgroundColor: '#060606',
        borderTop: '1px solid #C9A84C',
      }}
      className="w-full"
    >
      {/* ── Main grid ── */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* ── Col 1: Brand ── */}
          <div className="flex flex-col gap-5">
            <div>
              <p className="font-display text-text-brand text-3xl tracking-widest leading-none">
                MENZ CULTURE
              </p>
              <p className="font-accent italic text-muted text-sm mt-2 leading-relaxed">
                Design your legacy.
              </p>
            </div>

            {/* Social icons */}
            <div className="flex gap-4 mt-1">
              {SOCIAL_LINKS.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="text-muted hover:text-gold transition-colors duration-200"
                >
                  <Icon size={20} strokeWidth={1.5} />
                </a>
              ))}
            </div>
          </div>

          {/* ── Col 2: Shop ── */}
          <div>
            <p className="font-display text-gold tracking-widest text-lg mb-5">
              SHOP
            </p>
            <ul className="flex flex-col gap-3">
              {SHOP_LINKS.map(({ label, to }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="font-body text-muted text-sm hover:text-text-brand transition-colors duration-200"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Col 3: Help ── */}
          <div>
            <p className="font-display text-gold tracking-widest text-lg mb-5">
              HELP
            </p>
            <ul className="flex flex-col gap-3">
              {HELP_LINKS.map(({ label, to }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="font-body text-muted text-sm hover:text-text-brand transition-colors duration-200"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Col 4: Newsletter ── */}
          <div>
            <p className="font-display text-gold tracking-widest text-lg mb-2">
              JOIN THE CULTURE
            </p>
            <p className="font-body text-muted text-sm mb-5 leading-relaxed">
              Exclusive drops, early access, and culture — straight to your inbox.
            </p>

            {status === 'success' ? (
              <p className="font-body text-sm text-gold border border-gold/30 bg-gold/5 px-4 py-3 rounded-sm">
                Welcome to the culture
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col gap-3" noValidate>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  disabled={status === 'loading'}
                  className="
                    w-full bg-[#111111] border border-border-brand text-text-brand
                    font-body text-sm px-4 py-3 rounded-sm placeholder:text-muted
                    focus:outline-none focus:border-gold transition-colors duration-200
                    disabled:opacity-50
                  "
                  aria-label="Email address"
                />
                {status === 'error' && (
                  <p className="font-body text-xs text-red-brand">
                    Something went wrong. Please try again.
                  </p>
                )}
                <button
                  type="submit"
                  disabled={status === 'loading' || !email.trim()}
                  className="
                    w-full bg-gold text-[#080808] font-display tracking-widest text-sm
                    py-3 hover:brightness-110 transition-all duration-200
                    disabled:opacity-40 disabled:cursor-not-allowed rounded-sm
                  "
                >
                  {status === 'loading' ? 'JOINING...' : 'JOIN'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="border-t border-border-brand">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-body text-muted text-xs">
            © 2025 MENZ CULTURE. All rights reserved.
          </p>

          {/* Payment icons */}
          <div className="flex items-center gap-4">
            {['VISA', 'MASTERCARD', 'PAYPAL'].map((method) => (
              <span
                key={method}
                className="font-display text-muted text-xs tracking-widest"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
