import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import HotelDetail from './pages/HotelDetail'
import Booking from './pages/Booking'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'
import AnalyticsDashboard from './pages/AnalyticsDashboard'
import AIGuide from './pages/AIGuide'
import TripPlanner from './pages/TripPlanner'
import LoyaltyPoints from './pages/LoyaltyPoints'
import SplitBooking from './pages/SplitBooking'

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/hotels/:id" element={<HotelDetail />} />
        <Route path="/booking/:roomId" element={<Booking />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/analytics" element={<AnalyticsDashboard />} />
        <Route path="/ai-guide" element={<AIGuide />} />
        <Route path="/trip-planner" element={<TripPlanner />} />
        <Route path="/loyalty" element={<LoyaltyPoints />} />
        <Route path="/split/:bookingId" element={<SplitBooking />} />
        <Route path="/split-booking" element={<SplitBooking />} />
      </Routes>
    </>
  )
}

export default App
