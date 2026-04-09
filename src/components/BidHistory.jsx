import { formatDistanceToNow } from 'date-fns'
import './BidHistory.css'

export default function BidHistory({ bids = [], currentUserId }) {
  if (!bids.length) {
    return (
      <div className="bid-history">
        <div className="bh-header">
          <span className="bh-title">Bid History</span>
          <span className="bh-count">0 bids</span>
        </div>
        <div className="bh-empty">
          <span>🪙</span>
          <p>No bids yet. Be the first!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bid-history">
      <div className="bh-header">
        <span className="bh-title">Bid History</span>
        <span className="bh-count">{bids.length} bids</span>
      </div>

      <div className="bh-list">
        {bids.map((bid, i) => {
          const isMe    = bid.bidder?.id === currentUserId
          const isTop   = i === 0

          return (
            <div key={bid.id} className={`bh-item ${isTop ? 'top' : ''} ${isMe ? 'mine' : ''}`}>
              <div className="bh-avatar">
                {bid.bidder?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="bh-info">
                <div className="bh-name-row">
                  <span className="bh-name">
                    {isMe ? 'You' : bid.bidder?.name}
                  </span>
                  {bid.autoBid && <span className="badge badge-auto" style={{fontSize:'0.62rem',padding:'1px 6px'}}>Auto</span>}
                  {isTop && <span className="bh-leading">Leading</span>}
                </div>
                <span className="bh-time">
                  {bid.timestamp
                    ? formatDistanceToNow(new Date(bid.timestamp), { addSuffix: true })
                    : ''}
                </span>
              </div>
              <span className="bh-amount">
                ₹{Number(bid.amount).toLocaleString('en-IN')}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
