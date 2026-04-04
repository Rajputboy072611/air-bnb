import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout')
    } catch (err) {
      // token expired ho toh bhi logout kar do
      console.log('Logout API failed, clearing locally')
    }
    logout()
    navigate('/login')
  }

  return (
    <nav style={{ display:'flex', justifyContent:'space-between', padding:'1rem 2rem', background:'#ff385c', color:'white' }}>
      <Link to="/" style={{ color:'white', fontWeight:'bold', fontSize:'1.5rem', textDecoration:'none' }}>🏠 StayEase</Link>
      <div style={{ display:'flex', gap:'1rem', alignItems:'center' }}>
        <Link to="/trip-planner" style={{ color:'white', fontWeight:'600' }}>🤖 Trip Planner</Link>
        {user ? (
          <>
            <span>Hi, {user.name}</span>
            <Link to="/profile" style={{ color:'white' }}>My Bookings</Link>
            {user.role === 'ADMIN' && <Link to="/admin" style={{ color:'white' }}>Admin</Link>}
            <button onClick={handleLogout} style={{ background:'white', color:'#ff385c', border:'none', padding:'0.5rem 1rem', borderRadius:'8px', cursor:'pointer' }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color:'white' }}>Login</Link>
            <Link to="/signup" style={{ background:'white', padding:'0.5rem 1rem', borderRadius:'8px', color:'#ff385c', textDecoration:'none' }}>Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  )
}
