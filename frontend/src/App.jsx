import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Listings from './pages/Listings'
import ListingDetail from './pages/ListingDetail'
import Orders from './pages/Orders'
import Pay from './pages/Pay'
import MyListings from './pages/MyListings'
import AddListing from './pages/AddListing'
import AdminDashboard from './pages/AdminDashboard'
import EditListing from './pages/EditListing'
import HowItWorks from './pages/HowItWorks'


function App() {
  return (
    <>
      <Header />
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
      <Footer />
    </>
  )
}

export default App