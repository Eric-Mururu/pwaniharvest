import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
const Home = lazy(() => import('./pages/Home'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const Listings = lazy(() => import('./pages/Listings'))
const ListingDetail = lazy(() => import('./pages/ListingDetail'))
const Orders = lazy(() => import('./pages/Orders'))
const Pay = lazy(() => import('./pages/Pay'))
const MyListings = lazy(() => import('./pages/MyListings'))
const AddListing = lazy(() => import('./pages/AddListing'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const EditListing = lazy(() => import('./pages/EditListing'))
const HowItWorks = lazy(() => import('./pages/HowItWorks'))

function ScrollToTop() {
  const { pathname, search } = useLocation()

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'auto',
    })

    return () => {
      window.history.scrollRestoration = previousRestoration
    }
  }, [pathname, search])

  return null
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <Suspense fallback={<div className="page-loading" aria-label="Loading page" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/listings" element={<Listings />} />
          <Route path="/listings/:id" element={<ListingDetail />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/pay/:orderId" element={<Pay />} />
          <Route path="/my-listings" element={<MyListings />} />
          <Route path="/my-listings/new" element={<AddListing />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/my-listings/:id/edit" element={<EditListing />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
        </Routes>
      </Suspense>
      <Footer />
    </>
  )
}

export default App