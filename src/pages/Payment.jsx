import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { auctionAPI, paymentAPI } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import './Payment.css'

export default function Payment() {
  const { auctionId }         = useParams()
  const { user }              = useAuth()
  const navigate              = useNavigate()

  const [auction, setAuction]   = useState(null)
  const [result, setResult]     = useState(null)
  const [loading, setLoading]   = useState(true)
  const [paying, setPaying]     = useState(false)
  const [error, setError]       = useState('')

  useEffect(() => {
    auctionAPI.getById(auctionId)
      .then(res => setAuction(res.data.data))
      .catch(() => setError('Auction not found'))
      .finally(() => setLoading(false))
  }, [auctionId])

  const handlePayment = async () => {
    setError(''); setPaying(true)
    try {
      const res = await paymentAPI.process(auctionId)
      setResult(res.data.data)
    } catch (e) {
      setError(e.response?.data?.message || 'Payment failed')
    } finally { setPaying(false) }
  }

  if (loading) {
    return (
      <div className="page flex-center">
        <div className="loading-screen"><div className="spinner"></div><span>Loading...</span></div>
      </div>
    )
  }

  if (error && !auction) {
    return (
      <div className="page">
        <div className="container">
          <div className="alert alert-error">{error}</div>
          <Link to="/" className="btn btn-outline mt-16">← Back</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="container">
        <div className="payment-layout fade-up">

          {/* Order summary */}
          <div className="pay-summary card">
            <div className="pay-summary-header">Order Summary</div>
            <div className="card-body">
              {auction?.imageUrl && (
                <img src={auction.imageUrl} alt={auction.title} className="pay-item-img" />
              )}
              <h3 className="pay-item-title">{auction?.title}</h3>
              <p className="pay-item-desc">{auction?.description}</p>
              <hr className="divider" />
              <div className="pay-row">
                <span>Winning Bid</span>
                <span>₹{Number(auction?.currentPrice).toLocaleString('en-IN')}</span>
              </div>
              <div className="pay-row">
                <span>Platform Fee</span>
                <span>₹0</span>
              </div>
              <div className="pay-row pay-total">
                <span>Total Due</span>
                <span className="text-gold">₹{Number(auction?.currentPrice).toLocaleString('en-IN')}</span>
              </div>
              <div className="pay-winner">
                🏆 Congratulations, <strong>{user?.name}</strong>! You won this auction.
              </div>
            </div>
          </div>

          {/* Payment section */}
          <div className="pay-form-section">
            {!result ? (
              <div className="card fade-up">
                <div className="pay-summary-header">Payment Details</div>
                <div className="card-body">
                  <div className="mock-card-visual">
                    <div className="mock-card-chip">◉</div>
                    <div className="mock-card-number">•••• •••• •••• 4242</div>
                    <div className="mock-card-row">
                      <div>
                        <div className="mock-card-sub">Card Holder</div>
                        <div className="mock-card-val">{user?.name?.toUpperCase()}</div>
                      </div>
                      <div>
                        <div className="mock-card-sub">Expires</div>
                        <div className="mock-card-val">12/28</div>
                      </div>
                    </div>
                  </div>

                  <div className="form-group" style={{marginTop:16}}>
                    <label>Card Number</label>
                    <input defaultValue="4242 4242 4242 4242" readOnly style={{opacity:0.6}} />
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                    <div className="form-group">
                      <label>Expiry</label>
                      <input defaultValue="12/28" readOnly style={{opacity:0.6}} />
                    </div>
                    <div className="form-group">
                      <label>CVV</label>
                      <input defaultValue="•••" readOnly style={{opacity:0.6}} />
                    </div>
                  </div>

                  {error && <div className="alert alert-error">{error}</div>}

                  <div className="pay-amount-display">
                    <span>Amount to Pay</span>
                    <span className="pay-amount-num">₹{Number(auction?.currentPrice).toLocaleString('en-IN')}</span>
                  </div>

                  <button
                    className="btn btn-gold btn-full btn-lg"
                    onClick={handlePayment}
                    disabled={paying}
                  >
                    {paying
                      ? <><span className="spinner" style={{width:16,height:16,borderWidth:2}}></span> Processing Payment...</>
                      : '💳 Confirm Payment'
                    }
                  </button>

                  <p className="pay-disclaimer">
                    This is a simulated payment. No real transaction will occur.
                  </p>
                </div>
              </div>
            ) : (
              <div className={`pay-result card ${result.status === 'SUCCESS' ? 'pay-success' : 'pay-failed'}`}>
                <div className="card-body" style={{ textAlign: 'center', padding: 40 }}>
                  {result.status === 'SUCCESS' ? (
                    <>
                      <div className="pay-result-icon">✅</div>
                      <h2>Payment Successful!</h2>
                      <p style={{ margin: '12px 0 24px' }}>Your payment has been processed.</p>
                      <div className="pay-txn-box">
                        <div className="pay-txn-label">Transaction ID</div>
                        <code className="pay-txn-id">{result.transactionId}</code>
                      </div>
                      <div className="pay-txn-box" style={{ marginTop: 12 }}>
                        <div className="pay-txn-label">Amount Paid</div>
                        <div className="pay-txn-val">₹{Number(result.amount).toLocaleString('en-IN')}</div>
                      </div>
                      <Link to="/" className="btn btn-gold btn-lg" style={{ marginTop: 28 }}>
                        Browse More Auctions
                      </Link>
                    </>
                  ) : (
                    <>
                      <div className="pay-result-icon">❌</div>
                      <h2>Payment Failed</h2>
                      <p style={{ margin: '12px 0 24px' }}>{result.message || 'Your payment was declined.'}</p>
                      <button className="btn btn-outline btn-lg" onClick={() => setResult(null)}>
                        Try Again
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
