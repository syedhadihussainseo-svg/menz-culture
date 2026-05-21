# MENZ CULTURE

> Dark-luxury custom print-on-demand streetwear. Design your legacy.

## Tech Stack

- **React 18** — functional components + hooks
- **Vite** — lightning-fast dev/build
- **TailwindCSS** — utility-first with custom brand tokens
- **Framer Motion** — all page transitions, scroll reveals, micro-interactions
- **React Router v6** — client-side routing with lazy-loaded pages
- **Zustand** — cart state, design tool state, wishlist
- **Konva / React-Konva** — interactive canvas in the design tool
- **React Dropzone** — artwork upload with drag and drop
- **Lucide React** — icon library

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Project Structure

```
src/
├── components/       # Navbar, CartDrawer, ProductCard, Footer, etc.
├── pages/            # Home, Collection, DesignTool, ProductPage, Checkout
├── store/            # Zustand: cartStore, designStore
├── hooks/            # useScrollReveal, useCustomCursor
├── api/              # Stubbed API layer ready for backend connection
├── data/             # Mock product catalog (12 products)
└── utils/            # formatPrice, helpers
```

## Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| VITE_API_BASE_URL | Backend API base URL |
| VITE_STRIPE_PUBLISHABLE_KEY | Stripe publishable key |
| VITE_UNSPLASH_ACCESS_KEY | Unsplash API key |

## Pages

| Route | Page |
|---|---|
| / | Home — cinematic hero, featured drops, how-it-works |
| /collection | Full product grid with filters + sort |
| /design-tool | Konva canvas design studio |
| /product/:id | Product detail with gallery, reviews, accordion |
| /checkout | 3-step checkout (Contact → Shipping → Payment) |

## TODO — Backend Integration

All API calls are stubbed in `src/api/index.js`. Search for `// TODO:` to find integration points:

- POST /api/orders — create order (Stripe)
- POST /api/payments/create-intent — Stripe Payment Intent
- POST /api/newsletter/subscribe — Mailchimp/Klaviyo
- POST /api/designs/save — cloud design storage
- GET /api/products — real product catalog

## Design System

| Token | Value | Tailwind |
|---|---|---|
| Background | #080808 | bg-bg-brand |
| Surface | #111111 | bg-surface |
| Card | #161616 | bg-card |
| Gold | #C9A84C | text-gold / bg-gold |
| Red | #E63946 | bg-red-brand |
| Text | #F0EDE8 | text-text-brand |

## Fonts

- **Bebas Neue** — display headings (font-display)
- **DM Sans** — body copy (font-body)
- **Playfair Display** — accent / testimonials (font-accent)
