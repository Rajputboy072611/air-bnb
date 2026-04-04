import { useState, useEffect } from 'react';
import api from '../services/api';

export default function PricePredictor({ roomId, checkIn, checkOut, basePrice, nights }) {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!roomId || !checkIn || !checkOut || nights < 1) {
      setPrediction(null);
      return;
    }
    const fetchPrediction = async () => {
      setLoading(true);
      try {
        const { data } = await api.post('/price/predict', { roomId, checkIn, checkOut });
        setPrediction(data.data);
      } catch (err) {
        console.error('Price prediction failed:', err);
      } finally {
        setLoading(false);
      }
    };
    const debounce = setTimeout(fetchPrediction, 600);
    return () => clearTimeout(debounce);
  }, [roomId, checkIn, checkOut, nights]);

  if (!checkIn || !checkOut || nights < 1) return null;

  if (loading) return (
    <div style={{ margin: '0.8rem 0', padding: '0.8rem', background: '#f8f9ff', borderRadius: '10px', textAlign: 'center' }}>
      <span style={{ fontSize: '0.85rem', color: '#667eea' }}>📈 Analyzing price trends...</span>
    </div>
  );

  if (!prediction) return null;

  const isHigher = prediction.priceChange > 0;
  const isLower = prediction.priceChange < 0;
  const demandColors = {
    'Very High': { bg: '#fff0f0', color: '#cc0000', dot: '#ff4444' },
    'High':      { bg: '#fff7e6', color: '#b45309', dot: '#f59e0b' },
    'Medium':    { bg: '#f0fdf4', color: '#15803d', dot: '#22c55e' },
    'Low':       { bg: '#f0fdf4', color: '#15803d', dot: '#22c55e' },
  };
  const dc = demandColors[prediction.demandLevel] || demandColors['Medium'];

  return (
    <div style={{ margin: '0.8rem 0', border: '1px solid #e0e7ff', borderRadius: '12px', overflow: 'hidden', fontSize: '0.85rem' }}>
      
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: 'white', fontWeight: '700', fontSize: '0.8rem' }}>📈 AI Price Insight</span>
        <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '2px 8px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '600' }}>
          {prediction.confidence} Confidence
        </span>
      </div>

      <div style={{ padding: '10px 12px', background: '#fafbff' }}>
        
        {/* Price Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div>
            <div style={{ color: '#888', fontSize: '0.75rem' }}>AI Suggested Price</div>
            <div style={{ fontWeight: '800', fontSize: '1rem', color: '#1a1a2e' }}>
              ₹{prediction.predictedPricePerNight?.toLocaleString()}/night
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#888', fontSize: '0.75rem' }}>vs Base Price</div>
            <div style={{ fontWeight: '700', color: isHigher ? '#cc0000' : isLower ? '#15803d' : '#666', fontSize: '0.9rem' }}>
              {isHigher ? '▲' : isLower ? '▼' : '='} {Math.abs(prediction.priceChange)}%
            </div>
          </div>
        </div>

        {/* Demand Badge */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
          <span style={{ background: dc.bg, color: dc.color, padding: '3px 10px', borderRadius: '20px', fontWeight: '600', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: dc.dot, display: 'inline-block' }}></span>
            {prediction.demandLevel} Demand
          </span>
          <span style={{ background: '#f0f4ff', color: '#667eea', padding: '3px 10px', borderRadius: '20px', fontWeight: '600', fontSize: '0.75rem' }}>
            {nights} nights · ₹{prediction.totalPredictedPrice?.toLocaleString()} total
          </span>
        </div>

        {/* Reasoning */}
        <div style={{ background: 'white', border: '1px solid #e8ecff', borderRadius: '8px', padding: '8px 10px', marginBottom: '8px' }}>
          <p style={{ margin: 0, color: '#444', lineHeight: '1.5', fontSize: '0.8rem' }}>{prediction.reasoning}</p>
        </div>

        {/* Tips Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
          <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '7px 9px' }}>
            <div style={{ fontWeight: '700', color: '#92400e', fontSize: '0.72rem', marginBottom: '2px' }}>⏰ Best Time</div>
            <div style={{ color: '#78350f', fontSize: '0.75rem', lineHeight: '1.4' }}>{prediction.bestTimeToBook}</div>
          </div>
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '7px 9px' }}>
            <div style={{ fontWeight: '700', color: '#166534', fontSize: '0.72rem', marginBottom: '2px' }}>💡 Savings Tip</div>
            <div style={{ color: '#14532d', fontSize: '0.75rem', lineHeight: '1.4' }}>{prediction.savingsTip}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
