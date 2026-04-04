import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import api from '../services/api'
import VRTour from '../components/VRTour'
import CarbonTracker from '../components/CarbonTracker'
import PricePredictor from '../components/PricePredictor'
import NearbyAttractions from '../components/NearbyAttractions'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const cityCoords = {
  'Mumbai':  [19.0760, 72.8777],
  'Delhi':   [28.6139, 77.2090],
  'Goa':     [15.2993, 74.1240],
  'Manali':  [32.2396, 77.1887],
  'Jaipur':  [26.9124, 75.7873],
  'Udaipur': [24.5854, 73.7125],
  'Kerala':  [10.8505, 76.2711],
  'Shimla':  [31.1048, 77.1734],
  'Agra':    [27.1767, 78.0081],
  'Varanasi':[25.3176, 82.9739],
}

const cityImages = {
  'Mumbai':  ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80','https://images.unsplash.com/photo-1595658658481-d53d3f999875?w=800&q=80','https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800&q=80','https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80','https://images.unsplash.com/photo-1455587734955-081b22074882?w=800&q=80'],
  'Delhi':   ['https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=80','https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80','https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80','https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80'],
  'Goa':     ['https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80','https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80','https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80','https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&q=80','https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&q=80'],
  'Manali':  ['https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80','https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80','https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80','https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80'],
  'Jaipur':  ['https://images.unsplash.com/photo-1477587458883-47145ed6b25e?w=1200&q=80','https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&q=80','https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80','https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80'],
  'Udaipur': ['https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80','https://images.unsplash.com/photo-1477587458883-47145ed6b25e?w=800&q=80','https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80','https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800&q=80','https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80'],
  'Kerala':  ['https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80','https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80','https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80','https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80'],
  'Shimla':  ['https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80','https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80','https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80','https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80'],
  'Agra':    ['https://images.unsplash.com/photo-1564507592333-c60657eea523?w=1200&q=80','https://images.unsplash.com/photo-1477587458883-47145ed6b25e?w=800&q=80','https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80','https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80'],
  'Varanasi':['https://images.unsplash.com/photo-1561361058-c24e40827bdb?w=1200&q=80','https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&q=80','https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80','https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80'],
  'default': ['https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80','https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80','https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80','https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80'],
}

const getImages = (city) => {
  const key = Object.keys(cityImages).find(k => city?.includes(k))
  return key ? cityImages[key] : cityImages['default']
}

const getCoords = (city) => {
  const key = Object.keys(cityCoords).find(k => city?.includes(k))
  return key ? cityCoords[key] : [20.5937, 78.9629]
}

const amenitiesList = [
  { icon:'🏊', label:'Swimming Pool' },
  { icon:'📶', label:'Free WiFi' },
  { icon:'❄️', label:'Air Conditioning' },
  { icon:'📺', label:'Smart TV' },
  { icon:'🍳', label:'Kitchen' },
  { icon:'🅿️', label:'Free Parking' },
  { icon:'🏋️', label:'Gym' },
  { icon:'🛎️', label:'Room Service' },
  { icon:'🌿', label:'Garden View' },
  { icon:'☕', label:'Breakfast Included' },
]

const fakeReviews = [
  { name:'Rahul Sharma', city:'Delhi, India', rating:5, date:'January 2026', comment:'Absolutely wonderful stay! The property matched the description perfectly. Clean, comfortable and very well maintained. Will definitely come back!' },
  { name:'Priya Mehta', city:'Mumbai, India', rating:5, date:'February 2026', comment:'Amazing experience! The views were breathtaking and the staff was super helpful. Highly recommended for couples and families alike.' },
  { name:'Vikram Singh', city:'Bangalore, India', rating:4, date:'March 2026', comment:'Great location and beautiful interiors. Had a very relaxing time. The check-in process was smooth and hassle-free.' },
  { name:'Anjali Gupta', city:'Chandigarh, India', rating:5, date:'December 2025', comment:'One of the best stays I have had. The ambiance was perfect and everything was exactly as shown in the photos. Loved it!' },
]

export default function HotelDetail() {
  const { id } = useParams()
  const [hotel, setHotel] = useState(null)
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [booking, setBooking] = useState({ success: false, error: '' })
  const [shareMsg, setShareMsg] = useState('')
  const { user } = useAuth()
  const navigate = useNavigate()
  const reviewsRef = useRef(null)

  useEffect(() => {
    api.get(`/hotels/${id}`).then(res => {
      setHotel(res.data.data)
      if (res.data.data.rooms?.length > 0) setSelectedRoom(res.data.data.rooms[0])
    })
  }, [id])

  const days = checkIn && checkOut ? Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000*60*60*24)) : 0

  // Real Share Function
  const handleShare = async () => {
    const shareData = {
      title: hotel.name,
      text: `Check out ${hotel.name} in ${hotel.city}! Starting from ₹${selectedRoom?.price?.toLocaleString()}/night`,
      url: window.location.href,
    }
    if (navigator.share) {
      await navigator.share(shareData)
    } else {
      await navigator.clipboard.writeText(window.location.href)
      setShareMsg('Link copied to clipboard!')
      setTimeout(() => setShareMsg(''), 2000)
    }
  }

  // Scroll to Reviews
  const scrollToReviews = () => {
    reviewsRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleBook = async () => {
    if (!user) return navigate('/login')
    if (!checkIn || !checkOut || days < 1) return setBooking({ error: 'Please select valid dates' })
    try {
      await api.post('/bookings/init', {
        hotelId: hotel.id,
        roomId: selectedRoom.id,
        checkIn, checkOut, guests: 1
      })
      setBooking({ success: true, error: '' })
      setTimeout(() => navigate('/profile'), 2000)
    } catch (err) {
      setBooking({ success: false, error: err.response?.data?.message || 'Booking failed' })
    }
  }

  if (!hotel) return <div style={{ textAlign:'center', padding:'5rem', fontSize:'1.2rem' }}>Loading...</div>

  const images = getImages(hotel.city)
  const coords = getCoords(hotel.city)

  return (
    <div style={{ maxWidth:'1100px', margin:'0 auto', padding:'1.5rem', background:'#fff', color:'#222' }}>

      {/* Hotel Name */}
      <h1 style={{ fontSize:'1.8rem', fontWeight:'700', color:'#222', marginBottom:'0.3rem' }}>{hotel.name}</h1>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
        <span style={{ color:'#222', fontSize:'0.95rem' }}>
          ⭐ 4.9 ·{' '}
          <u style={{ cursor:'pointer', color:'#222' }} onClick={scrollToReviews}>25 reviews</u>
          {' '}· 📍 {hotel.city}, {hotel.country}
        </span>
        <div style={{ display:'flex', gap:'1rem' }}>
          <span onClick={handleShare} style={{ cursor:'pointer', textDecoration:'underline', fontSize:'0.9rem', color:'#222' }}>🔗 Share</span>
          {shareMsg && <span style={{ color:'green', fontSize:'0.85rem' }}>{shareMsg}</span>}
          <span style={{ cursor:'pointer', textDecoration:'underline', fontSize:'0.9rem', color:'#222' }}>🤍 Save</span>
        </div>
      </div>

      {/* Photo Grid */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr', gridTemplateRows:'200px 200px', gap:'8px', borderRadius:'16px', overflow:'hidden', marginBottom:'2rem' }}>
        <img src={images[0]} alt="main" style={{ gridRow:'1/3', width:'100%', height:'100%', objectFit:'cover' }} />
        <img src={images[1]} alt="2" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
        <img src={images[2]} alt="3" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
        <img src={images[3]} alt="4" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
        <div style={{ position:'relative' }}>
          <img src={images[4]} alt="5" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          <button style={{ position:'absolute', bottom:'12px', right:'12px', background:'white', border:'1px solid #333', padding:'0.4rem 0.8rem', borderRadius:'8px', cursor:'pointer', fontWeight:'600', fontSize:'0.85rem', color:'#222' }}>⊞ Show all photos</button>
        </div>
      </div>

      {/* Main Content + Booking Card */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 380px', gap:'3rem' }}>

        {/* Left Side */}
        <div>
          {/* Unit Info */}
          <div style={{ borderBottom:'1px solid #eee', paddingBottom:'1.5rem', marginBottom:'1.5rem' }}>
            <h2 style={{ fontSize:'1.3rem', fontWeight:'700', color:'#222', margin:'0 0 0.3rem' }}>Entire rental unit in {hotel.city}, India</h2>
            <p style={{ color:'#444', margin:0 }}>{selectedRoom?.capacity || 2} guests · 1 bedroom · 1 bed · 1 bathroom</p>
          </div>

          {/* Guest Favourite Badge */}
          <div style={{ display:'flex', alignItems:'center', gap:'1rem', background:'#f7f7f7', borderRadius:'12px', padding:'1rem 1.5rem', marginBottom:'1.5rem', border:'1px solid #eee' }}>
            <span style={{ fontSize:'2rem' }}>🏆</span>
            <div>
              <strong style={{ fontSize:'1rem', color:'#222' }}>Guest favourite</strong>
              <p style={{ margin:0, fontSize:'0.85rem', color:'#555' }}>One of the most loved hotels based on ratings, reviews and reliability</p>
            </div>
            <div style={{ marginLeft:'auto', textAlign:'center' }}>
              <div style={{ fontWeight:'700', fontSize:'1.2rem', color:'#222' }}>4.9</div>
              <div style={{ fontSize:'0.75rem', color:'#555' }}>⭐⭐⭐⭐⭐</div>
              <div style={{ fontSize:'0.75rem', color:'#555', cursor:'pointer', textDecoration:'underline' }} onClick={scrollToReviews}>25 Reviews</div>
            </div>
          </div>

          {/* Description */}
          <div style={{ borderBottom:'1px solid #eee', paddingBottom:'1.5rem', marginBottom:'1.5rem' }}>
            <h3 style={{ fontSize:'1.1rem', fontWeight:'700', marginBottom:'0.8rem', color:'#222' }}>About this place</h3>
            <p style={{ color:'#444', lineHeight:'1.7', margin:0 }}>
              {hotel.description}. Experience the finest hospitality at {hotel.name}, located in the heart of {hotel.city}.
              Our property offers a perfect blend of comfort and luxury, making your stay truly memorable.
              Whether you are here for business or leisure, we have everything you need to make your visit special.
              The property is well-connected to major attractions, restaurants, and transportation hubs.
            </p>
          </div>

          {/* Amenities */}
          <div style={{ borderBottom:'1px solid #eee', paddingBottom:'1.5rem', marginBottom:'1.5rem' }}>
            <h3 style={{ fontSize:'1.1rem', fontWeight:'700', marginBottom:'1rem', color:'#222' }}>What this place offers</h3>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.8rem' }}>
              {amenitiesList.map((a, i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:'0.8rem', fontSize:'0.95rem', color:'#333' }}>
                  <span style={{ fontSize:'1.2rem' }}>{a.icon}</span>
                  <span>{a.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Room Selector */}
          {hotel.rooms?.length > 1 && (
            <div style={{ borderBottom:'1px solid #eee', paddingBottom:'1.5rem', marginBottom:'1.5rem' }}>
              <h3 style={{ fontSize:'1.1rem', fontWeight:'700', marginBottom:'1rem', color:'#222' }}>Select Room</h3>
              <div style={{ display:'flex', gap:'0.8rem', flexWrap:'wrap' }}>
                {hotel.rooms.map(room => (
                  <button key={room.id} onClick={() => setSelectedRoom(room)}
                    style={{ padding:'0.6rem 1.2rem', borderRadius:'8px', border: selectedRoom?.id === room.id ? '2px solid #ff385c' : '1px solid #ddd', background: selectedRoom?.id === room.id ? '#fff0f3' : 'white', cursor:'pointer', fontWeight: selectedRoom?.id === room.id ? '700' : '400', color: selectedRoom?.id === room.id ? '#ff385c' : '#333' }}>
                    {room.name} — ₹{room.price.toLocaleString()}/night
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Ratings */}
          <div style={{ borderBottom:'1px solid #eee', paddingBottom:'1.5rem', marginBottom:'1.5rem' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1.5rem' }}>
              <span style={{ fontSize:'3rem', fontWeight:'800', color:'#222' }}>4.9</span>
              <div>
                <div style={{ fontSize:'1.5rem' }}>⭐⭐⭐⭐⭐</div>
                <div style={{ color:'#555', fontSize:'0.9rem' }}>Guest favourite</div>
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'1rem' }}>
              {[['Cleanliness','4.9'],['Accuracy','5.0'],['Check-in','5.0'],['Communication','5.0'],['Location','4.8'],['Value','4.9']].map(([label, val]) => (
                <div key={label}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.3rem' }}>
                    <span style={{ fontSize:'0.9rem', color:'#333' }}>{label}</span>
                    <span style={{ fontSize:'0.9rem', fontWeight:'700', color:'#222' }}>{val}</span>
                  </div>
                  <div style={{ height:'4px', background:'#eee', borderRadius:'2px' }}>
                    <div style={{ height:'100%', width:`${parseFloat(val)/5*100}%`, background:'#222', borderRadius:'2px' }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div ref={reviewsRef} style={{ borderBottom:'1px solid #eee', paddingBottom:'1.5rem', marginBottom:'1.5rem' }}>
            <h3 style={{ fontSize:'1.1rem', fontWeight:'700', marginBottom:'1.2rem', color:'#222' }}>⭐ 4.9 · 25 reviews</h3>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem' }}>
              {fakeReviews.map((r, i) => (
                <div key={i}>
                  <div style={{ display:'flex', alignItems:'center', gap:'0.8rem', marginBottom:'0.5rem' }}>
                    <div style={{ width:'40px', height:'40px', borderRadius:'50%', background:'#ff385c', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:'700', fontSize:'1rem', flexShrink:0 }}>
                      {r.name[0]}
                    </div>
                    <div>
                      <div style={{ fontWeight:'700', fontSize:'0.9rem', color:'#222' }}>{r.name}</div>
                      <div style={{ fontSize:'0.8rem', color:'#666' }}>{r.city}</div>
                    </div>
                  </div>
                  <div style={{ fontSize:'0.82rem', color:'#555', marginBottom:'0.3rem' }}>{'⭐'.repeat(r.rating)} · {r.date}</div>
                  <p style={{ margin:0, fontSize:'0.88rem', color:'#333', lineHeight:'1.6' }}>{r.comment}</p>
                </div>
              ))}
            </div>
          </div>

          <NearbyAttractions city={hotel.city} coords={coords} />

          {/* Map */}
          <div>
            <h3 style={{ fontSize:'1.1rem', fontWeight:'700', marginBottom:'0.5rem', color:'#222' }}>📍 Where you'll be</h3>
            <p style={{ color:'#555', marginBottom:'1rem', fontSize:'0.9rem' }}>{hotel.address}, {hotel.city}, {hotel.country}</p>
            <div style={{ borderRadius:'12px', overflow:'hidden', height:'350px', position:'relative', zIndex:1 }}>
              <MapContainer center={coords} zoom={13} style={{ height:'100%', width:'100%' }} scrollWheelZoom={false}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='© OpenStreetMap' />
                <Marker position={coords}>
                  <Popup><strong>{hotel.name}</strong><br/>{hotel.address}</Popup>
                </Marker>
              </MapContainer>
            </div>
          </div>
        </div>

        {/* Booking Card */}
        <div>
          <div style={{ position:'sticky', top:'100px', border:'1px solid #ddd', borderRadius:'16px', padding:'1.5rem', boxShadow:'0 4px 20px rgba(0,0,0,0.12)', background:'#fff' }}>
            <div style={{ display:'flex', alignItems:'baseline', gap:'0.3rem', marginBottom:'0.3rem' }}>
              <span style={{ fontSize:'1.4rem', fontWeight:'700', color:'#222' }}>₹{selectedRoom?.price?.toLocaleString() || 'N/A'}</span>
              <span style={{ color:'#666' }}>/ night</span>
            </div>
            <div style={{ fontSize:'0.85rem', color:'#444', marginBottom:'1rem', cursor:'pointer' }} onClick={scrollToReviews}>⭐ 4.9 · <u>25 reviews</u></div>

            <div style={{ border:'1px solid #ddd', borderRadius:'12px', overflow:'hidden', marginBottom:'0.8rem' }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', borderBottom:'1px solid #ddd' }}>
                <div style={{ padding:'0.8rem', borderRight:'1px solid #ddd' }}>
                  <div style={{ fontSize:'0.7rem', fontWeight:'700', color:'#333', marginBottom:'0.2rem' }}>CHECK-IN</div>
                  <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)}
                    style={{ border:'none', outline:'none', fontSize:'0.9rem', width:'100%', background:'transparent', color:'#222' }} />
                </div>
                <div style={{ padding:'0.8rem' }}>
                  <div style={{ fontSize:'0.7rem', fontWeight:'700', color:'#333', marginBottom:'0.2rem' }}>CHECKOUT</div>
                  <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)}
                    style={{ border:'none', outline:'none', fontSize:'0.9rem', width:'100%', background:'transparent', color:'#222' }} />
                </div>
              </div>
              <div style={{ padding:'0.8rem' }}>
                <div style={{ fontSize:'0.7rem', fontWeight:'700', color:'#333', marginBottom:'0.2rem' }}>GUESTS</div>
                <div style={{ fontSize:'0.9rem', color:'#333' }}>{selectedRoom?.capacity || 2} guests max</div>
              </div>
            </div>

            {days > 0 && (
              <div style={{ marginBottom:'1rem', padding:'0.8rem', background:'#f9f9f9', borderRadius:'8px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.4rem', fontSize:'0.9rem', color:'#333' }}>
                  <span>₹{selectedRoom?.price?.toLocaleString()} × {days} nights</span>
                  <span>₹{(selectedRoom?.price * days).toLocaleString()}</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.4rem', fontSize:'0.9rem', color:'#666' }}>
                  <span>Taxes & fees (18%)</span>
                  <span>₹{Math.round(selectedRoom?.price * days * 0.18).toLocaleString()}</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', fontWeight:'700', borderTop:'1px solid #ddd', paddingTop:'0.5rem', marginTop:'0.5rem', color:'#222' }}>
                  <span>Total</span>
                  <span>₹{Math.round(selectedRoom?.price * days * 1.18).toLocaleString()}</span>
                </div>
              </div>
            )}
            {booking.error && <p style={{ color:'red', fontSize:'0.85rem', marginBottom:'0.5rem' }}>{booking.error}</p>}
            <PricePredictor roomId={selectedRoom?.id} checkIn={checkIn} checkOut={checkOut} basePrice={selectedRoom?.price} nights={days} />
            {booking.success && <p style={{ color:'green', fontSize:'0.9rem', textAlign:'center', marginBottom:'0.5rem' }}>✅ Booking confirmed! Redirecting...</p>}

            <button onClick={handleBook}
              style={{ width:'100%', padding:'1rem', background:'linear-gradient(135deg, #ff385c, #bd1e59)', color:'white', border:'none', borderRadius:'12px', fontSize:'1rem', fontWeight:'700', cursor:'pointer', marginBottom:'0.8rem' }}>
              {user ? 'Reserve' : 'Login to Reserve'}
            </button>
            <p style={{ textAlign:'center', color:'#666', fontSize:'0.85rem', margin:0 }}>You won't be charged yet</p>
            <VRTour hotel={hotel} />
            <CarbonTracker hotel={hotel} nights={days > 0 ? days : 1} />
            <div style={{ marginTop:'1rem', padding:'0.8rem', background:'#f0fff4', borderRadius:'8px', textAlign:'center' }}>
              <span style={{ color:'#22c55e', fontSize:'0.85rem', fontWeight:'600' }}>✅ {selectedRoom?.inventory || 0} rooms available</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
