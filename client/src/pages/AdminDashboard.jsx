import { useState, useEffect } from 'react'
import api from '../services/api'

export default function AdminDashboard() {
  const [hotels, setHotels] = useState([])
  const [form, setForm] = useState({ name:'', description:'', address:'', city:'', country:'' })
  const [message, setMessage] = useState('')

  const fetchHotels = () => api.get('/hotels/admin/all').then(res => setHotels(res.data.data))

  useEffect(() => { fetchHotels() }, [])

  const createHotel = async (e) => {
    e.preventDefault()
    try {
      await api.post('/hotels/admin', { ...form, images:[] })
      setMessage('Hotel created! ✅')
      setForm({ name:'', description:'', address:'', city:'', country:'' })
      fetchHotels()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error')
    }
  }

  const activateHotel = async (id) => {
    await api.patch(`/hotels/admin/${id}/activate`)
    fetchHotels()
  }

  const deleteHotel = async (id) => {
    if (confirm('Delete this hotel?')) {
      await api.delete(`/hotels/admin/${id}`)
      fetchHotels()
    }
  }

  return (
    <div style={{ maxWidth:'900px', margin:'2rem auto', padding:'0 1rem' }}>
      <h1 style={{ color:'#ff385c' }}>🛡️ Admin Dashboard</h1>
      <div style={{ background:'#f9f9f9', padding:'2rem', borderRadius:'12px', marginBottom:'2rem' }}>
        <h2 style={{ color:'#333', marginBottom:'1rem' }}>Create New Hotel</h2>
        {message && <p style={{ color:'green' }}>{message}</p>}
        <form onSubmit={createHotel} style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
          <input placeholder="Hotel Name" value={form.name} onChange={e => setForm({...form, name:e.target.value})} style={{ padding:'0.8rem', borderRadius:'8px', border:'1px solid #ddd' }} />
          <input placeholder="City" value={form.city} onChange={e => setForm({...form, city:e.target.value})} style={{ padding:'0.8rem', borderRadius:'8px', border:'1px solid #ddd' }} />
          <input placeholder="Country" value={form.country} onChange={e => setForm({...form, country:e.target.value})} style={{ padding:'0.8rem', borderRadius:'8px', border:'1px solid #ddd' }} />
          <input placeholder="Address" value={form.address} onChange={e => setForm({...form, address:e.target.value})} style={{ padding:'0.8rem', borderRadius:'8px', border:'1px solid #ddd' }} />
          <textarea placeholder="Description" value={form.description} onChange={e => setForm({...form, description:e.target.value})} style={{ padding:'0.8rem', borderRadius:'8px', border:'1px solid #ddd', gridColumn:'1/-1' }} />
          <button type="submit" style={{ gridColumn:'1/-1', padding:'0.8rem', background:'#ff385c', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontSize:'1rem' }}>Create Hotel</button>
        </form>
      </div>
      <h2 style={{ color:'#333', marginBottom:'1rem' }}>All Hotels</h2>
      <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
        {hotels.map(h => (
          <div key={h.id} style={{ border:'1px solid #eee', borderRadius:'12px', padding:'1.5rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <h3 style={{ margin:'0 0 0.3rem' }}>{h.name}</h3>
              <p style={{ margin:'0', color:'#666' }}>📍 {h.city}, {h.country}</p>
              <span style={{ background: h.isActive ? '#10b981' : '#f59e0b', color:'white', padding:'0.2rem 0.8rem', borderRadius:'20px', fontSize:'0.8rem' }}>{h.isActive ? 'Active' : 'Inactive'}</span>
            </div>
            <div style={{ display:'flex', gap:'0.5rem' }}>
              {!h.isActive && <button onClick={() => activateHotel(h.id)} style={{ padding:'0.5rem 1rem', background:'#10b981', color:'white', border:'none', borderRadius:'8px', cursor:'pointer' }}>Activate</button>}
              <button onClick={() => deleteHotel(h.id)} style={{ padding:'0.5rem 1rem', background:'#ef4444', color:'white', border:'none', borderRadius:'8px', cursor:'pointer' }}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
