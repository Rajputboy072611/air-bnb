import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

const hotelImages = {
  'Mumbai': 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
  'Delhi': 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80',
  'Goa': 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80',
  'Manali': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
  'Jaipur': 'https://images.unsplash.com/photo-1477587458883-47145ed6b25e?w=800&q=80',
  'Udaipur': 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=80',
  'Kerala': 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800&q=80',
  'Shimla': 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80',
  'Agra': 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&q=80',
  'Varanasi': 'https://images.unsplash.com/photo-1561361058-c24e40827bdb?w=800&q=80',
  'default': 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80',
}

const getImage = (city) => {
  const key = Object.keys(hotelImages).find(k => city?.includes(k))
  return key ? hotelImages[key] : hotelImages['default']
}

export default function Home() {
  const [hotels, setHotels] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/hotels').then(res => {
      setHotels(res.data.data)
      setLoading(false)
    })
  }, [])

  const filtered = hotels.filter(h =>
    h.name.toLowerCase().includes(search.toLowerCase()) ||
    h.city.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ background:'#fff', minHeight:'100vh' }}>
      {/* Hero Section */}
      <div style={{ background:'linear-gradient(135deg, #ff385c, #bd1e59)', padding:'4rem 2rem', textAlign:'center', color:'white' }}>
        <h1 style={{ fontSize:'3rem', fontWeight:'800', margin:'0 0 1rem' }}>Find your perfect stay</h1>
        <p style={{ fontSize:'1.2rem', opacity:'0.9', marginBottom:'2rem' }}>Discover amazing hotels across India</p>
        <div style={{ display:'flex', justifyContent:'center', alignItems:'center', gap:'0', maxWidth:'600px', margin:'0 auto', background:'white', borderRadius:'50px', padding:'0.5rem', boxShadow:'0 4px 20px rgba(0,0,0,0.2)' }}>
          <span style={{ padding:'0 1rem', fontSize:'1.2rem' }}>🔍</span>
          <input
            placeholder="Search by hotel name or city..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex:1, border:'none', outline:'none', fontSize:'1rem', color:'#333', background:'transparent', padding:'0.5rem 0' }}
          />
        </div>
      </div>

      {/* Hotels Grid */}
      <div style={{ maxWidth:'1200px', margin:'0 auto', padding:'2rem' }}>
        <h2 style={{ color:'#333', marginBottom:'1.5rem', fontSize:'1.8rem' }}>
          {search ? `Results for "${search}"` : '🏨 Popular Hotels'}
        </h2>
        {loading && <div style={{ textAlign:'center', padding:'3rem', color:'#888' }}>Loading hotels...</div>}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'1.5rem' }}>
          {filtered.map(hotel => (
            <div key={hotel.id}
              onClick={() => navigate(`/hotels/${hotel.id}`)}
              style={{ borderRadius:'16px', overflow:'hidden', boxShadow:'0 2px 16px rgba(0,0,0,0.1)', cursor:'pointer', transition:'all 0.3s', background:'white' }}
              onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 8px 30px rgba(0,0,0,0.15)' }}
              onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='0 2px 16px rgba(0,0,0,0.1)' }}
            >
              <div style={{ position:'relative', height:'200px', overflow:'hidden' }}>
                <img
                  src={getImage(hotel.city)}
                  alt={hotel.name}
                  style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform 0.3s' }}
                  onMouseEnter={e => e.target.style.transform='scale(1.05)'}
                  onMouseLeave={e => e.target.style.transform='scale(1)'}
                />
                <div style={{ position:'absolute', top:'12px', right:'12px', background:'white', borderRadius:'50%', width:'32px', height:'32px', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', boxShadow:'0 2px 8px rgba(0,0,0,0.2)' }}>
                  🤍
                </div>
                <div style={{ position:'absolute', top:'12px', left:'12px', background:'rgba(0,0,0,0.6)', color:'white', padding:'0.3rem 0.8rem', borderRadius:'20px', fontSize:'0.75rem', fontWeight:'bold' }}>
                  Guest Favourite
                </div>
              </div>
              <div style={{ padding:'1rem' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.3rem' }}>
                  <h3 style={{ margin:0, color:'#333', fontSize:'1rem', fontWeight:'600' }}>{hotel.name}</h3>
                  <span style={{ color:'#333', fontSize:'0.9rem' }}>⭐ {(4 + Math.random()).toFixed(1)}</span>
                </div>
                <p style={{ color:'#666', margin:'0 0 0.3rem', fontSize:'0.9rem' }}>📍 {hotel.city}, {hotel.country}</p>
                <p style={{ color:'#888', margin:'0 0 0.8rem', fontSize:'0.85rem', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{hotel.description}</p>
                <p style={{ margin:0, color:'#333', fontSize:'0.95rem' }}>
                  <span style={{ fontWeight:'bold', color:'#ff385c', fontSize:'1.1rem' }}>
                    ₹{hotel.rooms?.length > 0 ? Math.min(...hotel.rooms.map(r => r.price)).toLocaleString() : 'N/A'}
                  </span>
                  {hotel.rooms?.length > 0 && <span style={{ color:'#666' }}> /night</span>}
                </p>
              </div>
            </div>
          ))}
          {!loading && filtered.length === 0 && (
            <p style={{ textAlign:'center', color:'#888', gridColumn:'1/-1', padding:'3rem' }}>No hotels found for "{search}"</p>
          )}
        </div>
      </div>
    </div>
  )
}
