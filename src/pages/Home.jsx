import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { auctionAPI } from '../api/axios'
import AuctionCard from '../components/AuctionCard'
import { useAuth } from '../context/AuthContext'
import './Home.css'

const FILTERS = ['ALL', 'ACTIVE', 'PENDING', 'ENDED']

export default function Home() {
  const { user } = useAuth()
  const [auctions, setAuctions] = useState([])
  const [filter, setFilter]     = useState('ALL')
  const [search, setSearch]     = useState('')
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')

  useEffect(() => {
    fetchAuctions()
  }, [])

  const fetchAuctions = async () => {
    setLoading(true)
    try {
      const res = await auctionAPI.getAll()
      setAuctions(res.data.data || [])
    } catch (e) {
      setError('Failed to load auctions. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  const filtered = auctions.filter(a => {
    const matchFilter = filter === 'ALL' || a.status === filter
    const matchSearch = a.title?.toLowerCase().includes(search.toLowerCase()) ||
                        a.description?.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  const counts = FILTERS.reduce((acc, f) => {
    acc[f] = f === 'ALL' ? auctions.length : auctions.filter(a => a.status === f).length
    return acc
  }, {})

  return (
    <div className="page">
      <div className="container">

        {/* Hero */}
        <div className="home-hero fade-up">
          <div className="home-hero-text">
            <h1>
              Live Auctions,<br />
              <em>Real-Time Bids</em>
            </h1>
            <p>Bid on exclusive items with instant updates. Set auto-bids and never miss a deal.</p>
            {!user && (
              <div className="hero-cta">
                <Link to="/register" className="btn btn-gold btn-lg">Start Bidding Free</Link>
                <Link to="/login"    className="btn btn-outline btn-lg">Sign In</Link>
              </div>
            )}
          </div>
          <div className="home-hero-stats">
            <div className="stat-pill">
              <span className="stat-num">{auctions.filter(a => a.status === 'ACTIVE').length}</span>
              <span className="stat-label">Live Now</span>
            </div>
            <div className="stat-pill">
              <span className="stat-num">{auctions.length}</span>
              <span className="stat-label">Total</span>
            </div>
            <div className="stat-pill">
              <span className="stat-num">{auctions.reduce((sum, a) => sum + (a.totalBids || 0), 0)}</span>
              <span className="stat-label">Bids Placed</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="home-controls fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="filter-tabs">
            {FILTERS.map(f => (
              <button
                key={f}
                className={`filter-tab ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
                <span className="filter-count">{counts[f]}</span>
              </button>
            ))}
          </div>

          <div className="home-right-controls">
            <div className="search-box">
              <span className="search-icon">⌕</span>
              <input
                type="text"
                placeholder="Search auctions..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button className="btn btn-outline btn-sm" onClick={fetchAuctions}>↺ Refresh</button>
            {user?.role === "SELLER" && (
              <Link to="/create-auction" className="btn btn-gold btn-sm">+ New Auction</Link>
            )}
          </div>
        </div>

        {/* Content */}
        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="loading-screen">
            <div className="spinner"></div>
            <span>Loading auctions...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="home-empty">
            <span>🔍</span>
            <h3>No auctions found</h3>
            <p>{search ? 'Try a different search term' : 'Be the first to create an auction!'}</p>
            {user && <Link to="/create-auction" className="btn btn-gold mt-16">Create Auction</Link>}
          </div>
        ) : (
          <div className="auction-grid" style={{ animationDelay: '0.15s' }}>
            {filtered.map((auction, i) => (
              <div key={auction.id} style={{ animationDelay: `${0.05 * i}s` }} className="fade-up">
                <AuctionCard auction={auction} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
