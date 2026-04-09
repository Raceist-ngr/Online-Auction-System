import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

export default function Register() {
  const { register } = useAuth()
  const navigate     = useNavigate()
  const [form, setForm]       = useState({ name: '', email: '', password: '', role: 'BUYER' })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name || !form.email || !form.password) { setError('All fields are required'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await register(form.name, form.email, form.password, form.role)
      navigate('/')
    } catch (e) {
      setError(e.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-card fade-up">
        <div className="auth-logo">
          <span>⚑</span>
          <span>BidVault</span>
        </div>
        <h2>Create account</h2>
        <p className="auth-subtitle">Join the live auction platform</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text" name="name"
              value={form.name} onChange={handleChange}
              placeholder="Your full name"
            />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email" name="email"
              value={form.email} onChange={handleChange}
              placeholder="you@example.com"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password" name="password"
              value={form.password} onChange={handleChange}
              placeholder="Min 6 characters"
            />
          </div>
          <div className="form-group">
            <label>I want to</label>
            <div className="role-selector">
              {['BUYER', 'SELLER'].map(r => (
                <label key={r} className={`role-option ${form.role === r ? 'selected' : ''}`}>
                  <input
                    type="radio" name="role" value={r}
                    checked={form.role === r}
                    onChange={handleChange}
                    hidden
                  />
                  <span className="role-icon">{r === 'BUYER' ? '🛒' : '🏷️'}</span>
                  <span className="role-label">{r === 'BUYER' ? 'Buy items' : 'Sell items'}</span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-gold btn-full btn-lg" disabled={loading}>
            {loading
              ? <><span className="spinner" style={{width:16,height:16,borderWidth:2}}></span> Creating...</>
              : 'Create Account'
            }
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
