import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import HotelDetail from './pages/HotelDetail'
import Booking from './pages/Booking'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'
import TripPlanner from './pages/TripPlanner'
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
        <Route path="/trip-planner" element={<TripPlanner />} />
        <Route path="/split/:bookingId" element={<SplitBooking />} />
      </Routes>
    </>
  )
}
export default App
