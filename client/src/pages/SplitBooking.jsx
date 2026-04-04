import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function SplitBooking() {
  const { bookingId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [step, setStep] = useState(1)
  const [participants, setParticipants] = useState([
    { name: '', email: '' },
    { name: '', email: '' }
  ])
  const [splitResult, setSplitResult] = useState(null)

  useEffect(() => {
    api.get(`/bookings/${bookingId}`)
      .then(res => {
        setBooking(res.data.data)
        setParticipants([
          { name: user?.name || '', email: user?.email || '' },
          { name: '', email: '' }
        ])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [bookingId])

  const addParticipant = () => {
    if (participants.length < 6) setParticipants([...participants, { name: '', email: '' }])
  }

  const removeParticipant = (i) => {
    if (participants.length > 2) setParticipants(participants.filter((_, idx) => idx !== i))
  }

  const updateParticipant = (i, field, value) => {
    const updated = [...participants]
    updated[i][field] = value
    setParticipants(updated)
  }

  const calculateSplit = () => {
    const total = booking.totalPrice
    const perPerson = Math.ceil(total / participants.length)
    setSplitResult({
      total,
      perPerson,
      participants: participants.map(p => ({ ...p, amount: perPerson }))
    })
    setStep(3)
  }

  if (loading) return <div style={{ textAlign: 'center', padding: '5rem', color: '#666' }}>Loading booking...</div>
  if (!booking) return <div style={{ textAlign: 'center', padding: '5rem', color: '#ef4444' }}>Booking not found!</div>

  return (
    <div style={{ maxWidth: '700px', margin: '2rem auto', padding: '0 1rem' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: '800', color: '#222', textAlign: 'center', marginBottom: '0.5rem' }}>Split Booking</h1>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '2rem' }}>Split your hotel bill with friends</p>

      {/* Booking Info */}
      <div style={{ background: 'linear-gradient(135deg, #ff385c, #bd1e59)', borderRadius: '16px', padding: '1.5rem', marginBottom: '2rem', color: 'white' }}>
        <h3 style={{ margin: '0 0 0.5rem' }}>{booking.hotel?.name}</h3>
        <p style={{ margin: '0 0 0.3rem', opacity: '0.9', fontSize: '0.9rem' }}>Room: {booking.room?.name}</p>
        <p style={{ margin: '0 0 0.3rem', opacity: '0.9', fontSize: '0.9rem' }}>
          {new Date(booking.checkIn).toLocaleDateString()} → {new Date(booking.checkOut).toLocaleDateString()}
        </p>
        <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800' }}>Total: ₹{booking.totalPrice?.toLocaleString()}</p>
      </div>

      {/* Steps */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
        {['Add People', 'Review', 'Split Result'].map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: step >= i + 1 ? '#ff385c' : '#e5e7eb', color: step >= i + 1 ? 'white' : '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.85rem' }}>{i + 1}</div>
            <span style={{ fontSize: '0.85rem', color: step === i + 1 ? '#ff385c' : '#999', fontWeight: step === i + 1 ? '700' : '400' }}>{s}</span>
            {i < 2 && <div style={{ width: '30px', height: '2px', background: step > i + 1 ? '#ff385c' : '#e5e7eb' }}></div>}
          </div>
        ))}
      </div>

      {/* Step 1 - Add Participants */}
      {step === 1 && (
        <div style={{ background: 'white', borderRadius: '16px', padding: '2rem', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
          <h2 style={{ color: '#222', marginBottom: '1.5rem', fontSize: '1.1rem' }}>Who is splitting the bill?</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
            {participants.map((p, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#ff385c', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', flexShrink: 0 }}>{i + 1}</div>
                <input placeholder="Name *" value={p.name} onChange={e => updateParticipant(i, 'name', e.target.value)}
                  style={{ flex: 1, padding: '0.7rem', borderRadius: '8px', border: '1px solid #ddd', outline: 'none', fontSize: '0.9rem', color: '#222' }} />
                <input placeholder="Email (optional)" value={p.email} onChange={e => updateParticipant(i, 'email', e.target.value)}
                  style={{ flex: 1.5, padding: '0.7rem', borderRadius: '8px', border: '1px solid #ddd', outline: 'none', fontSize: '0.9rem', color: '#222' }} />
                {i > 1 && (
                  <button onClick={() => removeParticipant(i)} style={{ background: '#fef2f2', border: 'none', color: '#ef4444', padding: '0.5rem 0.8rem', borderRadius: '8px', cursor: 'pointer' }}>✕</button>
                )}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            {participants.length < 6 && (
              <button onClick={addParticipant} style={{ flex: 1, padding: '0.8rem', background: '#f9f9f9', border: '2px dashed #ddd', borderRadius: '10px', cursor: 'pointer', color: '#666' }}>
                + Add Person
              </button>
            )}
            <button onClick={() => setStep(2)}
              disabled={participants.some(p => !p.name)}
              style={{ flex: 1, padding: '0.8rem', background: participants.some(p => !p.name) ? '#e5e7eb' : '#ff385c', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '700' }}>
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Step 2 - Review */}
      {step === 2 && (
        <div style={{ background: 'white', borderRadius: '16px', padding: '2rem', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
          <h2 style={{ color: '#222', marginBottom: '1.5rem', fontSize: '1.1rem' }}>Review Split</h2>
          <div style={{ background: '#fff5f5', borderRadius: '12px', padding: '1.2rem', marginBottom: '1.5rem', textAlign: 'center' }}>
            <p style={{ margin: '0 0 0.3rem', color: '#333', fontSize: '1rem' }}>Total: ₹{booking.totalPrice?.toLocaleString()}</p>
            <p style={{ margin: 0, color: '#ff385c', fontSize: '1.5rem', fontWeight: '800' }}>
              ₹{Math.ceil(booking.totalPrice / participants.length).toLocaleString()} per person
            </p>
            <p style={{ margin: '0.3rem 0 0', color: '#666', fontSize: '0.85rem' }}>Split among {participants.length} people</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '1.5rem' }}>
            {participants.map((p, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1rem', background: '#f9f9f9', borderRadius: '10px' }}>
                <span style={{ color: '#333', fontWeight: '600' }}>{p.name}</span>
                <span style={{ color: '#ff385c', fontWeight: '700' }}>₹{Math.ceil(booking.totalPrice / participants.length).toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={() => setStep(1)} style={{ flex: 1, padding: '0.8rem', background: '#f9f9f9', border: '1px solid #ddd', borderRadius: '10px', cursor: 'pointer', color: '#555', fontWeight: '600' }}>← Back</button>
            <button onClick={calculateSplit} style={{ flex: 1, padding: '0.8rem', background: '#ff385c', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '700' }}>Confirm Split →</button>
          </div>
        </div>
      )}

      {/* Step 3 - Result */}
      {step === 3 && splitResult && (
        <div style={{ background: 'white', borderRadius: '16px', padding: '2rem', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '3rem' }}>🎉</div>
            <h2 style={{ color: '#222', margin: '0.5rem 0' }}>Split Done!</h2>
            <p style={{ color: '#666', margin: 0 }}>₹{splitResult.total.toLocaleString()} ÷ {splitResult.participants.length} people</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '1.5rem' }}>
            {splitResult.participants.map((p, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: '#f9f9f9', borderRadius: '10px', border: '1px solid #eee' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#ff385c', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700' }}>
                    {p.name[0]?.toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: '700', color: '#222' }}>{p.name}</div>
                    {p.email && <div style={{ fontSize: '0.8rem', color: '#888' }}>{p.email}</div>}
                  </div>
                </div>
                <div style={{ fontWeight: '800', color: '#ff385c', fontSize: '1.1rem' }}>₹{p.amount.toLocaleString()}</div>
              </div>
            ))}
          </div>
          <div style={{ background: '#f0fdf4', borderRadius: '10px', padding: '1rem', marginBottom: '1.5rem', textAlign: 'center' }}>
            <p style={{ margin: 0, color: '#16a34a', fontWeight: '600' }}>Share this with your group to collect payments!</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={() => navigate('/profile')} style={{ flex: 1, padding: '0.8rem', background: '#f9f9f9', border: '1px solid #ddd', borderRadius: '10px', cursor: 'pointer', color: '#555', fontWeight: '600' }}>← My Bookings</button>
            <button onClick={() => navigate('/')} style={{ flex: 1, padding: '0.8rem', background: '#ff385c', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '700' }}>Book More Hotels</button>
          </div>
        </div>
      )}
    </div>
  )
}
