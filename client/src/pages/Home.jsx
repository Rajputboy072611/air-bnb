import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { getImage } from '../utils/images'

const ratings = ['4.8', '4.9', '4.7', '5.0', '4.6', '4.8', '4.9', '4.7', '4.8', '4.9', '4.7', '4.8']

export default function Home() {
  const [hotels, setHotels] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [listening, setListening] = useState(false)
  const [voiceMsg, setVoiceMsg] = useState('')
  const recognitionRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/hotels').then(res => {
      setHotels(res.data.data)
      setLoading(false)
    })
  }, [])

  const startVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setVoiceMsg('Voice not supported. Enable in about:config!')
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.interimResults = true
    recognition.continuous = false
    recognitionRef.current = recognition
    let finalTranscript = ''

    recognition.onstart = () => { setListening(true); setVoiceMsg('Listening...'); finalTranscript = '' }
    recognition.onresult = (event) => {
      let interim = ''
      finalTranscript = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript
        if (event.results[i].isFinal) finalTranscript += t
        else interim += t
      }
      if (interim) setVoiceMsg(`Hearing: "${interim}"`)
      if (finalTranscript) {
        setSearch(finalTranscript.trim())
        setVoiceMsg(`Searched: "${finalTranscript.trim()}"`)
        setTimeout(() => setVoiceMsg(''), 3000)
      }
    }
    recognition.onerror = (e) => {
      setVoiceMsg(e.error === 'no-speech' ? 'No speech detected!' : `Error: ${e.error}`)
      setListening(false)
      setTimeout(() => setVoiceMsg(''), 3000)
    }
    recognition.onend = () => setListening(false)
    recognition.start()
  }

  const stopVoiceSearch = () => { recognitionRef.current?.stop(); setListening(false) }

  const filtered = hotels.filter(h =>
    h.name.toLowerCase().includes(search.toLowerCase()) ||
    h.city.toLowerCase().includes(search.toLowerCase()) ||
    h.description?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ background: '#f7f7f7', minHeight: '100vh' }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #ff385c, #bd1e59)', padding: '3rem 2rem 4rem', textAlign: 'center', color: 'white' }}>
        <h1 style={{ fontSize: '2.8rem', fontWeight: '800', margin: '0 0 0.5rem' }}>Find your perfect stay</h1>
        <p style={{ fontSize: '1.1rem', opacity: '0.9', marginBottom: '2rem' }}>Discover amazing hotels across India</p>

        <div style={{ display: 'inline-flex', alignItems: 'center', background: 'white', borderRadius: '50px', padding: '0.6rem 0.6rem 0.6rem 1.2rem', boxShadow: '0 4px 20px rgba(0,0,0,0.25)', width: '100%', maxWidth: '560px', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.1rem' }}>&#128269;</span>
          <input
            placeholder="Search city or hotel name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ border: 'none', outline: 'none', fontSize: '1rem', color: '#333', background: 'transparent', flex: 1 }}
          />
          <button
            onClick={listening ? stopVoiceSearch : startVoiceSearch}
            style={{
              background: listening ? '#ef4444' : 'linear-gradient(135deg, #ff385c, #bd1e59)',
              border: 'none', borderRadius: '50px', padding: '0.6rem 1.2rem',
              color: 'white', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '700',
              transition: 'all 0.3s',
            }}
          >
            {listening ? 'Stop' : 'Voice Search'}
          </button>
        </div>

        {voiceMsg && (
          <div style={{ marginTop: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '20px', padding: '0.5rem 1.5rem', display: 'inline-block', fontSize: '0.9rem' }}>
            {voiceMsg}
          </div>
        )}
      </div>

      {/* Listening Overlay */}
      {listening && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.75)', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
          <div style={{ fontSize: '5rem' }}>&#127908;</div>
          <h2 style={{ fontSize: '2rem', marginTop: '1rem' }}>Listening...</h2>
          <p style={{ opacity: '0.8' }}>Say: "Goa beach hotel" or "Manali resort"</p>
          {voiceMsg && <p style={{ background: 'rgba(255,255,255,0.2)', padding: '0.5rem 1.5rem', borderRadius: '20px' }}>{voiceMsg}</p>}
          <button onClick={stopVoiceSearch} style={{ marginTop: '2rem', background: '#ff385c', border: 'none', color: 'white', padding: '0.8rem 2rem', borderRadius: '30px', fontSize: '1rem', cursor: 'pointer' }}>Stop</button>
        </div>
      )}

      {/* Hotels Grid */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
        <h2 style={{ color: '#333', marginBottom: '1.5rem', fontSize: '1.8rem' }}>
          {search ? `Results for "${search}"` : 'Popular Hotels'}
        </h2>
        {loading && <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>Loading hotels...</div>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {filtered.map((hotel, i) => (
            <div key={hotel.id}
              onClick={() => navigate(`/hotels/${hotel.id}`)}
              style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.1)', cursor: 'pointer', transition: 'all 0.3s', background: 'white' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.15)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 16px rgba(0,0,0,0.1)' }}
            >
              <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
                <img
                  src={getImage(hotel.city)}
                  alt={hotel.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  crossOrigin="anonymous" onError={e => { e.target.src = 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80' }}
                />
                <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'white', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>&#10084;</div>
                <div style={{ position: 'absolute', top: '12px', left: '12px', background: 'rgba(0,0,0,0.6)', color: 'white', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>Guest Favourite</div>
              </div>
              <div style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.3rem' }}>
                  <h3 style={{ margin: 0, color: '#222', fontSize: '1rem', fontWeight: '600' }}>{hotel.name}</h3>
                  <span style={{ color: '#333', fontSize: '0.9rem' }}>&#11088; {ratings[i % ratings.length]}</span>
                </div>
                <p style={{ color: '#666', margin: '0 0 0.3rem', fontSize: '0.9rem' }}>&#128205; {hotel.city}, {hotel.country}</p>
                <p style={{ color: '#888', margin: '0 0 0.8rem', fontSize: '0.85rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{hotel.description}</p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <p style={{ margin: 0 }}>
                    {hotel.rooms?.length > 0 ? (
                      <>
                        <span style={{ fontWeight: '700', color: '#222', fontSize: '1rem' }}>&#8377;{Math.min(...hotel.rooms.map(r => r.price)).toLocaleString()}</span>
                        <span style={{ color: '#666', fontSize: '0.85rem' }}> /night</span>
                      </>
                    ) : (
                      <span style={{ color: '#ff385c', fontSize: '0.85rem' }}>No rooms yet</span>
                    )}
                  </p>
                  {hotel.rooms?.length > 0 && (
                    <span style={{ background: '#f0fff4', color: '#22c55e', padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600' }}>
                      {hotel.rooms.length} room{hotel.rooms.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
          {!loading && filtered.length === 0 && (
            <p style={{ textAlign: 'center', color: '#888', gridColumn: '1/-1', padding: '3rem' }}>No hotels found for "{search}"</p>
          )}
        </div>
      </div>
    </div>
  )
}
