import { useState, useEffect } from 'react'
import api from '../services/api'

const getIcon = (category, type) => {
  if (category === 'tourism') return '🏛️'
  if (category === 'amenity' && type === 'restaurant') return '🍽️'
  if (category === 'amenity' && type === 'cafe') return '☕'
  if (category === 'historic') return '🏰'
  if (category === 'leisure') return '🌿'
  if (category === 'natural') return '🌄'
  if (category === 'shop') return '🛍️'
  return '📍'
}

const getBg = (category) => {
  if (category === 'tourism') return '#fff3e0'
  if (category === 'amenity') return '#f3e5f5'
  if (category === 'historic') return '#fce4ec'
  if (category === 'leisure') return '#e8f5e9'
  if (category === 'natural') return '#e3f2fd'
  if (category === 'shop') return '#e8f5e9'
  return '#f9f9f9'
}

const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2)
  const d = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`
}

const filters = ['All', 'tourism', 'amenity', 'historic', 'leisure', 'natural']

export default function NearbyAttractions({ city, coords }) {
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('All')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!coords || coords.length < 2) return
    const [lat, lon] = coords
    setLoading(true)
    setError('')
    setPlaces([])

    api.get(`/attractions/nearby?lat=${lat}&lon=${lon}`)
      .then(res => {
        const results = res.data.data
          .map(p => ({ ...p, distance: getDistance(lat, lon, p.lat, p.lon) }))
          .sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance))
        setPlaces(results)
        if (results.length === 0) setError('No nearby attractions found')
      })
      .catch(() => setError('Could not load attractions'))
      .finally(() => setLoading(false))
  }, [coords?.toString()])

  const filtered = filter === 'All' ? places : places.filter(p => p.category === filter)

  if (!coords || error || (!loading && places.length === 0)) return null

  return (
    <div style={{ borderTop: '1px solid #eee', paddingTop: '1.5rem', marginTop: '1.5rem' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.3rem', color: '#222' }}>
        🗺️ Nearby Attractions
      </h3>
      <p style={{ fontSize: '0.85rem', color: '#888', marginBottom: '1rem' }}>
        Real-time data from OpenStreetMap · 3km radius
      </p>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              padding: '6px 14px', borderRadius: '20px', border: 'none', cursor: 'pointer',
              background: filter === f ? '#222' : '#f0f0f0',
              color: filter === f ? 'white' : '#333',
              fontSize: '0.8rem', fontWeight: '600', textTransform: 'capitalize'
            }}>{f}</button>
        ))}
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#667eea' }}>
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🗺️</div>
          <p style={{ margin: 0, fontSize: '0.9rem' }}>Fetching real nearby places...</p>
        </div>
      )}

      {error && !loading && (
        <div style={{ padding: '1rem', background: '#fff0f0', borderRadius: '10px', color: '#cc0000', fontSize: '0.85rem' }}>
          {error}
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {filtered.map((place) => (
            <div key={place.id} style={{
              display: 'flex', gap: '12px', alignItems: 'center',
              padding: '14px', borderRadius: '12px',
              background: getBg(place.category),
              border: '1px solid rgba(0,0,0,0.06)'
            }}>
              <div style={{ fontSize: '1.8rem' }}>{getIcon(place.category, place.type)}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#222', marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{place.name}</div>
                <div style={{ fontSize: '0.78rem', color: '#666', textTransform: 'capitalize' }}>{place.type}</div>
                <div style={{ fontSize: '0.78rem', color: '#888', marginTop: '2px' }}>📍 {place.distance}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
