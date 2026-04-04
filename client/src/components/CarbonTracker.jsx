import { useState } from 'react'

const CARBON_DATA = {
  transport: {
    flight: { perKm: 0.255, label: '✈️ Flight', color: '#ef4444' },
    train: { perKm: 0.041, label: '🚂 Train', color: '#f59e0b' },
    car: { perKm: 0.171, label: '🚗 Car', color: '#f97316' },
    bus: { perKm: 0.089, label: '🚌 Bus', color: '#22c55e' },
  },
  hotel: {
    perNight: 8.4,
  }
}

const cityDistances = {
  'Mumbai': { Delhi: 1400, Goa: 590, Manali: 2050, Jaipur: 1150, Udaipur: 900, Kerala: 1650, Shimla: 1900, Agra: 1260, Varanasi: 1500 },
  'Delhi': { Mumbai: 1400, Goa: 1900, Manali: 540, Jaipur: 280, Udaipur: 670, Kerala: 2800, Shimla: 360, Agra: 210, Varanasi: 820 },
  'default': 800
}

const ecoRatings = {
  high: { label: 'Eco Champion', color: '#16a34a', bg: '#f0fdf4', icon: '🌿', description: 'Uses solar energy, rainwater harvesting & zero waste policy' },
  medium: { label: 'Eco Friendly', color: '#ca8a04', bg: '#fefce8', icon: '🍃', description: 'Partially renewable energy, recycling programs' },
  low: { label: 'Standard', color: '#dc2626', bg: '#fef2f2', icon: '🏨', description: 'Working towards sustainability goals' },
}

const getEcoRating = (hotelName) => {
  const hash = hotelName?.split('').reduce((a, c) => a + c.charCodeAt(0), 0) || 0
  if (hash % 3 === 0) return 'high'
  if (hash % 3 === 1) return 'medium'
  return 'low'
}

export default function CarbonTracker({ hotel, nights = 1 }) {
  const [isOpen, setIsOpen] = useState(false)
  const [fromCity, setFromCity] = useState('Delhi')
  const [transport, setTransport] = useState('flight')

  const ecoKey = getEcoRating(hotel?.name)
  const eco = ecoRatings[ecoKey]

  const getDistance = () => {
    const from = cityDistances[fromCity] || {}
    const cityKey = Object.keys(from).find(k => hotel?.city?.includes(k))
    return cityKey ? from[cityKey] : cityDistances.default
  }

  const distance = getDistance()
  const transportCarbon = distance * CARBON_DATA.transport[transport].perKm * 2 // return trip
  const hotelCarbon = nights * CARBON_DATA.hotel.perNight
  const totalCarbon = transportCarbon + hotelCarbon
  const trees = Math.ceil(totalCarbon / 21.7)
  const vsFlightSaving = transport !== 'flight'
    ? Math.round((distance * CARBON_DATA.transport.flight.perKm * 2) - transportCarbon)
    : 0

  return (
    <>
      {/* Eco Badge on card */}
      <div
        onClick={() => setIsOpen(true)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
          background: eco.bg, color: eco.color,
          padding: '0.4rem 0.8rem', borderRadius: '20px',
          fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer',
          border: `1px solid ${eco.color}30`, marginTop: '0.5rem',
          transition: 'all 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        {eco.icon} {eco.label} · See Carbon Impact
      </div>

      {/* Modal */}
      {isOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '1rem',
        }}
          onClick={e => e.target === e.currentTarget && setIsOpen(false)}
        >
          <div style={{
            background: 'white', borderRadius: '20px', padding: '2rem',
            maxWidth: '550px', width: '100%', maxHeight: '90vh', overflowY: 'auto',
          }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ margin: 0, color: '#222', fontSize: '1.3rem' }}>🌍 Carbon Footprint Tracker</h2>
                <p style={{ margin: 0, color: '#666', fontSize: '0.85rem' }}>{hotel?.name}</p>
              </div>
              <button onClick={() => setIsOpen(false)}
                style={{ background: '#f3f4f6', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', fontSize: '1rem' }}>✕</button>
            </div>

            {/* Eco Rating */}
            <div style={{
              background: eco.bg, border: `1px solid ${eco.color}40`,
              borderRadius: '12px', padding: '1rem', marginBottom: '1.5rem',
              display: 'flex', alignItems: 'center', gap: '1rem',
            }}>
              <span style={{ fontSize: '2.5rem' }}>{eco.icon}</span>
              <div>
                <div style={{ fontWeight: '700', color: eco.color, fontSize: '1rem' }}>{eco.label}</div>
                <div style={{ color: '#555', fontSize: '0.85rem' }}>{eco.description}</div>
              </div>
            </div>

            {/* Travel Calculator */}
            <h3 style={{ color: '#222', marginBottom: '1rem', fontSize: '1rem' }}>📊 Calculate Your Trip Carbon</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '600', color: '#555', display: 'block', marginBottom: '0.3rem' }}>FROM CITY</label>
                <select value={fromCity} onChange={e => setFromCity(e.target.value)}
                  style={{ width: '100%', padding: '0.7rem', borderRadius: '8px', border: '1px solid #ddd', fontSize: '0.9rem', color: '#222' }}>
                  {['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '600', color: '#555', display: 'block', marginBottom: '0.3rem' }}>TRANSPORT</label>
                <select value={transport} onChange={e => setTransport(e.target.value)}
                  style={{ width: '100%', padding: '0.7rem', borderRadius: '8px', border: '1px solid #ddd', fontSize: '0.9rem', color: '#222' }}>
                  {Object.entries(CARBON_DATA.transport).map(([key, val]) => (
                    <option key={key} value={key}>{val.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Carbon Breakdown */}
            <div style={{ background: '#f9fafb', borderRadius: '12px', padding: '1.2rem', marginBottom: '1rem' }}>
              <h4 style={{ margin: '0 0 1rem', color: '#222', fontSize: '0.95rem' }}>Carbon Breakdown</h4>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                <span style={{ fontSize: '0.9rem', color: '#444' }}>{CARBON_DATA.transport[transport].label} ({distance * 2} km round trip)</span>
                <span style={{ fontWeight: '700', color: CARBON_DATA.transport[transport].color }}>{transportCarbon.toFixed(1)} kg CO₂</span>
              </div>
              <div style={{ height: '6px', background: '#e5e7eb', borderRadius: '3px', marginBottom: '1rem' }}>
                <div style={{ height: '100%', width: `${Math.min((transportCarbon / totalCarbon) * 100, 100)}%`, background: CARBON_DATA.transport[transport].color, borderRadius: '3px' }}></div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                <span style={{ fontSize: '0.9rem', color: '#444' }}>🏨 Hotel Stay ({nights} night{nights > 1 ? 's' : ''})</span>
                <span style={{ fontWeight: '700', color: '#f59e0b' }}>{hotelCarbon.toFixed(1)} kg CO₂</span>
              </div>
              <div style={{ height: '6px', background: '#e5e7eb', borderRadius: '3px', marginBottom: '1rem' }}>
                <div style={{ height: '100%', width: `${Math.min((hotelCarbon / totalCarbon) * 100, 100)}%`, background: '#f59e0b', borderRadius: '3px' }}></div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #e5e7eb', paddingTop: '0.8rem' }}>
                <span style={{ fontWeight: '700', color: '#222' }}>Total Carbon Footprint</span>
                <span style={{ fontWeight: '800', fontSize: '1.1rem', color: totalCarbon > 100 ? '#ef4444' : '#22c55e' }}>{totalCarbon.toFixed(1)} kg CO₂</span>
              </div>
            </div>

            {/* Trees to offset */}
            <div style={{ background: '#f0fdf4', borderRadius: '12px', padding: '1rem', marginBottom: '1rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>{'🌳'.repeat(Math.min(trees, 8))}</div>
              <div style={{ fontWeight: '700', color: '#16a34a', fontSize: '1rem' }}>Plant {trees} tree{trees > 1 ? 's' : ''} to offset this trip</div>
              <div style={{ color: '#555', fontSize: '0.8rem', marginTop: '0.3rem' }}>Each tree absorbs ~21.7 kg CO₂ per year</div>
            </div>

            {/* Saving vs flight */}
            {vsFlightSaving > 0 && (
              <div style={{ background: '#eff6ff', borderRadius: '12px', padding: '1rem', marginBottom: '1rem', textAlign: 'center' }}>
                <div style={{ fontWeight: '700', color: '#2563eb', fontSize: '0.95rem' }}>
                  ✅ You're saving {vsFlightSaving.toFixed(0)} kg CO₂ vs flying!
                </div>
                <div style={{ color: '#555', fontSize: '0.8rem' }}>Great choice for the planet 🌍</div>
              </div>
            )}

            {/* Tips */}
            <div>
              <h4 style={{ color: '#222', marginBottom: '0.8rem', fontSize: '0.95rem' }}>💡 Eco Travel Tips</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {['Take direct flights to reduce emissions by up to 40%', 'Use public transport for local sightseeing', 'Reuse towels & turn off AC when not in room', 'Choose local restaurants over hotel dining'].map((tip, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.85rem', color: '#444' }}>
                    <span style={{ color: '#22c55e', flexShrink: 0 }}>✓</span>
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
