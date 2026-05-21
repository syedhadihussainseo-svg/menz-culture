import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { Check, ChevronRight, Lock, CreditCard, Package } from 'lucide-react'
import useCartStore from '../store/cartStore'
import PageTransition from '../components/PageTransition'
import { formatPrice } from '../utils/helpers'
import { createOrder } from '../api/index'

// ─── Constants ────────────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: 'Contact' },
  { id: 2, label: 'Shipping' },
  { id: 3, label: 'Payment' },
]

const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'CA', name: 'Canada' },
  { code: 'AU', name: 'Australia' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'IT', name: 'Italy' },
  { code: 'ES', name: 'Spain' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'SE', name: 'Sweden' },
  { code: 'NO', name: 'Norway' },
  { code: 'DK', name: 'Denmark' },
  { code: 'JP', name: 'Japan' },
  { code: 'SG', name: 'Singapore' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'NG', name: 'Nigeria' },
  { code: 'GH', name: 'Ghana' },
  { code: 'ZA', name: 'South Africa' },
  { code: 'IE', name: 'Ireland' },
  { code: 'NZ', name: 'New Zealand' },
]

const SHIPPING_THRESHOLD = 75
const SHIPPING_COST = 9.99
const TAX_RATE = 0.1

// ─── Shared Input Style ───────────────────────────────────────────────────────

const inputClass =
  'w-full bg-card border border-border-brand rounded-none py-3 px-4 font-body text-text-brand placeholder-muted focus:outline-none focus:border-gold transition-colors duration-200 text-sm'

const labelClass = 'block font-body text-xs text-muted uppercase tracking-widest mb-1.5'

// ─── Step Variants ────────────────────────────────────────────────────────────

const stepVariants = {
  initial: { x: 50, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: -50, opacity: 0 },
}

const stepTransition = { duration: 0.3, ease: 'easeInOut' }

// ─── Progress Bar ─────────────────────────────────────────────────────────────

function ProgressBar({ currentStep }) {
  return (
    <div className="flex items-center mb-10">
      {STEPS.map((step, index) => {
        const isCompleted = currentStep > step.id
        const isActive = currentStep === step.id
        return (
          <div key={step.id} className="flex items-center flex-1 last:flex-none">
            {/* Step circle */}
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  isCompleted
                    ? 'bg-gold border-gold'
                    : isActive
                    ? 'bg-transparent border-gold'
                    : 'bg-transparent border-border-brand'
                }`}
              >
                {isCompleted ? (
                  <Check size={14} className="text-bg-brand" strokeWidth={3} />
                ) : (
                  <span
                    className={`font-display text-sm ${
                      isActive ? 'text-gold' : 'text-muted'
                    }`}
                  >
                    {step.id}
                  </span>
                )}
              </div>
              <span
                className={`font-body text-xs mt-1.5 tracking-wide ${
                  isActive || isCompleted ? 'text-text-brand' : 'text-muted'
                }`}
              >
                {step.label}
              </span>
            </div>

            {/* Connector line */}
            {index < STEPS.length - 1 && (
              <div className="flex-1 h-px bg-border-brand mx-2 mb-4 relative overflow-hidden">
                <motion.div
                  className="absolute inset-y-0 left-0 bg-gold h-full"
                  initial={{ width: '0%' }}
                  animate={{ width: currentStep > step.id ? '100%' : '0%' }}
                  transition={{ duration: 0.4, ease: 'easeInOut' }}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Step 1: Contact ──────────────────────────────────────────────────────────

function StepContact({ data, onChange, onNext }) {
  const [guestMode, setGuestMode] = useState(true)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const errs = {}
    if (!data.email || !data.email.trim()) {
      errs.email = 'Please enter your email address'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errs.email = 'Please enter a valid email address'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleNext = () => {
    if (validate()) onNext()
  }

  return (
    <motion.div
      key="step-contact"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={stepTransition}
    >
      <h2 className="font-display text-xl tracking-widest text-text-brand mb-6">
        CONTACT INFORMATION
      </h2>

      {/* Guest / Sign In toggle */}
      <div className="flex gap-6 mb-6">
        <button
          type="button"
          onClick={() => setGuestMode(true)}
          className={`font-body text-sm tracking-wide transition-colors duration-200 ${
            guestMode ? 'text-gold' : 'text-muted hover:text-text-brand'
          }`}
        >
          Continue as Guest
        </button>
        <span className="text-border-brand">|</span>
        <button
          type="button"
          onClick={() => setGuestMode(false)}
          className={`font-body text-sm tracking-wide transition-colors duration-200 ${
            !guestMode ? 'text-gold' : 'text-muted hover:text-text-brand'
          }`}
        >
          Sign In
        </button>
      </div>

      {!guestMode && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-4 p-4 bg-surface border border-border-brand"
        >
          <p className="font-body text-sm text-muted">
            {/* TODO: Replace with real sign-in flow when auth is implemented */}
            Sign-in functionality coming soon. Please continue as guest.
          </p>
        </motion.div>
      )}

      {/* Email field */}
      <div className="mb-6">
        <label className={labelClass}>Email Address</label>
        <input
          type="email"
          placeholder="your@email.com"
          value={data.email}
          onChange={(e) => onChange('email', e.target.value)}
          className={`${inputClass} ${errors.email ? 'border-red-brand' : ''}`}
          autoComplete="email"
        />
        <AnimatePresence>
          {errors.email && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="font-body text-xs text-red-brand mt-1.5"
            >
              {errors.email}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Subscribe checkbox */}
      <label className="flex items-center gap-3 mb-8 cursor-pointer group">
        <input
          type="checkbox"
          checked={data.subscribe}
          onChange={(e) => onChange('subscribe', e.target.checked)}
          className="w-4 h-4 accent-gold"
        />
        <span className="font-body text-sm text-muted group-hover:text-text-brand transition-colors duration-200">
          Keep me updated on exclusive drops and new arrivals
        </span>
      </label>

      <button
        type="button"
        onClick={handleNext}
        className="w-full bg-gold text-bg-brand font-display tracking-widest py-4 text-lg hover:bg-gold-light transition-colors duration-200"
      >
        CONTINUE TO SHIPPING
      </button>
    </motion.div>
  )
}

// ─── Step 2: Shipping ─────────────────────────────────────────────────────────

function StepShipping({ data, onChange, onNext, onBack }) {
  const [errors, setErrors] = useState({})

  const validate = () => {
    const required = ['firstName', 'lastName', 'address1', 'city', 'country', 'postal', 'phone']
    const errs = {}
    required.forEach((field) => {
      if (!data[field] || !data[field].trim()) {
        const labels = {
          firstName: 'First name',
          lastName: 'Last name',
          address1: 'Address',
          city: 'City',
          country: 'Country',
          postal: 'Postal code',
          phone: 'Phone number',
        }
        errs[field] = `${labels[field]} is required`
      }
    })
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleNext = () => {
    if (validate()) onNext()
  }

  const fieldProps = (name, placeholder, type = 'text', autoComplete = '') => ({
    type,
    placeholder,
    value: data[name] || '',
    onChange: (e) => onChange(name, e.target.value),
    className: `${inputClass} ${errors[name] ? 'border-red-brand' : ''}`,
    autoComplete,
  })

  return (
    <motion.div
      key="step-shipping"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={stepTransition}
    >
      <h2 className="font-display text-xl tracking-widest text-text-brand mb-6">
        SHIPPING INFORMATION
      </h2>

      <div className="space-y-4">
        {/* First + Last name */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>First Name</label>
            <input {...fieldProps('firstName', 'John', 'text', 'given-name')} />
            {errors.firstName && (
              <p className="font-body text-xs text-red-brand mt-1">{errors.firstName}</p>
            )}
          </div>
          <div>
            <label className={labelClass}>Last Name</label>
            <input {...fieldProps('lastName', 'Doe', 'text', 'family-name')} />
            {errors.lastName && (
              <p className="font-body text-xs text-red-brand mt-1">{errors.lastName}</p>
            )}
          </div>
        </div>

        {/* Address line 1 */}
        <div>
          <label className={labelClass}>Address</label>
          <input {...fieldProps('address1', '123 Main Street', 'text', 'address-line1')} />
          {errors.address1 && (
            <p className="font-body text-xs text-red-brand mt-1">{errors.address1}</p>
          )}
        </div>

        {/* Address line 2 */}
        <div>
          <label className={labelClass}>Apartment, Suite, etc. (optional)</label>
          <input
            type="text"
            placeholder="Apt 4B"
            value={data.address2 || ''}
            onChange={(e) => onChange('address2', e.target.value)}
            className={inputClass}
            autoComplete="address-line2"
          />
        </div>

        {/* City + Country + Postal */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>City</label>
            <input {...fieldProps('city', 'New York', 'text', 'address-level2')} />
            {errors.city && (
              <p className="font-body text-xs text-red-brand mt-1">{errors.city}</p>
            )}
          </div>
          <div>
            <label className={labelClass}>Country</label>
            <select
              value={data.country || ''}
              onChange={(e) => onChange('country', e.target.value)}
              className={`${inputClass} ${errors.country ? 'border-red-brand' : ''} appearance-none cursor-pointer`}
              autoComplete="country"
            >
              <option value="" disabled>
                Select country
              </option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.country && (
              <p className="font-body text-xs text-red-brand mt-1">{errors.country}</p>
            )}
          </div>
          <div>
            <label className={labelClass}>Postal Code</label>
            <input {...fieldProps('postal', '10001', 'text', 'postal-code')} />
            {errors.postal && (
              <p className="font-body text-xs text-red-brand mt-1">{errors.postal}</p>
            )}
          </div>
        </div>

        {/* Phone */}
        <div>
          <label className={labelClass}>Phone Number</label>
          <input {...fieldProps('phone', '+1 (555) 000-0000', 'tel', 'tel')} />
          {errors.phone && (
            <p className="font-body text-xs text-red-brand mt-1">{errors.phone}</p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 space-y-3">
        <button
          type="button"
          onClick={handleNext}
          className="w-full bg-gold text-bg-brand font-display tracking-widest py-4 text-lg hover:bg-gold-light transition-colors duration-200"
        >
          CONTINUE TO PAYMENT
        </button>
        <button
          type="button"
          onClick={onBack}
          className="w-full font-body text-sm text-muted hover:text-text-brand transition-colors duration-200 py-2"
        >
          ← Back to Contact
        </button>
      </div>
    </motion.div>
  )
}

// ─── Step 3: Payment ──────────────────────────────────────────────────────────

function StepPayment({ data, onChange, onSubmit, isLoading, onBack }) {
  const [errors, setErrors] = useState({})

  const formatCardNumber = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 16)
    return digits.replace(/(.{4})/g, '$1 ').trim()
  }

  const formatExpiry = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 4)
    if (digits.length >= 3) {
      return digits.slice(0, 2) + '/' + digits.slice(2)
    }
    return digits
  }

  const validate = () => {
    const errs = {}
    const cardDigits = (data.cardNumber || '').replace(/\s/g, '')
    if (!cardDigits || cardDigits.length < 16) errs.cardNumber = 'Enter a valid 16-digit card number'
    if (!data.expiry || data.expiry.length < 5) errs.expiry = 'Enter a valid expiry date (MM/YY)'
    if (!data.cvc || data.cvc.replace(/\D/g, '').length < 3) errs.cvc = 'Enter a valid CVC'
    if (!data.cardName || !data.cardName.trim()) errs.cardName = 'Cardholder name is required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = () => {
    if (validate()) onSubmit()
  }

  return (
    <motion.div
      key="step-payment"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={stepTransition}
    >
      <h2 className="font-display text-xl tracking-widest text-text-brand mb-4">
        PAYMENT DETAILS
      </h2>

      {/* SSL badge */}
      <div className="flex items-center gap-2 mb-6">
        <Lock size={12} className="text-muted" />
        <span className="font-body text-xs text-muted">Secured by 256-bit SSL encryption</span>
      </div>

      {/* TODO: Replace with Stripe Elements for production */}
      <div className="space-y-4">
        {/* Card number */}
        <div>
          <label className={labelClass}>Card Number</label>
          <div className="relative">
            <input
              type="text"
              placeholder="1234 5678 9012 3456"
              value={data.cardNumber || ''}
              onChange={(e) => onChange('cardNumber', formatCardNumber(e.target.value))}
              className={`${inputClass} pr-12 ${errors.cardNumber ? 'border-red-brand' : ''}`}
              maxLength={19}
              autoComplete="cc-number"
            />
            <CreditCard
              size={16}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
            />
          </div>
          {errors.cardNumber && (
            <p className="font-body text-xs text-red-brand mt-1">{errors.cardNumber}</p>
          )}
        </div>

        {/* Expiry + CVC */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Expiry Date</label>
            <input
              type="text"
              placeholder="MM/YY"
              value={data.expiry || ''}
              onChange={(e) => onChange('expiry', formatExpiry(e.target.value))}
              className={`${inputClass} ${errors.expiry ? 'border-red-brand' : ''}`}
              maxLength={5}
              autoComplete="cc-exp"
            />
            {errors.expiry && (
              <p className="font-body text-xs text-red-brand mt-1">{errors.expiry}</p>
            )}
          </div>
          <div>
            <label className={labelClass}>CVC / CVV</label>
            <input
              type="text"
              placeholder="123"
              value={data.cvc || ''}
              onChange={(e) =>
                onChange('cvc', e.target.value.replace(/\D/g, '').slice(0, 4))
              }
              className={`${inputClass} ${errors.cvc ? 'border-red-brand' : ''}`}
              maxLength={4}
              autoComplete="cc-csc"
            />
            {errors.cvc && (
              <p className="font-body text-xs text-red-brand mt-1">{errors.cvc}</p>
            )}
          </div>
        </div>

        {/* Cardholder name */}
        <div>
          <label className={labelClass}>Cardholder Name</label>
          <input
            type="text"
            placeholder="JOHN DOE"
            value={data.cardName || ''}
            onChange={(e) => onChange('cardName', e.target.value)}
            className={`${inputClass} ${errors.cardName ? 'border-red-brand' : ''}`}
            autoComplete="cc-name"
          />
          {errors.cardName && (
            <p className="font-body text-xs text-red-brand mt-1">{errors.cardName}</p>
          )}
        </div>
      </div>

      {/* Card type logos (decorative) */}
      <div className="flex items-center gap-2 mt-4 mb-8">
        {['VISA', 'MC', 'AMEX', 'DISC'].map((brand) => (
          <span
            key={brand}
            className="font-body text-xs text-muted border border-border-brand px-2 py-0.5"
          >
            {brand}
          </span>
        ))}
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isLoading}
          className="w-full bg-gold text-bg-brand font-display tracking-widest py-4 text-xl hover:bg-gold-light transition-colors duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          {isLoading ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                className="w-5 h-5 border-2 border-bg-brand border-t-transparent rounded-full"
              />
              PROCESSING...
            </>
          ) : (
            <>
              <Lock size={16} />
              PLACE ORDER
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onBack}
          disabled={isLoading}
          className="w-full font-body text-sm text-muted hover:text-text-brand transition-colors duration-200 py-2 disabled:opacity-50"
        >
          ← Back to Shipping
        </button>
      </div>
    </motion.div>
  )
}

// ─── Success State ────────────────────────────────────────────────────────────

function SuccessState({ orderId }) {
  return (
    <motion.div
      key="success"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      {/* Animated checkmark circle */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.5, type: 'spring', stiffness: 200 }}
        className="w-24 h-24 rounded-full border-4 border-gold flex items-center justify-center mb-8"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.4, duration: 0.3, type: 'spring', stiffness: 300 }}
        >
          <Check size={40} className="text-gold" strokeWidth={2.5} />
        </motion.div>
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="font-display text-text-brand mb-2"
        style={{ fontSize: '3rem', lineHeight: 1 }}
      >
        ORDER PLACED!
      </motion.h2>

      {orderId && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="font-body text-xs text-muted tracking-widest uppercase mb-4"
        >
          Order #{orderId}
        </motion.p>
      )}

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.4 }}
        className="font-body text-muted text-sm max-w-sm leading-relaxed mb-10"
      >
        Thank you for your order. You&apos;ll receive a confirmation email shortly with your
        tracking details.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.4 }}
      >
        <Link
          to="/collection"
          className="inline-block bg-gold text-bg-brand font-display tracking-widest px-10 py-4 text-lg hover:bg-gold-light transition-colors duration-200"
        >
          CONTINUE SHOPPING
        </Link>
      </motion.div>
    </motion.div>
  )
}

// ─── Order Summary Sidebar ─────────────────────────────────────────────────────

function OrderSummary({ items }) {
  const [discountOpen, setDiscountOpen] = useState(false)
  const [discountCode, setDiscountCode] = useState('')
  const [discountApplied, setDiscountApplied] = useState(false)

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST
  const tax = subtotal * TAX_RATE
  const total = subtotal + shipping + tax

  const handleApplyDiscount = () => {
    // TODO: Connect to real discount validation API
    if (discountCode.trim()) {
      setDiscountApplied(true)
    }
  }

  return (
    <div className="sticky top-24 bg-card border border-border-brand p-6">
      <h3 className="font-display text-gold tracking-widest text-lg mb-6">ORDER SUMMARY</h3>

      {/* Items list */}
      <div className="space-y-4 mb-6">
        {items.length === 0 ? (
          <p className="font-body text-sm text-muted text-center py-4">Your cart is empty</p>
        ) : (
          items.map((item) => (
            <div key={item.cartId} className="flex gap-3">
              {/* Thumbnail */}
              <div className="w-14 h-14 bg-surface border border-border-brand flex-shrink-0 overflow-hidden">
                {item.images && item.images[0] ? (
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.parentNode.classList.add('flex', 'items-center', 'justify-center')
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package size={18} className="text-muted" />
                  </div>
                )}
              </div>

              {/* Item details */}
              <div className="flex-1 min-w-0">
                <p className="font-body text-sm text-text-brand truncate leading-tight">
                  {item.name}
                </p>
                <div className="flex gap-2 mt-0.5">
                  {item.size && (
                    <span className="font-body text-xs text-muted">Size: {item.size}</span>
                  )}
                  {item.color && (
                    <span className="font-body text-xs text-muted">· {item.color}</span>
                  )}
                </div>
                <p className="font-body text-xs text-muted mt-0.5">Qty: {item.quantity}</p>
              </div>

              {/* Price */}
              <div className="flex-shrink-0 text-right">
                <p className="font-body text-sm text-text-brand">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-border-brand pt-4 mb-4">
        {/* Discount code accordion */}
        <button
          type="button"
          onClick={() => setDiscountOpen((prev) => !prev)}
          className="flex items-center justify-between w-full font-body text-sm text-muted hover:text-text-brand transition-colors duration-200 py-1"
        >
          <span>Discount Code</span>
          <motion.span
            animate={{ rotate: discountOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronRight size={14} />
          </motion.span>
        </button>

        <AnimatePresence>
          {discountOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="flex gap-2 mt-3">
                <input
                  type="text"
                  placeholder="ENTER CODE"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                  className="flex-1 bg-surface border border-border-brand py-2 px-3 font-body text-xs text-text-brand placeholder-muted focus:outline-none focus:border-gold transition-colors duration-200"
                />
                <button
                  type="button"
                  onClick={handleApplyDiscount}
                  className="bg-transparent border border-gold text-gold font-display text-sm tracking-wider px-4 py-2 hover:bg-gold hover:text-bg-brand transition-colors duration-200"
                >
                  APPLY
                </button>
              </div>
              {discountApplied && (
                <p className="font-body text-xs text-gold mt-2">
                  Code applied! (TODO: connect real discount logic)
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Pricing breakdown */}
      <div className="space-y-2 border-t border-border-brand pt-4 mb-4">
        <div className="flex justify-between">
          <span className="font-body text-sm text-muted">Subtotal</span>
          <span className="font-body text-sm text-text-brand">{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-body text-sm text-muted">Shipping</span>
          <span className="font-body text-sm text-text-brand">
            {shipping === 0 ? (
              <span className="text-gold">FREE</span>
            ) : (
              formatPrice(shipping)
            )}
          </span>
        </div>
        {subtotal > 0 && subtotal < SHIPPING_THRESHOLD && (
          <p className="font-body text-xs text-muted">
            Add {formatPrice(SHIPPING_THRESHOLD - subtotal)} more for free shipping
          </p>
        )}
        <div className="flex justify-between">
          <span className="font-body text-sm text-muted">Tax (10%)</span>
          <span className="font-body text-sm text-text-brand">{formatPrice(tax)}</span>
        </div>
      </div>

      {/* Total */}
      <div className="flex justify-between items-center border-t border-border-brand pt-4 mb-6">
        <span className="font-display text-base tracking-widest text-text-brand">TOTAL</span>
        <span className="font-display text-xl text-gold">{formatPrice(total)}</span>
      </div>

      {/* Trust badges */}
      <div className="space-y-2 border-t border-border-brand pt-4">
        {[
          { icon: <Lock size={12} />, text: 'Safe & Secure Checkout' },
          { icon: <Package size={12} />, text: 'Free Returns' },
          { icon: <ChevronRight size={12} className="-rotate-45" />, text: 'Worldwide Shipping' },
        ].map(({ icon, text }) => (
          <div key={text} className="flex items-center gap-2">
            <span className="text-muted">{icon}</span>
            <span className="font-body text-xs text-muted">{text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Main Checkout Page ────────────────────────────────────────────────────────

export default function Checkout() {
  const navigate = useNavigate()
  const { items, clearCart } = useCartStore()

  const [currentStep, setCurrentStep] = useState(1)
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [orderId, setOrderId] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  // ─── Form state ──────────────────────────────────────────
  const [contactData, setContactData] = useState({ email: '', subscribe: false })
  const [shippingData, setShippingData] = useState({
    firstName: '',
    lastName: '',
    address1: '',
    address2: '',
    city: '',
    country: '',
    postal: '',
    phone: '',
  })
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiry: '',
    cvc: '',
    cardName: '',
  })

  const updateContact = (field, value) => setContactData((prev) => ({ ...prev, [field]: value }))
  const updateShipping = (field, value) => setShippingData((prev) => ({ ...prev, [field]: value }))
  const updatePayment = (field, value) => setPaymentData((prev) => ({ ...prev, [field]: value }))

  const handlePlaceOrder = async () => {
    setIsLoading(true)
    try {
      const result = await createOrder({
        contact: contactData,
        shipping: shippingData,
        payment: {
          // Never send raw card data in production — use Stripe token/PaymentMethod ID
          cardLast4: paymentData.cardNumber.replace(/\s/g, '').slice(-4),
          cardName: paymentData.cardName,
        },
        items,
      })
      setOrderId(result.orderId)
      clearCart()
      setOrderSuccess(true)
    } catch (err) {
      console.error('[Checkout] Order failed:', err)
      // TODO: Show user-facing error toast
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-bg-brand pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Page heading */}
          <div className="mb-10">
            <h1 className="font-display text-3xl sm:text-4xl tracking-widest text-text-brand">
              CHECKOUT
            </h1>
            <div className="w-16 h-px bg-gold mt-2" />
          </div>

          <AnimatePresence mode="wait">
            {orderSuccess ? (
              <SuccessState key="success" orderId={orderId} />
            ) : (
              <motion.div
                key="checkout-layout"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col lg:flex-row gap-8 lg:gap-12"
              >
                {/* ─── Left column: form (60%) ─── */}
                <div className="w-full lg:w-[60%]">
                  <ProgressBar currentStep={currentStep} />

                  <AnimatePresence mode="wait">
                    {currentStep === 1 && (
                      <StepContact
                        key="contact"
                        data={contactData}
                        onChange={updateContact}
                        onNext={() => setCurrentStep(2)}
                      />
                    )}
                    {currentStep === 2 && (
                      <StepShipping
                        key="shipping"
                        data={shippingData}
                        onChange={updateShipping}
                        onNext={() => setCurrentStep(3)}
                        onBack={() => setCurrentStep(1)}
                      />
                    )}
                    {currentStep === 3 && (
                      <StepPayment
                        key="payment"
                        data={paymentData}
                        onChange={updatePayment}
                        onSubmit={handlePlaceOrder}
                        isLoading={isLoading}
                        onBack={() => setCurrentStep(2)}
                      />
                    )}
                  </AnimatePresence>
                </div>

                {/* ─── Right column: sidebar (40%) ─── */}
                <div className="w-full lg:w-[40%]">
                  <OrderSummary items={items} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </PageTransition>
  )
}
