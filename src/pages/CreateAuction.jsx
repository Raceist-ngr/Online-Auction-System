import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auctionAPI } from '../api/axios'
import { format, addHours, addDays } from 'date-fns'
import './CreateAuction.css'

const toDateTimeLocal = (d) => format(d, "yyyy-MM-dd'T'HH:mm")

export default function CreateAuction() {
  const navigate = useNavigate()
  const now = new Date()

  const [form, setForm] = useState({
    title:       '',
    description: '',
    basePrice:   '',
    startTime:   toDateTimeLocal(now),
    endTime:     toDateTimeLocal(addDays(now, 1)),
    imageUrl:    '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const setQuickDuration = (hours) => {
    const start = new Date(form.startTime)
    setForm(f => ({ ...f, endTime: toDateTimeLocal(addHours(start, hours)) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.title || !form.basePrice || !form.startTime || !form.endTime) {
      setError('Please fill in all required fields')
      return
    }
    if (parseFloat(form.basePrice) <= 0) {
      setError('Base price must be greater than 0')
      return
    }
    if (new Date(form.endTime) <= new Date(form.startTime)) {
      setError('End time must be after start time')
      return
    }
    setLoading(true)
    try {
      const res = await auctionAPI.create({
        ...form,
        basePrice: parseFloat(form.basePrice),
        startTime: new Date(form.startTime).toISOString(),
        endTime:   new Date(form.endTime).toISOString(),
      })
      navigate(`/auctions/${res.data.id}`)
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to create auction')
    } finally { setLoading(false) }
  }

  return (
    <div className="page">
      <div className="container">
        <div className="create-auction-layout fade-up">

          {/* Left: Form */}
          <div className="ca-form-section">
            <div className="ca-header">
              <h2>Create Auction</h2>
              <p>List your item for live bidding</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="ca-form">
              <div className="form-group">
                <label>Auction Title *</label>
                <input
                  name="title" value={form.title} onChange={handleChange}
                  placeholder="e.g. Vintage Rolex Submariner 1966"
                  maxLength={100}
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description" value={form.description} onChange={handleChange}
                  placeholder="Describe the item — condition, provenance, notable features..."
                  rows={4}
                />
              </div>

              <div className="form-group">
                <label>Image URL (optional)</label>
                <input
                  name="imageUrl" value={form.imageUrl} onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  type="url"
                />
              </div>

              <div className="form-group">
                <label>Starting Price (₹) *</label>
                <input
                  name="basePrice" value={form.basePrice} onChange={handleChange}
                  type="number" placeholder="e.g. 1000" min={1}
                />
              </div>

              <div className="ca-time-row">
                <div className="form-group">
                  <label>Start Time *</label>
                  <input
                    name="startTime" value={form.startTime} onChange={handleChange}
                    type="datetime-local"
                  />
                </div>
                <div className="form-group">
                  <label>End Time *</label>
                  <input
                    name="endTime" value={form.endTime} onChange={handleChange}
                    type="datetime-local"
                  />
                </div>
              </div>

              <div className="ca-quick-duration">
                <span className="text-xs text-muted">Quick duration:</span>
                {[
                  { label: '1 hour',   hours: 1   },
                  { label: '6 hours',  hours: 6   },
                  { label: '1 day',    hours: 24  },
                  { label: '3 days',   hours: 72  },
                  { label: '7 days',   hours: 168 },
                ].map(({ label, hours }) => (
                  <button type="button" key={hours} className="btn btn-ghost btn-sm"
                    onClick={() => setQuickDuration(hours)}>
                    {label}
                  </button>
                ))}
              </div>

              <div className="ca-actions">
                <button type="button" className="btn btn-outline" onClick={() => navigate('/')}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold btn-lg" disabled={loading}>
                  {loading
                    ? <><span className="spinner" style={{width:16,height:16,borderWidth:2}}></span> Creating...</>
                    : '⚑ List Auction'
                  }
                </button>
              </div>
            </form>
          </div>

          {/* Right: Preview */}
          <div className="ca-preview-section">
            <div className="ca-preview-label">Live Preview</div>
            <div className="ca-preview-card card">
              {form.imageUrl ? (
                <img src={form.imageUrl} alt="preview" className="ca-preview-img"
                  onError={e => e.target.style.display = 'none'} />
              ) : (
                <div className="ca-preview-img-placeholder">⚑</div>
              )}
              <div className="card-body">
                <span className="badge badge-pending" style={{ marginBottom: 12 }}>Upcoming</span>
                <h3 style={{ marginBottom: 8 }}>{form.title || 'Your Auction Title'}</h3>
                <p style={{ fontSize: '0.85rem', marginBottom: 16 }}>
                  {form.description || 'Your description will appear here...'}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Starting at</div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--gold)' }}>
                      ₹{form.basePrice ? Number(form.basePrice).toLocaleString('en-IN') : '0'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
