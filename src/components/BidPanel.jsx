import { useState } from 'react'
import './BidPanel.css'

export default function BidPanel({ currentPrice, onBid, onAutoBid, onCancelAutoBid, auctionId }) {
  const [tab, setTab]           = useState('manual')
  const [amount, setAmount]     = useState('')
  const [maxBid, setMaxBid]     = useState('')
  const [increment, setIncrement] = useState(50)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [success, setSuccess]   = useState('')
  const [autoBidActive, setAutoBidActive] = useState(false)

  const minBid = Math.floor(Number(currentPrice)) + 1

  const showSuccess = (msg) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(''), 3000)
  }

  const handleManualBid = async () => {
    setError(''); setSuccess('')
    const val = parseFloat(amount)
    if (!val || val <= Number(currentPrice)) {
      setError(`Bid must be more than ₹${Number(currentPrice).toLocaleString('en-IN')}`)
      return
    }
    setLoading(true)
    try {
      await onBid(val)
      setAmount('')
      showSuccess('Bid placed successfully!')
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to place bid')
    } finally { setLoading(false) }
  }

  const handleAutoBid = async () => {
    setError(''); setSuccess('')
    const max = parseFloat(maxBid)
    if (!max || max <= Number(currentPrice)) {
      setError(`Max bid must be more than current price ₹${Number(currentPrice).toLocaleString('en-IN')}`)
      return
    }
    setLoading(true)
    try {
      await onAutoBid(max, increment)
      setAutoBidActive(true)
      showSuccess(`Auto-bid activated up to ₹${max.toLocaleString('en-IN')}`)
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to set auto-bid')
    } finally { setLoading(false) }
  }

  const handleCancelAutoBid = async () => {
    setLoading(true)
    try {
      await onCancelAutoBid()
      setAutoBidActive(false)
      setMaxBid('')
      showSuccess('Auto-bid cancelled')
    } catch (e) {
      setError('Failed to cancel auto-bid')
    } finally { setLoading(false) }
  }

  return (
    <div className="bid-panel">
      <div className="bp-header">
        <span className="bp-title">Place Your Bid</span>
        <span className="bp-current">
          Current: <strong>₹{Number(currentPrice).toLocaleString('en-IN')}</strong>
        </span>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${tab === 'manual' ? 'active' : ''}`} onClick={() => setTab('manual')}>
          Manual Bid
        </button>
        <button className={`tab-btn ${tab === 'auto' ? 'active' : ''}`} onClick={() => setTab('auto')}>
          🤖 Auto-Bid
        </button>
      </div>

      {error   && <div className="alert alert-error">⚠ {error}</div>}
      {success && <div className="alert alert-success">✓ {success}</div>}

      {tab === 'manual' ? (
        <div className="bp-manual">
          <div className="form-group">
            <label>Your Bid Amount (₹)</label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleManualBid()}
              placeholder={`Min ₹${minBid.toLocaleString('en-IN')}`}
              min={minBid}
            />
          </div>
          <div className="bp-quick-amounts">
            {[100, 500, 1000, 5000].map(inc => (
              <button
                key={inc}
                className="btn btn-outline btn-sm"
                onClick={() => setAmount(String(Math.floor(Number(currentPrice)) + inc))}
              >+₹{inc.toLocaleString('en-IN')}</button>
            ))}
          </div>
          <button
            className="btn btn-gold btn-full btn-lg"
            onClick={handleManualBid}
            disabled={loading}
          >
            {loading ? <><span className="spinner" style={{width:16,height:16,borderWidth:2}}></span> Placing...</> : '⚑ Place Bid'}
          </button>
        </div>
      ) : (
        <div className="bp-auto">
          {autoBidActive && (
            <div className="auto-bid-active-banner">
              <span>🤖 Auto-bid is active</span>
              <button className="btn btn-danger btn-sm" onClick={handleCancelAutoBid} disabled={loading}>
                Cancel
              </button>
            </div>
          )}
          <div className="form-group">
            <label>Maximum Bid Limit (₹)</label>
            <input
              type="number"
              value={maxBid}
              onChange={e => setMaxBid(e.target.value)}
              placeholder={`e.g. ₹${(Number(currentPrice) + 1000).toLocaleString('en-IN')}`}
            />
          </div>
          <div className="form-group">
            <label>Bid Increment (₹)</label>
            <input
              type="number"
              value={increment}
              onChange={e => setIncrement(Number(e.target.value))}
              min={1}
            />
          </div>
          <div className="auto-bid-info">
            <p>System will automatically outbid competitors in <strong>₹{increment}</strong> increments until your max limit.</p>
          </div>
          <button
            className="btn btn-gold btn-full btn-lg"
            onClick={handleAutoBid}
            disabled={loading}
          >
            {loading
              ? <><span className="spinner" style={{width:16,height:16,borderWidth:2}}></span> Setting...</>
              : autoBidActive ? '🔄 Update Auto-Bid' : '🤖 Activate Auto-Bid'
            }
          </button>
        </div>
      )}
    </div>
  )
}
