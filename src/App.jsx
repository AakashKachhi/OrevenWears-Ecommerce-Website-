import { createBrowserRouter, RouterProvider } from 'react-router'
import { Toaster } from 'react-hot-toast'
import { lazy, Suspense } from 'react'

// Layouts
import CustomerLayout from './components/layout/CustomerLayout'

// Loading fallback
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-white">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-2 border-surface-darker border-t-accent rounded-full animate-spin" />
      <p className="text-text-secondary font-body text-sm tracking-wider uppercase">Loading...</p>
    </div>
  </div>
)

// Lazy-loaded Customer Pages
const Home = lazy(() => import('./pages/customer/Home'))
const Shop = lazy(() => import('./pages/customer/Shop'))
const ProductDetail = lazy(() => import('./pages/customer/ProductDetail'))
const Cart = lazy(() => import('./pages/customer/Cart'))
const Checkout = lazy(() => import('./pages/customer/Checkout'))
const TrackOrder = lazy(() => import('./pages/customer/TrackOrder'))
const About = lazy(() => import('./pages/customer/About'))
const Privacy = lazy(() => import('./pages/customer/Privacy'))
const Terms = lazy(() => import('./pages/customer/Terms'))
const NotFound = lazy(() => import('./pages/customer/NotFound'))

// Lazy-loaded Admin Pages
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const AdminLayout = lazy(() => import('./components/layout/AdminLayout'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const Products = lazy(() => import('./pages/admin/Products'))
const Categories = lazy(() => import('./pages/admin/Categories'))
const Orders = lazy(() => import('./pages/admin/Orders'))
const Coupons = lazy(() => import('./pages/admin/Coupons'))
const MediaLibrary = lazy(() => import('./pages/admin/MediaLibrary'))
const WhatsAppSettings = lazy(() => import('./pages/admin/WhatsAppSettings'))
const PaymentSettings = lazy(() => import('./pages/admin/PaymentSettings'))
const SEOManager = lazy(() => import('./pages/admin/SEOManager'))
const Customers = lazy(() => import('./pages/admin/Customers'))
const SiteSettings = lazy(() => import('./pages/admin/SiteSettings'))
const AdminProfile = lazy(() => import('./pages/admin/AdminProfile'))

const router = createBrowserRouter([
  {
    // Customer-facing routes
    path: '/',
    element: (
      <Suspense fallback={<PageLoader />}>
        <CustomerLayout />
      </Suspense>
    ),
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<PageLoader />}>
            <Home />
          </Suspense>
        ),
      },
      {
        path: 'shop',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Shop />
          </Suspense>
        ),
      },
      {
        path: 'product/:slug',
        element: (
          <Suspense fallback={<PageLoader />}>
            <ProductDetail />
          </Suspense>
        ),
      },
      {
        path: 'cart',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Cart />
          </Suspense>
        ),
      },
      {
        path: 'checkout',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Checkout />
          </Suspense>
        ),
      },
      {
        path: 'track-order',
        element: (
          <Suspense fallback={<PageLoader />}>
            <TrackOrder />
          </Suspense>
        ),
      },
      {
        path: 'about',
        element: (
          <Suspense fallback={<PageLoader />}>
            <About />
          </Suspense>
        ),
      },
      {
        path: 'privacy',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Privacy />
          </Suspense>
        ),
      },
      {
        path: 'terms',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Terms />
          </Suspense>
        ),
      },
      {
        path: '*',
        element: (
          <Suspense fallback={<PageLoader />}>
            <NotFound />
          </Suspense>
        ),
      },
    ],
  },
  {
    // Admin login (no layout)
    path: '/admin/login',
    element: (
      <Suspense fallback={<PageLoader />}>
        <AdminLogin />
      </Suspense>
    ),
  },
  {
    // Admin dashboard routes
    path: '/admin',
    element: (
      <Suspense fallback={<PageLoader />}>
        <AdminLayout />
      </Suspense>
    ),
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<PageLoader />}>
            <Dashboard />
          </Suspense>
        ),
      },
      {
        path: 'products',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Products />
          </Suspense>
        ),
      },
      {
        path: 'categories',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Categories />
          </Suspense>
        ),
      },
      {
        path: 'orders',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Orders />
          </Suspense>
        ),
      },
      {
        path: 'coupons',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Coupons />
          </Suspense>
        ),
      },
      {
        path: 'customers',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Customers />
          </Suspense>
        ),
      },
      {
        path: 'media',
        element: (
          <Suspense fallback={<PageLoader />}>
            <MediaLibrary />
          </Suspense>
        ),
      },
      {
        path: 'whatsapp',
        element: (
          <Suspense fallback={<PageLoader />}>
            <WhatsAppSettings />
          </Suspense>
        ),
      },
      {
        path: 'payments',
        element: (
          <Suspense fallback={<PageLoader />}>
            <PaymentSettings />
          </Suspense>
        ),
      },
      {
        path: 'seo',
        element: (
          <Suspense fallback={<PageLoader />}>
            <SEOManager />
          </Suspense>
        ),
      },
      {
        path: 'settings',
        element: (
          <Suspense fallback={<PageLoader />}>
            <SiteSettings />
          </Suspense>
        ),
      },
      {
        path: 'profile',
        element: (
          <Suspense fallback={<PageLoader />}>
            <AdminProfile />
          </Suspense>
        ),
      },
    ],
  },
])

function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1a1a1a',
            color: '#fff',
            borderRadius: '8px',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          },
          success: {
            iconTheme: {
              primary: '#C9A96E',
              secondary: '#fff',
            },
          },
        }}
      />
    </>
  )
}

export default App
