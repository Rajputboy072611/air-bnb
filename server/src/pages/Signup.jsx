import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await api.post('/auth/signup', form)
      login(res.data.data.user, res.data.data.accessToken)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed')
    }
  }

  return (
    <div style={{ maxWidth:'400px', margin:'5rem auto', padding:'2rem', boxShadow:'0 0 20px rgba(0,0,0,0.1)', borderRadius:'12px' }}>
      <h2 style={{ textAlign:'center', color:'#ff385c' }}>Sign Up</h2>
      {error && <p style={{ color:'red', textAlign:'center' }}>{error}</p>}
      <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
        <input placeholder="Full Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} style={{ padding:'0.8rem', borderRadius:'8px', border:'1px solid #ddd' }} />
        <input placeholder="Email" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} style={{ padding:'0.8rem', borderRadius:'8px', border:'1px solid #ddd' }} />
        <input placeholder="Password" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} style={{ padding:'0.8rem', borderRadius:'8px', border:'1px solid #ddd' }} />
        <button type="submit" style={{ padding:'0.8rem', background:'#ff385c', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontSize:'1rem' }}>Sign Up</button>
      </form>
      <p style={{ textAlign:'center', marginTop:'1rem' }}>Already have account? <Link to="/login" style={{ color:'#ff385c' }}>Login</Link></p>
    </div>
  )
}
