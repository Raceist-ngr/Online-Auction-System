import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useWebSocket } from '../context/WebSocketContext'
import './Navbar.css'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { connected }    = useWebSocket()
  const navigate  = useNavigate()
  const location  = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="container navbar-inner">

        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">⚑</span>
          <span className="logo-text">BidVault</span>
        </Link>

        {/* Nav links */}
        <div className="navbar-links">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            Auctions
          </Link>
          {user?.role === "SELLER" && (
            <Link to="/create-auction" className={`nav-link ${location.pathname === '/create-auction' ? 'active' : ''}`}>
              + New Auction
            </Link>
          )}
        </div>

        {/* Right side */}
        <div className="navbar-right">
          {/* WS indicator */}
          <div className="ws-indicator" title={connected ? 'Live connected' : 'Connecting...'}>
            <span className={`ws-dot ${connected ? 'live' : ''}`}></span>
            <span className="ws-label">{connected ? 'Live' : 'Connecting'}</span>
          </div>

          {user ? (
            <div className="user-menu">
              <div className="user-info">
                <span className="user-avatar">{user.name?.charAt(0).toUpperCase()}</span>
                <span className="user-name">{user.name}</span>
                <span className="user-role">{user.role}</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Sign out
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login"    className="btn btn-ghost btn-sm">Sign in</Link>
              <Link to="/register" className="btn btn-gold btn-sm">Join Free</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
