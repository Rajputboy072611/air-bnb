import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function Profile() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/profile/bookings').then(res => setBookings(res.data.data))
  }, [])

  const statusColor = { PENDING: '#f59e0b', CONFIRMED: '#10b981', CANCELLED: '#ef4444' }

  return (
    <div style={{ maxWidth:'800px', margin:'2rem auto', padding:'0 1rem' }}>
      <div style={{ background:'linear-gradient(135deg, #ff385c, #bd1e59)', color:'white', padding:'2rem', borderRadius:'16px', marginBottom:'2rem' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
          <div style={{ width:'60px', height:'60px', borderRadius:'50%', background:'rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.5rem', fontWeight:'800' }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 style={{ margin:'0 0 0.3rem' }}>{user?.name}</h2>
            <p style={{ margin:'0', opacity:'0.9' }}>{user?.email} — {user?.role}</p>
          </div>
        </div>
      </div>

      <h2 style={{ color:'#333', marginBottom:'1rem' }}>My Bookings</h2>
      {bookings.length === 0 && <p style={{ color:'#888', textAlign:'center' }}>No bookings yet</p>}

      <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
        {bookings.map(b => (
          <div key={b.id} style={{ border:'1px solid #eee', borderRadius:'16px', padding:'1.5rem', boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin:'0 0 0.3rem', color:'#333' }}>{b.hotel?.name}</h3>
                <p style={{ margin:'0 0 0.3rem', color:'#666', fontSize:'0.9rem' }}>🛏️ {b.room?.name}</p>
                <p style={{ margin:'0 0 0.3rem', color:'#666', fontSize:'0.9rem' }}>📅 {new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}</p>
                <p style={{ margin:'0 0 1rem', color:'#ff385c', fontWeight:'bold' }}>₹{b.totalPrice?.toLocaleString()}</p>
                <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
                  <button
                    onClick={() => navigate(`/split/${b.id}`)}
                    style={{ padding:'8px 16px', background:'linear-gradient(135deg, #f093fb, #f5576c)', color:'white', border:'none', borderRadius:'20px', cursor:'pointer', fontSize:'0.85rem', fontWeight:'700' }}>
                    👥 Split Booking
                  </button>
                  <button
                    onClick={() => navigate(`/hotels/${b.hotelId}`)}
                    style={{ padding:'8px 16px', background:'#f8f9ff', color:'#667eea', border:'1px solid #667eea', borderRadius:'20px', cursor:'pointer', fontSize:'0.85rem', fontWeight:'700' }}>
                    🏨 View Hotel
                  </button>
                </div>
              </div>
              <span style={{ background: statusColor[b.status], color:'white', padding:'0.4rem 1rem', borderRadius:'20px', fontWeight:'bold', fontSize:'0.85rem', flexShrink:0 }}>{b.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
