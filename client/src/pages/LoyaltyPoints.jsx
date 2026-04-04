import { useState, useEffect } from 'react';
import api from '../services/api';

export default function LoyaltyPoints() {
  const [loyalty, setLoyalty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);
  const [redeemPoints, setRedeemPoints] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchLoyalty();
  }, []);

  const fetchLoyalty = async () => {
    try {
      const { data } = await api.get('/loyalty');
      setLoyalty(data.data);
    } catch (err) {
      setMessage('Failed to load points');
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async () => {
    if (!redeemPoints || redeemPoints < 100) return setMessage('Minimum 100 points redeem kar sakte hain');
    setRedeeming(true);
    try {
      const { data } = await api.post('/loyalty/redeem', { points: parseInt(redeemPoints) });
      setLoyalty(data.data);
      setMessage(`✅ ${redeemPoints} points redeemed successfully!`);
      setRedeemPoints('');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Redeem failed');
    } finally {
      setRedeeming(false);
    }
  };

  const getTierInfo = (points) => {
    if (points >= 5000) return { tier: 'Platinum', color: '#a78bfa', bg: 'linear-gradient(135deg, #7c3aed, #a78bfa)', icon: '💎' };
    if (points >= 2000) return { tier: 'Gold', color: '#f59e0b', bg: 'linear-gradient(135deg, #d97706, #fbbf24)', icon: '🥇' };
    if (points >= 500) return { tier: 'Silver', color: '#6b7280', bg: 'linear-gradient(135deg, #4b5563, #9ca3af)', icon: '🥈' };
    return { tier: 'Bronze', color: '#92400e', bg: 'linear-gradient(135deg, #92400e, #d97706)', icon: '🥉' };
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9ff' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '3rem' }}>⭐</div>
        <p style={{ color: '#667eea', fontWeight: '600' }}>Loading your points...</p>
      </div>
    </div>
  );

  const tierInfo = getTierInfo(loyalty?.points || 0);
  const discountValue = Math.floor((loyalty?.points || 0) / 100);

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9ff', fontFamily: "'Segoe UI', sans-serif" }}>

      {/* Hero */}
      <div style={{ background: tierInfo.bg, padding: '50px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem' }}>{tierInfo.icon}</div>
        <h1 style={{ color: 'white', fontSize: '2.5rem', fontWeight: '800', margin: '10px 0 5px' }}>Loyalty Rewards</h1>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1.1rem', margin: 0 }}>{tierInfo.tier} Member</p>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '30px 20px' }}>

        {/* Points Card */}
        <div style={{ background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', marginBottom: '24px', textAlign: 'center' }}>
          <p style={{ color: '#888', fontSize: '0.9rem', fontWeight: '600', margin: '0 0 8px', letterSpacing: '1px' }}>YOUR TOTAL POINTS</p>
          <div style={{ fontSize: '4rem', fontWeight: '900', color: '#1a1a2e', margin: '0 0 8px' }}>{loyalty?.points?.toLocaleString() || 0}</div>
          <div style={{ display: 'inline-block', background: '#f0fdf4', color: '#16a34a', padding: '6px 16px', borderRadius: '20px', fontWeight: '600', fontSize: '0.9rem' }}>
            💰 Worth ₹{discountValue} discount
          </div>

          {/* Tier Progress */}
          <div style={{ marginTop: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem', color: '#888' }}>
              <span>{tierInfo.tier}</span>
              <span>Next Tier</span>
            </div>
            <div style={{ background: '#f0f0f0', borderRadius: '999px', height: '10px', overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: '999px',
                background: tierInfo.bg,
                width: `${Math.min((loyalty?.points || 0) % 2000 / 20, 100)}%`,
                transition: 'width 1s ease'
              }} />
            </div>
          </div>

          {/* Tier Badges */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '20px', flexWrap: 'wrap' }}>
            {[
              { icon: '🥉', name: 'Bronze', min: 0 },
              { icon: '🥈', name: 'Silver', min: 500 },
              { icon: '🥇', name: 'Gold', min: 2000 },
              { icon: '💎', name: 'Platinum', min: 5000 },
            ].map(t => (
              <div key={t.name} style={{
                padding: '8px 16px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '600',
                background: (loyalty?.points || 0) >= t.min ? '#f0f4ff' : '#f5f5f5',
                color: (loyalty?.points || 0) >= t.min ? '#667eea' : '#aaa',
                border: `2px solid ${(loyalty?.points || 0) >= t.min ? '#667eea' : '#eee'}`
              }}>
                {t.icon} {t.name}
              </div>
            ))}
          </div>
        </div>

        {/* How to Earn */}
        <div style={{ background: 'white', borderRadius: '24px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
          <h2 style={{ margin: '0 0 20px', color: '#1a1a2e', fontSize: '1.3rem', fontWeight: '700' }}>⭐ How to Earn Points</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {[
              { icon: '🏨', text: 'Book a hotel', points: '1 point per ₹100' },
              { icon: '✅', text: 'Complete stay', points: 'Bonus 50 points' },
              { icon: '⭐', text: 'Write a review', points: '25 points' },
              { icon: '👥', text: 'Refer a friend', points: '100 points' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '14px', background: '#f8f9ff', borderRadius: '12px' }}>
                <span style={{ fontSize: '1.5rem' }}>{item.icon}</span>
                <div>
                  <div style={{ fontWeight: '600', color: '#333', fontSize: '0.9rem' }}>{item.text}</div>
                  <div style={{ color: '#667eea', fontSize: '0.8rem', fontWeight: '600' }}>{item.points}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Redeem */}
        <div style={{ background: 'white', borderRadius: '24px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
          <h2 style={{ margin: '0 0 20px', color: '#1a1a2e', fontSize: '1.3rem', fontWeight: '700' }}>🎁 Redeem Points</h2>
          <p style={{ color: '#888', margin: '0 0 16px', fontSize: '0.9rem' }}>100 points = ₹1 discount on your next booking. Minimum 100 points required.</p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              type="number"
              placeholder="Enter points to redeem"
              value={redeemPoints}
              onChange={e => setRedeemPoints(e.target.value)}
              min="100"
              max={loyalty?.points}
              style={{ flex: 1, padding: '14px', border: '2px solid #e8e8e8', borderRadius: '12px', fontSize: '1rem', outline: 'none' }}
              onFocus={e => e.target.style.borderColor = '#667eea'}
              onBlur={e => e.target.style.borderColor = '#e8e8e8'}
            />
            <button
              onClick={handleRedeem}
              disabled={redeeming || !redeemPoints}
              style={{
                padding: '14px 24px', background: 'linear-gradient(135deg, #667eea, #764ba2)',
                color: 'white', border: 'none', borderRadius: '12px', fontWeight: '700',
                cursor: redeeming ? 'not-allowed' : 'pointer', opacity: redeeming ? 0.7 : 1
              }}
            >
              {redeeming ? '...' : 'Redeem'}
            </button>
          </div>
          {redeemPoints >= 100 && (
            <p style={{ color: '#16a34a', fontWeight: '600', margin: '10px 0 0', fontSize: '0.9rem' }}>
              You'll get ₹{Math.floor(redeemPoints / 100)} discount!
            </p>
          )}
          {message && (
            <div style={{ marginTop: '12px', padding: '12px', background: message.includes('✅') ? '#f0fdf4' : '#fff0f0', borderRadius: '10px', color: message.includes('✅') ? '#16a34a' : '#cc0000', fontWeight: '600' }}>
              {message}
            </div>
          )}
        </div>

        {/* History */}
        {loyalty?.history?.length > 0 && (
          <div style={{ background: 'white', borderRadius: '24px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
            <h2 style={{ margin: '0 0 20px', color: '#1a1a2e', fontSize: '1.3rem', fontWeight: '700' }}>📜 Points History</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {loyalty.history.map((h, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: '#f8f9ff', borderRadius: '12px' }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#333', fontSize: '0.9rem' }}>{h.description}</div>
                    <div style={{ color: '#888', fontSize: '0.8rem' }}>{new Date(h.createdAt).toLocaleDateString('en-IN')}</div>
                  </div>
                  <div style={{ fontWeight: '800', fontSize: '1.1rem', color: h.points > 0 ? '#16a34a' : '#cc0000' }}>
                    {h.points > 0 ? '+' : ''}{h.points}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
