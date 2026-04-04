import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav style={{ display:'flex', justifyContent:'space-between', padding:'1rem 2rem', background:'#ff385c', color:'white', position:'sticky', top:0, zIndex:1000, boxShadow:'0 2px 10px rgba(0,0,0,0.1)' }}>
      <div style={{ display:'flex', gap:'1rem', alignItems:'center' }}>
        <button onClick={() => navigate(-1)} style={{ background:'rgba(255,255,255,0.2)', color:'white', border:'none', padding:'0.4rem 0.8rem', borderRadius:'8px', cursor:'pointer', fontWeight:'600' }}>← Back</button>
        <Link to="/" style={{ color:'white', fontWeight:'bold', fontSize:'1.5rem', textDecoration:'none' }}>🏠 StayEase</Link>
      </div>
      <div style={{ display:'flex', gap:'1rem', alignItems:'center', flexWrap:'wrap' }}>
        <Link to="/ai-guide" style={{ color:'white', textDecoration:'none', fontWeight:'600' }}>🤖 AI Guide</Link>
        {user ? (
          <>
            <Link to="/loyalty" style={{ color:'white', textDecoration:'none', fontWeight:'600' }}>⭐ Rewards</Link>
            <span style={{ color:'white', fontSize:'0.9rem' }}>Hi, {user.name}</span>
            <Link to="/profile" style={{ color:'white', textDecoration:'none' }}>My Bookings</Link>
            {user.role === 'ADMIN' && (
              <>
                <Link to="/admin" style={{ color:'white', textDecoration:'none' }}>Admin</Link>
                <Link to="/analytics" style={{ color:'white', textDecoration:'none', background:'rgba(255,255,255,0.2)', padding:'0.4rem 0.8rem', borderRadius:'8px' }}>📊 Analytics</Link>
              </>
            )}
            <button onClick={handleLogout} style={{ background:'white', color:'#ff385c', border:'none', padding:'0.5rem 1rem', borderRadius:'8px', cursor:'pointer', fontWeight:'600' }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color:'white', textDecoration:'none' }}>Login</Link>
            <Link to="/signup" style={{ background:'white', padding:'0.5rem 1rem', borderRadius:'8px', color:'#ff385c', textDecoration:'none', fontWeight:'600' }}>Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  )
}
