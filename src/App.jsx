import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { WebSocketProvider } from './context/WebSocketContext'
import Navbar      from './components/Navbar'
import Home        from './pages/Home'
import Login       from './pages/Login'
import Register    from './pages/Register'
import CreateAuction from './pages/CreateAuction'
import AuctionDetail from './pages/AuctionDetail'
import Payment     from './pages/Payment'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? children : <Navigate to="/login" replace />
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/"              element={<Home />} />
        <Route path="/login"         element={<Login />} />
        <Route path="/register"      element={<Register />} />
        <Route path="/auctions/:id"  element={<AuctionDetail />} />
        <Route path="/create-auction" element={
          <ProtectedRoute><CreateAuction /></ProtectedRoute>
        } />
        <Route path="/payment/:auctionId" element={
          <ProtectedRoute><Payment /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <WebSocketProvider>
          <AppRoutes />
        </WebSocketProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
