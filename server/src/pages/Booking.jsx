import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function Booking() {
  const { state } = useLocation()
  const { room, hotel } = state || {}
  const navigate = useNavigate()
  const [form, setForm] = useState({ checkIn: '', checkOut: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const days = form.checkIn && form.checkOut
    ? Math.ceil((new Date(form.checkOut) - new Date(form.checkIn)) / (1000*60*60*24))
    : 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (days < 1) return setError('Check-out must be after check-in')
    try {
      await api.post('/bookings/init', {
        hotelId: hotel.id,
        roomId: room.id,
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        guests: 1
      })
      setSuccess('Booking confirmed! ✅')
      setTimeout(() => navigate('/profile'), 2000)
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed')
    }
  }

  if (!room) return <div style={{ textAlign:'center', padding:'3rem' }}>No room selected</div>

  return (
    <div style={{ maxWidth:'500px', margin:'3rem auto', padding:'2rem', boxShadow:'0 0 20px rgba(0,0,0,0.1)', borderRadius:'12px' }}>
      <h2 style={{ color:'#ff385c', marginBottom:'0.5rem' }}>Confirm Booking</h2>
      <p style={{ color:'#666', marginBottom:'0.3rem' }}>🏨 {hotel.name}</p>
      <p style={{ color:'#666', marginBottom:'1.5rem' }}>🛏️ {room.name} — ₹{room.price}/night</p>
      {error && <p style={{ color:'red' }}>{error}</p>}
      {success && <p style={{ color:'green', fontSize:'1.2rem', textAlign:'center' }}>{success}</p>}
      <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
        <div>
          <label style={{ color:'#333', fontWeight:'bold' }}>Check-in</label>
          <input type="date" value={form.checkIn} onChange={e => setForm({...form, checkIn: e.target.value})}
            style={{ width:'100%', padding:'0.8rem', borderRadius:'8px', border:'1px solid #ddd', marginTop:'0.3rem' }} />
        </div>
        <div>
          <label style={{ color:'#333', fontWeight:'bold' }}>Check-out</label>
          <input type="date" value={form.checkOut} onChange={e => setForm({...form, checkOut: e.target.value})}
            style={{ width:'100%', padding:'0.8rem', borderRadius:'8px', border:'1px solid #ddd', marginTop:'0.3rem' }} />
        </div>
        {days > 0 && (
          <div style={{ background:'#fff5f5', padding:'1rem', borderRadius:'8px', border:'1px solid #ffcdd2' }}>
            <p style={{ margin:'0', color:'#333' }}>{days} nights × ₹{room.price} = <strong style={{ color:'#ff385c' }}>₹{days * room.price}</strong></p>
          </div>
        )}
        <button type="submit" style={{ padding:'0.8rem', background:'#ff385c', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontSize:'1rem' }}>
          Confirm Booking
        </button>
      </form>
    </div>
  )
}
