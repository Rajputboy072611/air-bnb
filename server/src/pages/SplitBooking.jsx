import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function SplitBooking() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [split, setSplit] = useState(null);
  const [participants, setParticipants] = useState([{ name: '', email: '' }, { name: '', email: '' }]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get(`/split/${bookingId}`);
        setSplit(data.data);
      } catch {
        // No split yet
      }
      try {
        const { data } = await api.get(`/profile/bookings`);
        const found = data.data?.find(b => b.id === bookingId);
        setBooking(found);
      } catch {}
      setFetching(false);
    };
    fetchData();
  }, [bookingId]);

  const addParticipant = () => {
    if (participants.length < 6) setParticipants([...participants, { name: '', email: '' }]);
  };

  const removeParticipant = (i) => {
    if (participants.length > 2) setParticipants(participants.filter((_, idx) => idx !== i));
  };

  const updateParticipant = (i, field, value) => {
    const updated = [...participants];
    updated[i][field] = value;
    setParticipants(updated);
  };

  const handleCreate = async () => {
    setError('');
    if (participants.some(p => !p.name || !p.email)) {
      return setError('Please fill all participant details');
    }
    setLoading(true);
    try {
      const { data } = await api.post('/split/create', { bookingId, participants });
      setSplit(data.data);
      setSuccess('Split booking created successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handlePayShare = async (token, name) => {
    try {
      await api.patch(`/split/pay/${token}`);
      const { data } = await api.get(`/split/${bookingId}`);
      setSplit(data.data);
      setSuccess(`${name}'s share marked as paid!`);
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed');
    }
  };

  if (fetching) return (
    <div style={{ textAlign: 'center', padding: '5rem', fontSize: '1.2rem', color: '#667eea' }}>
      Loading...
    </div>
  );

  const shareAmount = booking ? (booking.totalPrice / participants.length) : 0;
  const paidCount = split?.participants?.filter(p => p.isPaid).length || 0;
  const totalPaid = split?.participants?.filter(p => p.isPaid).reduce((sum, p) => sum + p.shareAmount, 0) || 0;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', padding: '40px 20px', fontFamily: "'Segoe UI', sans-serif" }}>
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ fontSize: '3rem' }}>👥</div>
          <h1 style={{ color: 'white', fontSize: '2.5rem', fontWeight: '800', margin: '10px 0 5px' }}>Split Booking</h1>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1rem' }}>Split the cost with your travel buddies!</p>
        </div>

        {/* Booking Info */}
        {booking && (
          <div style={{ background: 'white', borderRadius: '20px', padding: '20px 24px', marginBottom: '20px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }}>
            <h3 style={{ margin: '0 0 12px', color: '#1a1a2e', fontSize: '1.1rem' }}>📋 Booking Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {[
                ['🏨 Hotel', booking.hotel?.name],
                ['🛏️ Room', booking.room?.name],
                ['📅 Check-in', new Date(booking.checkIn).toLocaleDateString('en-IN')],
                ['📅 Check-out', new Date(booking.checkOut).toLocaleDateString('en-IN')],
                ['💰 Total Amount', `₹${booking.totalPrice?.toLocaleString()}`],
                ['📊 Status', booking.status],
              ].map(([label, val]) => (
                <div key={label} style={{ background: '#f8f9ff', borderRadius: '10px', padding: '10px 14px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#888', marginBottom: '2px' }}>{label}</div>
                  <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '0.95rem' }}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Alerts */}
        {error && (
          <div style={{ background: '#fff0f0', border: '1px solid #ffcccc', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', color: '#cc0000', fontSize: '0.9rem' }}>
            ⚠️ {error}
          </div>
        )}
        {success && (
          <div style={{ background: '#f0fff4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', color: '#166534', fontSize: '0.9rem' }}>
            ✅ {success}
          </div>
        )}

        {/* If Split Already Created */}
        {split ? (
          <div style={{ background: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: '#1a1a2e', fontSize: '1.2rem' }}>💳 Payment Status</h3>
              <div style={{ background: '#f0f4ff', borderRadius: '20px', padding: '6px 14px', fontSize: '0.85rem', color: '#667eea', fontWeight: '700' }}>
                {paidCount}/{split.participants.length} Paid
              </div>
            </div>

            {/* Progress Bar */}
            <div style={{ background: '#f0f0f0', borderRadius: '10px', height: '8px', marginBottom: '20px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(paidCount / split.participants.length) * 100}%`, background: 'linear-gradient(135deg, #f093fb, #f5576c)', borderRadius: '10px', transition: 'width 0.5s' }}></div>
            </div>

            {/* Total Collected */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
              <div style={{ background: '#f0fff4', borderRadius: '12px', padding: '14px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: '#166534', marginBottom: '4px' }}>COLLECTED</div>
                <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#166534' }}>₹{totalPaid.toLocaleString()}</div>
              </div>
              <div style={{ background: '#fff0f0', borderRadius: '12px', padding: '14px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: '#cc0000', marginBottom: '4px' }}>REMAINING</div>
                <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#cc0000' }}>₹{(split.totalAmount - totalPaid).toLocaleString()}</div>
              </div>
            </div>

            {/* Participants */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {split.participants.map((p) => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', background: p.isPaid ? '#f0fff4' : '#fafafa', borderRadius: '12px', border: `2px solid ${p.isPaid ? '#bbf7d0' : '#eee'}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: p.isPaid ? '#22c55e' : '#f093fb', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '1rem' }}>
                      {p.name[0].toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '0.95rem' }}>{p.name}</div>
                      <div style={{ fontSize: '0.8rem', color: '#888' }}>{p.email}</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: '800', color: '#1a1a2e', fontSize: '1rem' }}>₹{p.shareAmount.toLocaleString()}</div>
                    {p.isPaid ? (
                      <div style={{ fontSize: '0.8rem', color: '#22c55e', fontWeight: '600' }}>✅ Paid</div>
                    ) : (
                      <button onClick={() => handlePayShare(p.token, p.name)}
                        style={{ marginTop: '4px', padding: '4px 12px', background: 'linear-gradient(135deg, #f093fb, #f5576c)', color: 'white', border: 'none', borderRadius: '20px', fontSize: '0.78rem', fontWeight: '700', cursor: 'pointer' }}>
                        Mark Paid
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Create Split Form */
          <div style={{ background: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: '#1a1a2e', fontSize: '1.2rem' }}>👥 Add Participants</h3>
              {booking && (
                <div style={{ background: '#f0f4ff', borderRadius: '20px', padding: '6px 14px', fontSize: '0.85rem', color: '#667eea', fontWeight: '700' }}>
                  ₹{Math.round(shareAmount).toLocaleString()} / person
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
              {participants.map((p, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '10px', alignItems: 'center', background: '#f8f9ff', borderRadius: '12px', padding: '12px' }}>
                  <input
                    placeholder={`Person ${i + 1} Name`}
                    value={p.name}
                    onChange={e => updateParticipant(i, 'name', e.target.value)}
                    style={{ padding: '10px 12px', border: '2px solid #e8e8e8', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }}
                  />
                  <input
                    placeholder="Email"
                    type="email"
                    value={p.email}
                    onChange={e => updateParticipant(i, 'email', e.target.value)}
                    style={{ padding: '10px 12px', border: '2px solid #e8e8e8', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }}
                  />
                  {participants.length > 2 && (
                    <button onClick={() => removeParticipant(i)}
                      style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#fff0f0', border: 'none', color: '#cc0000', cursor: 'pointer', fontSize: '1rem', fontWeight: '700' }}>
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              {participants.length < 6 && (
                <button onClick={addParticipant}
                  style={{ flex: 1, padding: '12px', background: '#f8f9ff', border: '2px dashed #667eea', borderRadius: '12px', color: '#667eea', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem' }}>
                  + Add Person
                </button>
              )}
              <button onClick={handleCreate} disabled={loading}
                style={{ flex: 2, padding: '12px', background: loading ? '#ccc' : 'linear-gradient(135deg, #f093fb, #f5576c)', border: 'none', borderRadius: '12px', color: 'white', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '0.95rem' }}>
                {loading ? 'Creating...' : '✨ Create Split Booking'}
              </button>
            </div>
          </div>
        )}

        <button onClick={() => navigate('/profile')}
          style={{ width: '100%', marginTop: '16px', padding: '14px', background: 'rgba(255,255,255,0.2)', border: '2px solid white', borderRadius: '12px', color: 'white', fontWeight: '700', cursor: 'pointer', fontSize: '0.95rem' }}>
          ← Back to My Bookings
        </button>
      </div>
    </div>
  );
}
