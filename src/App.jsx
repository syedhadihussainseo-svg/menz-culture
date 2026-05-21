import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import CustomCursor from './components/CustomCursor'
import { isFirstVisit } from './utils/helpers'

// Code-split all pages
const Home = lazy(() => import('./pages/Home'))
const Collection = lazy(() => import('./pages/Collection'))
const DesignTool = lazy(() => import('./pages/DesignTool'))
const ProductPage = lazy(() => import('./pages/ProductPage'))
const Checkout = lazy(() => import('./pages/Checkout'))

// Page loader
function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-label="Loading">
      <div className="loader-text gold-shimmer">MENZ CULTURE</div>
    </div>
  )
}

// Initial site loader (first visit only)
function SiteLoader({ onComplete }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 1800)
    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[99998] bg-bg-brand flex flex-col items-center justify-center"
        style={{ animation: 'fade-in 0.3s ease' }}
      >
        <div className="loader-text gold-shimmer mb-4">MENZ CULTURE</div>
        <div className="w-48 h-px bg-border-brand overflow-hidden mt-4">
          <div
            className="h-full bg-gold"
            style={{ animation: 'loading-shimmer 1.5s ease forwards', position: 'relative' }}
          />
        </div>
      </div>
    </AnimatePresence>
  )
}

// Wrapper that provides location for AnimatePresence
function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <Suspense fallback={<PageLoader />}>
              <Home />
            </Suspense>
          }
        />
        <Route
          path="/collection"
          element={
            <Suspense fallback={<PageLoader />}>
              <Collection />
            </Suspense>
          }
        />
        <Route
          path="/design-tool"
          element={
            <Suspense fallback={<PageLoader />}>
              <DesignTool />
            </Suspense>
          }
        />
        <Route
          path="/product/:id"
          element={
            <Suspense fallback={<PageLoader />}>
              <ProductPage />
            </Suspense>
          }
        />
        <Route
          path="/checkout"
          element={
            <Suspense fallback={<PageLoader />}>
              <Checkout />
            </Suspense>
          }
        />
      </Routes>
    </AnimatePresence>
  )
}

// Layout wrapper — hides footer on design-tool and checkout
function Layout() {
  const location = useLocation()
  const hideFooter = ['/design-tool', '/checkout'].includes(location.pathname)

  return (
    <div className="flex flex-col min-h-screen bg-bg-brand">
      <Navbar />
      <main className="flex-1 pt-[64px]">
        <AnimatedRoutes />
      </main>
      {!hideFooter && <Footer />}
      <CartDrawer />
    </div>
  )
}

export default function App() {
  const [showLoader, setShowLoader] = useState(() => isFirstVisit())

  return (
    <>
      <CustomCursor />
      {showLoader && <SiteLoader onComplete={() => setShowLoader(false)} />}
      {!showLoader && (
        <BrowserRouter>
          <Layout />
        </BrowserRouter>
      )}
    </>
  )
}
