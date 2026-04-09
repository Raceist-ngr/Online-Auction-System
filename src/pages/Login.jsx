import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

export default function Login() {
  const { login }   = useAuth()
  const navigate    = useNavigate()
  const [form, setForm]     = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) { setError('All fields are required'); return }
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/')
    } catch (e) {
      setError(e.response?.data?.message || 'Invalid email or password')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-card fade-up">
        <div className="auth-logo">
          <span>⚑</span>
          <span>BidVault</span>
        </div>
        <h2>Welcome back</h2>
        <p className="auth-subtitle">Sign in to continue bidding</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email" name="email"
              value={form.email} onChange={handleChange}
              placeholder="you@example.com" autoComplete="email"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password" name="password"
              value={form.password} onChange={handleChange}
              placeholder="••••••••" autoComplete="current-password"
            />
          </div>
          <button type="submit" className="btn btn-gold btn-full btn-lg" disabled={loading}>
            {loading
              ? <><span className="spinner" style={{width:16,height:16,borderWidth:2}}></span> Signing in...</>
              : 'Sign In'
            }
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create one free</Link>
        </p>

        {/* Demo credentials */}
        <div className="demo-box">
          <p className="demo-title">Quick Demo</p>
          <div className="demo-creds">
            <button className="demo-btn" onClick={() => setForm({ email: 'alice@test.com', password: 'password123' })}>
              Alice (Seller)
            </button>
            <button className="demo-btn" onClick={() => setForm({ email: 'bob@test.com', password: 'password123' })}>
              Bob (Buyer)
            </button>
            <button className="demo-btn" onClick={() => setForm({ email: 'charlie@test.com', password: 'password123' })}>
              Charlie (Buyer)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
