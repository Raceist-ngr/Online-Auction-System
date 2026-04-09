import { Link } from 'react-router-dom'
import { formatDistanceToNow, isPast } from 'date-fns'
import CountdownTimer from './CountdownTimer'
import './AuctionCard.css'

export default function AuctionCard({ auction }) {
  const isActive  = auction.status === 'ACTIVE'
  const isEnded   = auction.status === 'ENDED'
  const isPending = auction.status === 'PENDING'

  const statusBadge = {
    ACTIVE:  <span className="badge badge-active">● Live</span>,
    ENDED:   <span className="badge badge-ended">Ended</span>,
    PENDING: <span className="badge badge-pending">Upcoming</span>,
  }[auction.status] || null

  return (
    <Link to={`/auctions/${auction.id}`} className="auction-card">
      {/* Image */}
      <div className="ac-image">
        {auction.imageUrl
          ? <img src={auction.imageUrl} alt={auction.title} />
          : <div className="ac-image-placeholder">
              <span>⚑</span>
            </div>
        }
        <div className="ac-status">{statusBadge}</div>
        {isActive && (
          <div className="ac-timer">
            <CountdownTimer endTime={auction.endTime} compact />
          </div>
        )}
      </div>

      {/* Body */}
      <div className="ac-body">
        <h3 className="ac-title">{auction.title}</h3>
        <p className="ac-desc">{auction.description || 'No description'}</p>

        <div className="ac-footer">
          <div className="ac-price-block">
            <span className="ac-label">{isEnded ? 'Final Price' : 'Current Bid'}</span>
            <span className="ac-price">
              ₹{Number(auction.currentPrice || auction.basePrice).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="ac-meta">
            {auction.totalBids != null && (
              <span className="ac-bids">{auction.totalBids} bids</span>
            )}
            {isEnded && auction.winner && (
              <span className="ac-winner">🏆 {auction.winner.name}</span>
            )}
          </div>
        </div>

        <div className="ac-seller">
          <span className="seller-dot">{auction.seller?.name?.charAt(0).toUpperCase()}</span>
          <span className="seller-name">{auction.seller?.name}</span>
          <span className="ac-age text-xs text-muted">
            {auction.createdAt
              ? formatDistanceToNow(new Date(auction.createdAt), { addSuffix: true })
              : ''}
          </span>
        </div>
      </div>
    </Link>
  )
}
