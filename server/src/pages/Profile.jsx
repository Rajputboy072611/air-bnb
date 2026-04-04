import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function Profile() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])

  useEffect(() => {
    api.get('/profile/bookings').then(res => setBookings(res.data.data))
  }, [])

  const statusColor = { PENDING: '#f59e0b', CONFIRMED: '#10b981', CANCELLED: '#ef4444' }

  return (
    <div style={{ maxWidth:'800px', margin:'2rem auto', padding:'0 1rem' }}>
      <div style={{ background:'#ff385c', color:'white', padding:'2rem', borderRadius:'12px', marginBottom:'2rem' }}>
        <h2 style={{ margin:'0 0 0.5rem' }}>👤 {user?.name}</h2>
        <p style={{ margin:'0', opacity:'0.9' }}>{user?.email} — {user?.role}</p>
      </div>
      <h2 style={{ color:'#333', marginBottom:'1rem' }}>My Bookings</h2>
      {bookings.length === 0 && <p style={{ color:'#888', textAlign:'center' }}>No bookings yet</p>}
      <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
        {bookings.map(b => (
          <div key={b.id} style={{ border:'1px solid #eee', borderRadius:'12px', padding:'1.5rem', boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div>
                <h3 style={{ margin:'0 0 0.3rem', color:'#333' }}>{b.hotel?.name}</h3>
                <p style={{ margin:'0 0 0.3rem', color:'#666' }}>🛏️ {b.room?.name}</p>
                <p style={{ margin:'0 0 0.3rem', color:'#666' }}>📅 {new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}</p>
                <p style={{ margin:'0', color:'#ff385c', fontWeight:'bold' }}>₹{b.totalPrice}</p>
              </div>
              <span style={{ background: statusColor[b.status], color:'white', padding:'0.4rem 1rem', borderRadius:'20px', fontWeight:'bold' }}>{b.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
