import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const QUICK_PROMPTS = [
  '🏖️ Best beaches in Goa?',
  '❄️ Manali in December?',
  '💑 Honeymoon destinations?',
  '👨‍👩‍👧 Family trip Kerala?',
  '💰 Budget trip ₹10,000?',
  '🎒 Solo travel tips?',
  '🌄 Hill stations near Delhi?',
  '🍽️ Best food cities India?',
];

const MODES = [
  { id: 'travel', icon: '🗺️', label: 'Travel Guide', placeholder: 'Ask about destinations, places to visit...' },
  { id: 'hotel', icon: '🏨', label: 'Hotel Expert', placeholder: 'Ask about hotels, rooms, amenities...' },
  { id: 'budget', icon: '💰', label: 'Budget Planner', placeholder: 'Ask about costs, saving tips...' },
  { id: 'food', icon: '🍽️', label: 'Food Guide', placeholder: 'Ask about local cuisine, restaurants...' },
  { id: 'emergency', icon: '🚨', label: 'Travel Help', placeholder: 'Having a travel problem? Ask here...' },
];

export default function AIGuide() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Namaste ${user?.name?.split(' ')[0] || ''}! 🙏\n\nI'm your **StayEase AI Travel Guide** — think of me as your knowledgeable local friend who knows India travel inside out!\n\n**What I can do for you:**\n🗺️ Plan detailed itineraries\n🏨 Recommend perfect hotels & rooms\n💰 Budget planning & money-saving tips\n🍽️ Local food & hidden gems\n🚗 Transport & getting around\n🌤️ Best time to visit anywhere\n🚨 Solve travel problems instantly\n\nOr use the **Trip Planner** on the right to get a complete day-by-day itinerary!\n\nWhat's your next adventure? ✈️` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeMode, setActiveMode] = useState('travel');
  const [isTyping, setIsTyping] = useState(false);

  // Trip Planner State
  const [form, setForm] = useState({ destination: '', days: '', budget: '', travelers: '1' });
  const [plan, setPlan] = useState(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState('');
  const [activeTab, setActiveTab] = useState('chat'); // mobile: chat or planner

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const formatMessage = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
  };

  const sendMessage = async (msg) => {
    const messageToSend = msg || input;
    if (!messageToSend.trim() || loading) return;
    setMessages(prev => [...prev, { role: 'user', content: messageToSend }]);
    setInput('');
    setLoading(true);
    setIsTyping(true);
    try {
      const { data } = await api.post('/ai/chat', {
        message: messageToSend,
        history: messages.slice(-8),
        context: { userId: user?.id, mode: activeMode }
      });
      setIsTyping(false);
      setMessages(prev => [...prev, { role: 'assistant', content: data.data.reply }]);
    } catch {
      setIsTyping(false);
      setMessages(prev => [...prev, { role: 'assistant', content: '😔 Connection issue! Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handlePlanSubmit = async (e) => {
    e.preventDefault();
    setPlanLoading(true);
    setPlanError('');
    setPlan(null);
    try {
      const { data } = await api.post('/ai/trip-plan', form);
      setPlan(data.data);
      // Also send to chat
      setMessages(prev => [...prev, 
        { role: 'user', content: `Plan a ${form.days}-day trip to ${form.destination} for ₹${form.budget}` },
        { role: 'assistant', content: `✅ I've created your **${form.days}-day ${form.destination} trip plan** on the right! Total estimated cost: **₹${data.data.totalEstimatedCost?.toLocaleString()}**\n\nWant me to explain any part of the plan or suggest alternatives? Just ask! 🗺️` }
      ]);
      setActiveTab('chat');
    } catch (err) {
      setPlanError(err.response?.data?.message || 'Something went wrong!');
    } finally {
      setPlanLoading(false);
    }
  };

  return (
    <div style={{ height: 'calc(100vh - 64px)', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', fontFamily: "'Segoe UI', sans-serif", display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <div style={{ background: 'rgba(0,0,0,0.25)', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ fontSize: '2rem' }}>🤖</div>
          <div>
            <h1 style={{ color: 'white', margin: 0, fontSize: '1.4rem', fontWeight: '800' }}>StayEase AI Guide</h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0, fontSize: '0.8rem' }}>● Your Personal India Travel Expert</p>
          </div>
        </div>

        {/* Mobile Tab Switch */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {['chat', 'planner'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{ padding: '8px 16px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem',
                background: activeTab === tab ? 'white' : 'rgba(255,255,255,0.2)',
                color: activeTab === tab ? '#667eea' : 'white' }}>
              {tab === 'chat' ? '💬 Chat' : '✈️ Planner'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 420px', gap: '0', overflow: 'hidden', padding: '16px', paddingTop: '12px', gap: '16px' }}>

        {/* LEFT — Chat */}
        <div style={{ background: 'white', borderRadius: '20px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.2)' }}>

          {/* Mode Selector */}
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', display: 'flex', gap: '6px', overflowX: 'auto', flexShrink: 0 }}>
            {MODES.map(mode => (
              <button key={mode.id} onClick={() => setActiveMode(mode.id)}
                style={{ whiteSpace: 'nowrap', padding: '6px 14px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem', transition: 'all 0.2s',
                  background: activeMode === mode.id ? 'linear-gradient(135deg, #667eea, #764ba2)' : '#f0f4ff',
                  color: activeMode === mode.id ? 'white' : '#667eea' }}>
                {mode.icon} {mode.label}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', background: '#fafbff' }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: '8px' }}>
                {msg.role === 'assistant' && (
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>🤖</div>
                )}
                <div style={{
                  maxWidth: '75%', padding: '12px 16px',
                  borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  background: msg.role === 'user' ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'white',
                  color: msg.role === 'user' ? 'white' : '#333',
                  fontSize: '0.9rem', lineHeight: '1.6',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                }}>
                  <span dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }} />
                </div>
                {msg.role === 'user' && (
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#ff385c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', color: 'white', fontWeight: '800', flexShrink: 0 }}>
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🤖</div>
                <div style={{ background: 'white', padding: '12px 16px', borderRadius: '18px 18px 18px 4px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#667eea', animation: `bounce 1s infinite ${i*0.2}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Prompts */}
          <div style={{ padding: '8px 12px', display: 'flex', gap: '6px', overflowX: 'auto', borderTop: '1px solid #f0f0f0', flexShrink: 0 }}>
            {QUICK_PROMPTS.map((q, i) => (
              <button key={i} onClick={() => sendMessage(q)}
                style={{ whiteSpace: 'nowrap', padding: '5px 12px', background: '#f0f4ff', color: '#667eea', border: '1px solid #e0e7ff', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}>
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding: '12px', borderTop: '1px solid #f0f0f0', display: 'flex', gap: '8px', flexShrink: 0 }}>
            <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }}}
              placeholder={MODES.find(m => m.id === activeMode)?.placeholder}
              style={{ flex: 1, padding: '12px 16px', border: '2px solid #e8e8e8', borderRadius: '12px', fontSize: '0.9rem', outline: 'none' }}
              onFocus={e => e.target.style.borderColor = '#667eea'}
              onBlur={e => e.target.style.borderColor = '#e8e8e8'}
            />
            <button onClick={() => sendMessage()} disabled={loading || !input.trim()}
              style={{ padding: '12px 18px', background: loading || !input.trim() ? '#ccc' : 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', borderRadius: '12px', cursor: loading || !input.trim() ? 'not-allowed' : 'pointer', fontSize: '1.1rem' }}>
              ➤
            </button>
          </div>
        </div>

        {/* RIGHT — Trip Planner */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>

          {/* Planner Form */}
          <div style={{ background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 10px 40px rgba(0,0,0,0.2)', flexShrink: 0 }}>
            <h3 style={{ margin: '0 0 16px', color: '#1a1a2e', fontSize: '1.1rem', fontWeight: '800' }}>✈️ Trip Planner</h3>
            <form onSubmit={handlePlanSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#888', display: 'block', marginBottom: '4px' }}>📍 DESTINATION</label>
                <input placeholder="Goa, Manali, Kerala..." value={form.destination}
                  onChange={e => setForm({...form, destination: e.target.value})} required
                  style={{ width: '100%', padding: '10px 14px', border: '2px solid #e8e8e8', borderRadius: '10px', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                  onFocus={e => e.target.style.borderColor = '#667eea'}
                  onBlur={e => e.target.style.borderColor = '#e8e8e8'}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#888', display: 'block', marginBottom: '4px' }}>📅 DAYS</label>
                  <input type="number" placeholder="3" min="1" max="14" value={form.days}
                    onChange={e => setForm({...form, days: e.target.value})} required
                    style={{ width: '100%', padding: '10px 14px', border: '2px solid #e8e8e8', borderRadius: '10px', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                    onFocus={e => e.target.style.borderColor = '#667eea'}
                    onBlur={e => e.target.style.borderColor = '#e8e8e8'}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#888', display: 'block', marginBottom: '4px' }}>💰 BUDGET (₹)</label>
                  <input type="number" placeholder="15000" min="1000" value={form.budget}
                    onChange={e => setForm({...form, budget: e.target.value})} required
                    style={{ width: '100%', padding: '10px 14px', border: '2px solid #e8e8e8', borderRadius: '10px', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
                    onFocus={e => e.target.style.borderColor = '#667eea'}
                    onBlur={e => e.target.style.borderColor = '#e8e8e8'}
                  />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#888', display: 'block', marginBottom: '6px' }}>👥 TRAVELERS</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {[1,2,3,4,5,6].map(n => (
                    <button key={n} type="button" onClick={() => setForm({...form, travelers: String(n)})}
                      style={{ width: '36px', height: '36px', borderRadius: '8px', border: '2px solid', cursor: 'pointer', fontWeight: '700', fontSize: '0.9rem', transition: 'all 0.2s',
                        borderColor: form.travelers === String(n) ? '#667eea' : '#e8e8e8',
                        background: form.travelers === String(n) ? '#667eea' : 'white',
                        color: form.travelers === String(n) ? 'white' : '#444' }}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              {planError && <div style={{ padding: '8px 12px', background: '#fff0f0', borderRadius: '8px', color: '#cc0000', fontSize: '0.82rem' }}>⚠️ {planError}</div>}
              <button type="submit" disabled={planLoading}
                style={{ padding: '12px', background: planLoading ? '#ccc' : 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', borderRadius: '12px', fontWeight: '800', fontSize: '0.95rem', cursor: planLoading ? 'not-allowed' : 'pointer' }}>
                {planLoading ? '⏳ Planning...' : '✨ Generate Trip Plan'}
              </button>
            </form>
          </div>

          {/* Plan Result */}
          {planLoading && (
            <div style={{ background: 'white', borderRadius: '20px', padding: '24px', textAlign: 'center', boxShadow: '0 10px 40px rgba(0,0,0,0.2)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🤖</div>
              <p style={{ color: '#667eea', fontWeight: '700', margin: 0 }}>AI is crafting your perfect itinerary...</p>
            </div>
          )}

          {plan && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Summary */}
              <div style={{ background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 10px 40px rgba(0,0,0,0.2)' }}>
                <h3 style={{ margin: '0 0 10px', color: '#1a1a2e', fontSize: '1rem', fontWeight: '800' }}>📋 Trip Overview</h3>
                <p style={{ color: '#555', fontSize: '0.88rem', lineHeight: '1.6', margin: '0 0 12px' }}>{plan.summary}</p>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <div style={{ background: 'linear-gradient(135deg, #11998e, #38ef7d)', borderRadius: '10px', padding: '10px 16px', color: 'white' }}>
                    <div style={{ fontSize: '0.7rem', opacity: 0.9 }}>TOTAL COST</div>
                    <div style={{ fontWeight: '800', fontSize: '1.1rem' }}>₹{plan.totalEstimatedCost?.toLocaleString()}</div>
                  </div>
                  {plan.recommendedHotel && (
                    <div style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', borderRadius: '10px', padding: '10px 16px', color: 'white' }}>
                      <div style={{ fontSize: '0.7rem', opacity: 0.9 }}>RECOMMENDED</div>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>🏨 {plan.recommendedHotel}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Days */}
              {plan.days?.map(day => (
                <div key={day.day} style={{ background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.2)' }}>
                  <div style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'white', fontWeight: '800', fontSize: '0.9rem' }}>Day {day.day}: {day.title}</span>
                    <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '2px 10px', borderRadius: '20px', fontSize: '0.78rem' }}>₹{day.estimatedCost?.toLocaleString()}</span>
                  </div>
                  <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {[['🌅 Morning', day.morning, '#fffbf0'], ['☀️ Afternoon', day.afternoon, '#f0f7ff'], ['🌙 Evening', day.evening, '#f5f0ff']].map(([time, content, bg]) => (
                      <div key={time} style={{ background: bg, borderRadius: '8px', padding: '8px 12px' }}>
                        <div style={{ fontWeight: '700', fontSize: '0.75rem', color: '#555', marginBottom: '2px' }}>{time}</div>
                        <div style={{ fontSize: '0.82rem', color: '#333', lineHeight: '1.4' }}>{content}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Tips */}
              {plan.tips?.length > 0 && (
                <div style={{ background: 'white', borderRadius: '16px', padding: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.2)' }}>
                  <h4 style={{ margin: '0 0 10px', color: '#1a1a2e', fontSize: '0.95rem' }}>💡 Travel Tips</h4>
                  {plan.tips.map((tip, i) => (
                    <div key={i} style={{ display: 'flex', gap: '8px', padding: '8px 0', borderBottom: i < plan.tips.length-1 ? '1px solid #f0f0f0' : 'none' }}>
                      <span style={{ color: '#667eea', fontWeight: '800', minWidth: '20px', fontSize: '0.85rem' }}>{i+1}.</span>
                      <span style={{ color: '#444', fontSize: '0.85rem', lineHeight: '1.5' }}>{tip}</span>
                    </div>
                  ))}
                </div>
              )}

              <button onClick={() => { setPlan(null); setForm({ destination: '', days: '', budget: '', travelers: '1' }); }}
                style={{ padding: '12px', background: 'white', color: '#667eea', border: '2px solid white', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem' }}>
                🔄 Plan Another Trip
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
      `}</style>
    </div>
  );
}
