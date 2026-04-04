import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const QUICK_PROMPTS = {
  default: ['Best hotels in Goa?', 'Plan 3-day trip to Manali', 'Budget trip tips India', 'Best time to visit Kerala'],
  hotel: ['Tell me about this hotel', 'Which room should I pick?', 'Nearby food options?', 'How to reach from airport?'],
  profile: ['Review my bookings', 'Where should I go next?', 'Best season to revisit?', 'Upgrade my room?'],
  tripplanner: ['Plan budget trip', 'Best honeymoon spots', 'Family trip ideas', 'Solo travel tips'],
};

const GUIDE_MODES = [
  { id: 'travel', icon: '🗺️', label: 'Travel Guide' },
  { id: 'hotel', icon: '🏨', label: 'Hotel Expert' },
  { id: 'budget', icon: '💰', label: 'Budget Planner' },
  { id: 'food', icon: '🍽️', label: 'Food Guide' },
  { id: 'emergency', icon: '🚨', label: 'Travel Help' },
];

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Namaste! 🙏 I'm your **StayEase AI Travel Guide** — like a knowledgeable local friend!\n\nI can help you with:\n🗺️ Destination advice & itineraries\n🏨 Hotel & room recommendations\n💰 Budget planning\n🍽️ Food & local tips\n🚗 Transport guidance\n\nWhat would you like to explore today?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeMode, setActiveMode] = useState('travel');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Get context based on current page
  const getContext = () => {
    const path = location.pathname;
    const context = {};
    if (user?.id) context.userId = user.id;
    if (path.includes('/hotels/')) {
      const hotelId = path.split('/hotels/')[1];
      if (hotelId) context.hotelId = hotelId;
    }
    if (path.includes('/trip-planner')) context.page = 'tripplanner';
    return context;
  };

  const getQuickPrompts = () => {
    const path = location.pathname;
    if (path.includes('/hotels/')) return QUICK_PROMPTS.hotel;
    if (path.includes('/profile')) return QUICK_PROMPTS.profile;
    if (path.includes('/trip-planner')) return QUICK_PROMPTS.tripplanner;
    return QUICK_PROMPTS.default;
  };

  const formatMessage = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
  };

  const sendMessage = async (msg) => {
    const messageToSend = msg || input;
    if (!messageToSend.trim() || loading) return;
    const userMsg = { role: 'user', content: messageToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setIsTyping(true);
    try {
      const context = getContext();
      // Add mode context
      context.mode = activeMode;
      const { data } = await api.post('/ai/chat', {
        message: messageToSend,
        history: messages.slice(-8),
        context
      });
      setIsTyping(false);
      setMessages(prev => [...prev, { role: 'assistant', content: data.data.reply }]);
    } catch {
      setIsTyping(false);
      setMessages(prev => [...prev, { role: 'assistant', content: '😔 Sorry, connection issue! Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: `Chat cleared! 🔄 How can I help you?` }]);
  };

  const width = expanded ? '520px' : '380px';
  const height = expanded ? '620px' : '520px';

  return (
    <>
      {/* Floating Button */}
      <button onClick={() => { setOpen(!open); setTimeout(() => inputRef.current?.focus(), 100); }}
        style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 1000,
          width: '64px', height: '64px', borderRadius: '50%',
          background: open ? '#ff385c' : 'linear-gradient(135deg, #667eea, #764ba2)',
          border: 'none', cursor: 'pointer',
          boxShadow: '0 4px 24px rgba(102,126,234,0.6)',
          fontSize: '1.6rem', color: 'white',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.3s ease',
        }}>
        {open ? '✕' : '🤖'}
      </button>

      {/* Pulse ring */}
      {!open && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 999,
          width: '64px', height: '64px', borderRadius: '50%',
          background: 'rgba(102,126,234,0.3)',
          animation: 'pulse 2s infinite',
          pointerEvents: 'none'
        }} />
      )}

      {open && (
        <div style={{
          position: 'fixed', bottom: '100px', right: '24px', zIndex: 1000,
          width, height, background: 'white',
          borderRadius: '24px', boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          fontFamily: "'Segoe UI', sans-serif",
          transition: 'all 0.3s ease',
        }}>

          {/* Header */}
          <div style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', padding: '14px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>🤖</div>
                <div>
                  <div style={{ color: 'white', fontWeight: '800', fontSize: '0.95rem' }}>StayEase AI Guide</div>
                  <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.72rem' }}>● Always Online · Knows India Travel</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => setExpanded(!expanded)}
                  style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', width: '28px', height: '28px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem' }}>
                  {expanded ? '⊡' : '⊞'}
                </button>
                <button onClick={clearChat}
                  style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', width: '28px', height: '28px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem' }}>
                  🗑️
                </button>
              </div>
            </div>

            {/* Mode Selector */}
            <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
              {GUIDE_MODES.map(mode => (
                <button key={mode.id} onClick={() => setActiveMode(mode.id)}
                  style={{
                    whiteSpace: 'nowrap', padding: '4px 10px',
                    background: activeMode === mode.id ? 'white' : 'rgba(255,255,255,0.15)',
                    color: activeMode === mode.id ? '#667eea' : 'white',
                    border: 'none', borderRadius: '20px',
                    fontSize: '0.72rem', fontWeight: '700', cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}>
                  {mode.icon} {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px', background: '#fafbff' }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: '6px' }}>
                {msg.role === 'assistant' && (
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', flexShrink: 0 }}>🤖</div>
                )}
                <div style={{
                  maxWidth: '80%', padding: '10px 14px',
                  borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  background: msg.role === 'user' ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'white',
                  color: msg.role === 'user' ? 'white' : '#333',
                  fontSize: '0.88rem', lineHeight: '1.6',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  dangerouslySetInnerHTML: undefined
                }}>
                  <span dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }} />
                </div>
                {msg.role === 'user' && (
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#ff385c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: 'white', fontWeight: '700', flexShrink: 0 }}>
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>🤖</div>
                <div style={{ background: 'white', padding: '10px 16px', borderRadius: '18px 18px 18px 4px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                  <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#667eea', animation: `bounce 1s infinite ${i * 0.2}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Prompts */}
          <div style={{ padding: '8px 12px', display: 'flex', gap: '6px', overflowX: 'auto', borderTop: '1px solid #f0f0f0', background: 'white' }}>
            {getQuickPrompts().map((q, i) => (
              <button key={i} onClick={() => sendMessage(q)}
                style={{ whiteSpace: 'nowrap', padding: '5px 12px', background: '#f0f4ff', color: '#667eea', border: '1px solid #e0e7ff', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}>
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding: '12px', borderTop: '1px solid #f0f0f0', display: 'flex', gap: '8px', background: 'white' }}>
            <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
              placeholder={`Ask your ${GUIDE_MODES.find(m => m.id === activeMode)?.label}...`}
              style={{ flex: 1, padding: '10px 14px', border: '2px solid #e8e8e8', borderRadius: '12px', fontSize: '0.88rem', outline: 'none', background: '#fafbff' }}
              onFocus={e => e.target.style.borderColor = '#667eea'}
              onBlur={e => e.target.style.borderColor = '#e8e8e8'}
            />
            <button onClick={() => sendMessage()} disabled={loading || !input.trim()}
              style={{ padding: '10px 16px', background: loading || !input.trim() ? '#ccc' : 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', borderRadius: '12px', cursor: loading || !input.trim() ? 'not-allowed' : 'pointer', fontSize: '1rem', transition: 'all 0.2s' }}>
              ➤
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse { 0%, 100% { transform: scale(1); opacity: 0.7; } 50% { transform: scale(1.3); opacity: 0; } }
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
      `}</style>
    </>
  );
}
