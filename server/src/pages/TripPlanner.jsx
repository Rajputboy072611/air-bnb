import { useState } from 'react';
import api from '../services/api';

export default function TripPlanner() {
  const [form, setForm] = useState({ destination: '', days: '', budget: '', travelers: '1' });
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setPlan(null);
    try {
      const { data } = await api.post('/ai/trip-plan', form);
      setPlan(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong, please try again!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', fontFamily: "'Segoe UI', sans-serif" }}>
      
      {/* Hero Section */}
      <div style={{ background: 'rgba(0,0,0,0.3)', padding: '60px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>✈️</div>
        <h1 style={{ color: 'white', fontSize: '3rem', fontWeight: '800', margin: '0 0 10px 0', letterSpacing: '-1px' }}>AI Trip Planner</h1>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1.2rem', margin: 0 }}>Tell us your dream destination — we'll plan the perfect trip!</p>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>

        {/* Form Card */}
        <div style={{ background: 'white', borderRadius: '24px', padding: '40px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)', marginBottom: '30px' }}>
          <h2 style={{ margin: '0 0 30px 0', color: '#1a1a2e', fontSize: '1.5rem', fontWeight: '700' }}>Plan Your Trip</h2>
          
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontWeight: '600', color: '#444', marginBottom: '8px', fontSize: '0.9rem' }}>📍 DESTINATION</label>
                <input
                  type="text"
                  placeholder="e.g. Goa, Manali, Jaipur, Kerala..."
                  value={form.destination}
                  onChange={e => setForm({...form, destination: e.target.value})}
                  required
                  style={{ width: '100%', padding: '14px 16px', border: '2px solid #e8e8e8', borderRadius: '12px', fontSize: '1rem', outline: 'none', boxSizing: 'border-box', transition: 'border 0.2s' }}
                  onFocus={e => e.target.style.borderColor = '#667eea'}
                  onBlur={e => e.target.style.borderColor = '#e8e8e8'}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: '600', color: '#444', marginBottom: '8px', fontSize: '0.9rem' }}>📅 NUMBER OF DAYS</label>
                <input
                  type="number"
                  placeholder="3"
                  min="1" max="14"
                  value={form.days}
                  onChange={e => setForm({...form, days: e.target.value})}
                  required
                  style={{ width: '100%', padding: '14px 16px', border: '2px solid #e8e8e8', borderRadius: '12px', fontSize: '1rem', outline: 'none', boxSizing: 'border-box' }}
                  onFocus={e => e.target.style.borderColor = '#667eea'}
                  onBlur={e => e.target.style.borderColor = '#e8e8e8'}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: '600', color: '#444', marginBottom: '8px', fontSize: '0.9rem' }}>💰 TOTAL BUDGET (₹)</label>
                <input
                  type="number"
                  placeholder="10000"
                  min="1000"
                  value={form.budget}
                  onChange={e => setForm({...form, budget: e.target.value})}
                  required
                  style={{ width: '100%', padding: '14px 16px', border: '2px solid #e8e8e8', borderRadius: '12px', fontSize: '1rem', outline: 'none', boxSizing: 'border-box' }}
                  onFocus={e => e.target.style.borderColor = '#667eea'}
                  onBlur={e => e.target.style.borderColor = '#e8e8e8'}
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontWeight: '600', color: '#444', marginBottom: '8px', fontSize: '0.9rem' }}>👥 NUMBER OF TRAVELERS</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {[1,2,3,4,5,6].map(n => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setForm({...form, travelers: String(n)})}
                      style={{
                        width: '48px', height: '48px', borderRadius: '12px', border: '2px solid',
                        borderColor: form.travelers === String(n) ? '#667eea' : '#e8e8e8',
                        background: form.travelers === String(n) ? '#667eea' : 'white',
                        color: form.travelers === String(n) ? 'white' : '#444',
                        fontWeight: '700', fontSize: '1rem', cursor: 'pointer'
                      }}
                    >{n}</button>
                  ))}
                  <input
                    type="number"
                    placeholder="7+"
                    min="7" max="50"
                    value={Number(form.travelers) > 6 ? form.travelers : ''}
                    onChange={e => setForm({...form, travelers: e.target.value})}
                    style={{ width: '70px', padding: '10px', border: '2px solid #e8e8e8', borderRadius: '12px', fontSize: '1rem', outline: 'none', textAlign: 'center' }}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '16px', background: loading ? '#ccc' : 'linear-gradient(135deg, #667eea, #764ba2)',
                color: 'white', border: 'none', borderRadius: '14px', fontSize: '1.1rem',
                fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer', letterSpacing: '0.5px'
              }}
            >
              {loading ? '⏳ Planning your perfect trip...' : '✨ Generate My Trip Plan'}
            </button>
          </form>

          {error && (
            <div style={{ marginTop: '16px', padding: '14px', background: '#fff0f0', border: '1px solid #ffcccc', borderRadius: '10px', color: '#cc0000', textAlign: 'center' }}>
              ⚠️ {error}
            </div>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '24px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ fontSize: '4rem', animation: 'pulse 1s infinite' }}>🤖</div>
            <h3 style={{ color: '#667eea', marginTop: '16px' }}>AI is crafting your perfect itinerary...</h3>
            <p style={{ color: '#888' }}>This may take a few seconds</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '20px' }}>
              {['🏨','🗺️','🍽️','📸'].map((e, i) => (
                <span key={i} style={{ fontSize: '1.5rem', opacity: 0.6 }}>{e}</span>
              ))}
            </div>
          </div>
        )}

        {/* Plan Result */}
        {plan && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {/* Summary */}
            <div style={{ background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }}>
              <h2 style={{ margin: '0 0 16px 0', color: '#1a1a2e', fontSize: '1.6rem' }}>🗺️ Trip Overview</h2>
              <p style={{ color: '#555', lineHeight: '1.7', fontSize: '1rem', margin: '0 0 20px 0' }}>{plan.summary}</p>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ background: 'linear-gradient(135deg, #11998e, #38ef7d)', borderRadius: '14px', padding: '16px 24px', color: 'white' }}>
                  <div style={{ fontSize: '0.8rem', opacity: 0.85, fontWeight: '600' }}>ESTIMATED COST</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>₹{plan.totalEstimatedCost?.toLocaleString()}</div>
                </div>
                {plan.recommendedHotel && (
                  <div style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', borderRadius: '14px', padding: '16px 24px', color: 'white' }}>
                    <div style={{ fontSize: '0.8rem', opacity: 0.85, fontWeight: '600' }}>RECOMMENDED HOTEL</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: '700' }}>🏨 {plan.recommendedHotel}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Day by Day */}
            <div style={{ background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }}>
              <h2 style={{ margin: '0 0 24px 0', color: '#1a1a2e', fontSize: '1.6rem' }}>📅 Day by Day Itinerary</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {plan.days?.map((day) => (
                  <div key={day.day} style={{ border: '2px solid #f0f0f0', borderRadius: '16px', overflow: 'hidden' }}>
                    <div style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, color: 'white', fontWeight: '700' }}>Day {day.day}: {day.title}</h3>
                      <span style={{ background: 'rgba(255,255,255,0.25)', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' }}>₹{day.estimatedCost?.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0' }}>
                      {[
                        { time: '🌅 Morning', content: day.morning, bg: '#fffbf0' },
                        { time: '☀️ Afternoon', content: day.afternoon, bg: '#f0f7ff' },
                        { time: '🌙 Evening', content: day.evening, bg: '#f5f0ff' },
                      ].map((slot, i) => (
                        <div key={i} style={{ background: slot.bg, padding: '16px', borderRight: i < 2 ? '1px solid #eee' : 'none' }}>
                          <div style={{ fontWeight: '700', fontSize: '0.85rem', color: '#555', marginBottom: '8px' }}>{slot.time}</div>
                          <div style={{ color: '#333', fontSize: '0.9rem', lineHeight: '1.5' }}>{slot.content}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tips */}
            {plan.tips?.length > 0 && (
              <div style={{ background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }}>
                <h2 style={{ margin: '0 0 20px 0', color: '#1a1a2e', fontSize: '1.6rem' }}>💡 Travel Tips</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {plan.tips.map((tip, i) => (
                    <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '14px', background: '#f8f9ff', borderRadius: '12px', borderLeft: '4px solid #667eea' }}>
                      <span style={{ color: '#667eea', fontWeight: '800', minWidth: '24px' }}>{i + 1}.</span>
                      <span style={{ color: '#444', lineHeight: '1.6' }}>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Plan Again Button */}
            <button
              onClick={() => { setPlan(null); setForm({ destination: '', days: '', budget: '', travelers: '1' }); window.scrollTo(0,0); }}
              style={{ padding: '16px', background: 'white', color: '#667eea', border: '2px solid #667eea', borderRadius: '14px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer' }}
            >
              🔄 Plan Another Trip
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
