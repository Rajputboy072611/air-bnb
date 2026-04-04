import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'
import api from '../services/api'

const COLORS = ['#ff385c', '#7c3aed', '#22c55e', '#f59e0b', '#3b82f6', '#ec4899']

const StatCard = ({ icon, label, value, sub, color }) => (
  <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <p style={{ margin: '0 0 0.3rem', color: '#666', fontSize: '0.85rem', fontWeight: '600' }}>{label}</p>
        <h2 style={{ margin: 0, fontSize: '2rem', fontWeight: '800', color: '#222' }}>{value}</h2>
        {sub && <p style={{ margin: '0.3rem 0 0', color: '#888', fontSize: '0.8rem' }}>{sub}</p>}
      </div>
      <span style={{ fontSize: '2rem' }}>{icon}</span>
    </div>
  </div>
)

export default function AnalyticsDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/analytics/summary')
      .then(res => { setData(res.data.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ fontSize: '3rem' }}>📊</div>
      <p style={{ color: '#666' }}>Loading Analytics...</p>
    </div>
  )

  if (!data) return (
    <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
      <p>❌ Access Denied — Admin only</p>
    </div>
  )

  const occupancyRate = data.totalBookings > 0
    ? Math.min(Math.round((data.totalBookings / (data.totalHotels * 10)) * 100), 100)
    : 0

  return (
    <div style={{ background: '#f7f7f7', minHeight: '100vh', padding: '2rem' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: '800', color: '#222', margin: 0 }}>📊 Host Analytics Dashboard</h1>
          <p style={{ color: '#666', margin: '0.3rem 0 0' }}>Real-time insights for your hotel portfolio</p>
        </div>

        {/* Stat Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.2rem', marginBottom: '2rem' }}>
          <StatCard icon="🏨" label="Active Hotels" value={data.totalHotels} sub="Currently listed" color="#ff385c" />
          <StatCard icon="📅" label="Total Bookings" value={data.totalBookings} sub="All time" color="#7c3aed" />
          <StatCard icon="👥" label="Total Users" value={data.totalUsers} sub="Registered accounts" color="#3b82f6" />
          <StatCard icon="💰" label="Total Revenue" value={`₹${(data.totalRevenue / 1000).toFixed(1)}K`} sub="Confirmed bookings" color="#22c55e" />
          <StatCard icon="📈" label="Occupancy Rate" value={`${occupancyRate}%`} sub="Rooms occupied" color="#f59e0b" />
        </div>

        {/* Charts Row 1 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>

          {/* Monthly Revenue */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 1.5rem', color: '#222', fontSize: '1rem', fontWeight: '700' }}>💰 Monthly Revenue</h3>
            {data.monthlyRevenue?.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
                  <Tooltip formatter={v => [`₹${v.toLocaleString()}`, 'Revenue']} />
                  <Bar dataKey="revenue" fill="#ff385c" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>No revenue data yet</div>
            )}
          </div>

          {/* Monthly Bookings */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 1.5rem', color: '#222', fontSize: '1rem', fontWeight: '700' }}>📅 Bookings Trend</h3>
            {data.monthlyRevenue?.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={data.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={v => [v, 'Bookings']} />
                  <Line type="monotone" dataKey="bookings" stroke="#7c3aed" strokeWidth={3} dot={{ fill: '#7c3aed', r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>No booking data yet</div>
            )}
          </div>
        </div>

        {/* Charts Row 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>

          {/* Hotel Performance */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 1.5rem', color: '#222', fontSize: '1rem', fontWeight: '700' }}>🏨 Hotel Performance</h3>
            {data.hotelPerformance?.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data.hotelPerformance} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={120} />
                  <Tooltip formatter={v => [`₹${v.toLocaleString()}`, 'Revenue']} />
                  <Bar dataKey="revenue" radius={[0, 6, 6, 0]}>
                    {data.hotelPerformance.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>No hotel data yet</div>
            )}
          </div>

          {/* Booking Status Pie */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 1.5rem', color: '#222', fontSize: '1rem', fontWeight: '700' }}>📊 Booking Status</h3>
            {data.recentBookings?.length > 0 ? (() => {
              const statusCount = data.recentBookings.reduce((acc, b) => {
                acc[b.status] = (acc[b.status] || 0) + 1
                return acc
              }, {})
              const pieData = Object.entries(statusCount).map(([name, value]) => ({ name, value }))
              return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                        {pieData.map((_, i) => <Cell key={i} fill={['#22c55e', '#f59e0b', '#ef4444'][i % 3]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )
            })() : (
              <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>No status data yet</div>
            )}
          </div>
        </div>

        {/* Recent Bookings Table */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 1.5rem', color: '#222', fontSize: '1rem', fontWeight: '700' }}>🕐 Recent Bookings</h3>
          {data.recentBookings?.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9f9f9' }}>
                    {['Hotel', 'Room', 'Check-in', 'Check-out', 'Amount', 'Status'].map(h => (
                      <th key={h} style={{ padding: '0.8rem 1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: '700', color: '#666', borderBottom: '1px solid #eee' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.recentBookings.map((b, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #f0f0f0' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                      onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                      <td style={{ padding: '0.8rem 1rem', fontSize: '0.9rem', color: '#222', fontWeight: '600' }}>{b.hotel?.name || 'N/A'}</td>
                      <td style={{ padding: '0.8rem 1rem', fontSize: '0.85rem', color: '#555' }}>{b.room?.name || 'N/A'}</td>
                      <td style={{ padding: '0.8rem 1rem', fontSize: '0.85rem', color: '#555' }}>{new Date(b.checkIn).toLocaleDateString()}</td>
                      <td style={{ padding: '0.8rem 1rem', fontSize: '0.85rem', color: '#555' }}>{new Date(b.checkOut).toLocaleDateString()}</td>
                      <td style={{ padding: '0.8rem 1rem', fontSize: '0.9rem', color: '#222', fontWeight: '700' }}>₹{b.totalPrice?.toLocaleString()}</td>
                      <td style={{ padding: '0.8rem 1rem' }}>
                        <span style={{
                          padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700',
                          background: b.status === 'CONFIRMED' ? '#f0fdf4' : b.status === 'PENDING' ? '#fffbeb' : '#fef2f2',
                          color: b.status === 'CONFIRMED' ? '#16a34a' : b.status === 'PENDING' ? '#d97706' : '#dc2626',
                        }}>{b.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: '#aaa', textAlign: 'center', padding: '2rem' }}>No bookings yet</p>
          )}
        </div>
      </div>
    </div>
  )
}
