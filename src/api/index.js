// TODO: Replace base URL with environment variable for production
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

const request = async (endpoint, options = {}) => {
  // TODO: Add auth token headers when backend auth is implemented
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) throw new Error(`API error: ${res.status}`)
  return res.json()
}

// ─── Products ────────────────────────────────────────────
// TODO: Connect to real product catalog endpoint
export const fetchProducts = async (params = {}) => {
  const { products } = await import('../data/products.js')
  let result = [...products]
  if (params.category && params.category !== 'all') {
    result = result.filter(p => p.category === params.category)
  }
  if (params.sort === 'price-asc') result.sort((a, b) => a.price - b.price)
  if (params.sort === 'price-desc') result.sort((a, b) => b.price - a.price)
  if (params.sort === 'newest') result.sort((a, b) => b.isNew - a.isNew)
  if (params.sort === 'best-selling') result.sort((a, b) => b.reviewCount - a.reviewCount)
  return result
}

// TODO: Connect to GET /api/products/:id
export const fetchProductById = async (id) => {
  const { getProductById } = await import('../data/products.js')
  const product = getProductById(id)
  if (!product) throw new Error('Product not found')
  return product
}

// TODO: Connect to GET /api/products/featured
export const fetchFeaturedProducts = async () => {
  const { getFeaturedProducts } = await import('../data/products.js')
  return getFeaturedProducts()
}

// ─── Cart ─────────────────────────────────────────────────
// TODO: Connect to POST /api/cart/add when user accounts are live
export const syncCart = async (cartItems) => {
  return { success: true, items: cartItems }
}

// ─── Orders ──────────────────────────────────────────────
// TODO: Connect to POST /api/orders when Stripe integration is complete
export const createOrder = async (orderData) => {
  console.log('[TODO] Create order:', orderData)
  return { orderId: `ORD-${Date.now()}`, status: 'pending' }
}

// TODO: Connect to GET /api/orders/:id for order tracking
export const fetchOrderById = async (orderId) => {
  return { orderId, status: 'processing', estimatedDelivery: '5-7 business days' }
}

// ─── Stripe ──────────────────────────────────────────────
// TODO: Connect to POST /api/payments/create-intent
export const createPaymentIntent = async (amount, currency = 'usd') => {
  return { clientSecret: 'pi_mock_secret', amount, currency }
}

// ─── Designs ─────────────────────────────────────────────
// TODO: Connect to POST /api/designs/save for cloud design storage
export const saveDesign = async (designData) => {
  console.log('[TODO] Save design to cloud:', designData)
  return { designId: `DSN-${Date.now()}`, saved: true }
}

// TODO: Connect to GET /api/designs/user for user's saved designs
export const fetchUserDesigns = async () => {
  return []
}

// ─── Reviews ─────────────────────────────────────────────
// TODO: Connect to GET /api/products/:id/reviews
export const fetchProductReviews = async (productId) => {
  return mockReviews
}

// TODO: Connect to POST /api/products/:id/reviews
export const submitReview = async (productId, reviewData) => {
  console.log('[TODO] Submit review:', productId, reviewData)
  return { success: true, reviewId: Date.now() }
}

// ─── Newsletter ──────────────────────────────────────────
// TODO: Connect to POST /api/newsletter/subscribe (Mailchimp/Klaviyo)
export const subscribeNewsletter = async (email) => {
  console.log('[TODO] Newsletter subscribe:', email)
  return { success: true }
}

// ─── Mock reviews data ────────────────────────────────────
const mockReviews = [
  {
    id: 1,
    name: 'Marcus J.',
    location: 'New York, USA',
    rating: 5,
    date: '2024-11-15',
    text: 'Absolutely elite quality. The drop-shoulder fit is perfect and the fabric weight is exactly what I was looking for. This brand is building something real.',
    verified: true,
    avatar: 'MJ',
  },
  {
    id: 2,
    name: 'Devon K.',
    location: 'London, UK',
    rating: 5,
    date: '2024-11-02',
    text: 'Ordered twice now. The custom design tool is incredibly intuitive — I uploaded my logo and had a proof-ready design in under 10 minutes. Shipping was fast.',
    verified: true,
    avatar: 'DK',
  },
  {
    id: 3,
    name: 'Aiden R.',
    location: 'Toronto, CA',
    rating: 4,
    date: '2024-10-28',
    text: 'Great product overall. The hoodie runs slightly large but that just adds to the oversized look. Color accuracy is spot-on to what I saw on site.',
    verified: true,
    avatar: 'AR',
  },
  {
    id: 4,
    name: 'Jabari M.',
    location: 'Atlanta, USA',
    rating: 5,
    date: '2024-10-14',
    text: 'The heavyweight cotton hits different. Wore it to an event and got stopped multiple times asking about the brand. MENZ CULTURE is that next level.',
    verified: false,
    avatar: 'JM',
  },
  {
    id: 5,
    name: 'Finn O.',
    location: 'Dublin, IE',
    rating: 5,
    date: '2024-09-30',
    text: 'Packaging alone is worth a mention — matte black box, tissue paper, gold seal. These guys take every touchpoint seriously. The tee itself? Immaculate.',
    verified: true,
    avatar: 'FO',
  },
  {
    id: 6,
    name: 'Kofi A.',
    location: 'Accra, GH',
    rating: 4,
    date: '2024-09-12',
    text: 'International shipping was smooth and well-tracked. The product is premium — thicker than most brands at this price point. Will be ordering the hoodie next.',
    verified: true,
    avatar: 'KA',
  },
]
