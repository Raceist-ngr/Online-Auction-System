import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { auctionAPI, bidAPI } from '../api/axios'
import { useWebSocket } from '../context/WebSocketContext'
import { useAuth } from '../context/AuthContext'
import CountdownTimer from '../components/CountdownTimer'
import BidPanel from '../components/BidPanel'
import BidHistory from '../components/BidHistory'
import './AuctionDetail.css'

export default function AuctionDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { subscribe, unsubscribe } = useWebSocket()
  const navigate = useNavigate()

  const [auction, setAuction] = useState(null)
  const [bids, setBids] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [liveFlash, setLiveFlash] = useState(false)
  const flashTimeout = useRef(null)

  // ✅ IST formatter (safe)
  const formatIST = (time) => {
    if (!time) return ""

    try {
      return new Date(time).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    } catch {
      return ""
    }
  }

  // ── Fetch data ──
  const fetchData = useCallback(async () => {
    try {
      const [auctionRes, bidsRes] = await Promise.all([
        auctionAPI.getById(id),
        bidAPI.getBidHistory(id),
      ])

      setAuction(auctionRes.data.data || auctionRes.data)
      setBids(bidsRes.data.data || bidsRes.data || [])
    } catch {
      setError('Failed to load auction')
    } finally {
      setLoading(false)
    }
  }, [id])

  // ── WebSocket ──
  useEffect(() => {
    fetchData()
    subscribe(id, handleWsMessage)
    return () => unsubscribe(id)
  }, [id])

  const handleWsMessage = (msg) => {
    if (msg.eventType === 'AUCTION_ENDED') {
      setAuction(prev => prev ? {
        ...prev,
        status: 'ENDED',
        winner: msg.winner,
        currentPrice: msg.winningAmount,
      } : prev)
    } else {
      setAuction(prev => prev ? {
        ...prev,
        currentPrice: msg.newPrice,
        totalBids: msg.totalBids,
      } : prev)

      setBids(prev => [msg.latestBid, ...prev])

      clearTimeout(flashTimeout.current)
      setLiveFlash(true)
      flashTimeout.current = setTimeout(() => setLiveFlash(false), 800)
    }
  }

  // ── Bid actions ──
  const handleBid = async (amount) => {
    await bidAPI.placeBid(id, amount)
  }

  const handleAutoBid = async (maxAmount, increment) => {
    await bidAPI.setAutoBid(id, maxAmount, increment)
  }

  const handleCancelAutoBid = async () => {
    await bidAPI.cancelAutoBid(id)
  }

  // ── Render ──
  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading-screen">
            <div className="spinner"></div>
            <span>Loading auction...</span>
          </div>
        </div>
      </div>
    )
  }

  if (error || !auction) {
    return (
      <div className="page">
        <div className="container">
          <div className="alert alert-error">{error || 'Auction not found'}</div>
          <Link to="/" className="btn btn-outline mt-16">← Back to Auctions</Link>
        </div>
      </div>
    )
  }

  const isActive  = auction.status === 'ACTIVE'
  const isEnded   = auction.status === 'ENDED'
  const isMine    = user && auction.seller?.id === user.userId
  const isWinner  = user && isEnded && auction.winner?.id === user.userId
  const canBid    = user && isActive && !isMine

  return (
    <div className="page">
      <div className="container">

        {/* Breadcrumb */}
        <div className="ad-breadcrumb">
          <Link to="/">Auctions</Link>
          <span>›</span>
          <span>{auction.title}</span>
        </div>

        <div className="ad-layout">

          {/* LEFT */}
          <div className="ad-main">

            <div className="ad-image-box">
              {auction.imageUrl
                ? <img src={auction.imageUrl} alt={auction.title} className="ad-image" />
                : <div className="ad-image-placeholder">⚑</div>
              }
            </div>

            <div className="card">
              <div className="card-body">
                <h1>{auction.title}</h1>

                <p>{auction.description}</p>

                <hr />

                <div>
                  <p><b>Seller:</b> {auction.seller?.name}</p>
                  <p><b>Starting Price:</b> ₹{Number(auction.basePrice).toLocaleString('en-IN')}</p>

                  {/* ✅ FIXED TIME */}
                  <p><b>Start Time:</b> {formatIST(auction.startTime)}</p>
                  <p><b>End Time:</b> {formatIST(auction.endTime)}</p>
                </div>
              </div>
            </div>

            <BidHistory bids={bids} currentUserId={user?.userId} />
          </div>

          {/* RIGHT */}
          <div className="ad-sidebar">

            <div className={`card ${liveFlash ? 'price-flash' : ''}`}>
              <div className="card-body">
                <h3>
                  ₹{Number(auction.currentPrice).toLocaleString('en-IN')}
                </h3>
              </div>
            </div>

            {isActive && (
              <CountdownTimer endTime={auction.endTime} />
            )}

            {isEnded && auction.winner && (
              <div>
                <h3>Winner: {auction.winner.name}</h3>

                {isWinner && (
                  <button onClick={() => navigate(`/payment/${id}`)}>
                    Proceed to Payment
                  </button>
                )}
              </div>
            )}

            {canBid && (
              <BidPanel
                currentPrice={auction.currentPrice}
                onBid={handleBid}
                onAutoBid={handleAutoBid}
                onCancelAutoBid={handleCancelAutoBid}
              />
            )}

            {!user && isActive && (
              <div>
                <Link to="/login">Login</Link>
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  )
}