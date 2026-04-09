import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle auth errors globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

// ── Auth ──────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  me:       ()     => api.get('/auth/me'),
}

// ── Auctions ──────────────────────────────────
export const auctionAPI = {
  getAll:  ()         => api.get('/auctions'),
  getById: (id)       => api.get(`/auctions/${id}`),
  create:  (data)     => api.post('/auctions', data),
}

// ── Bids ──────────────────────────────────────
export const bidAPI = {
  placeBid:      (auctionId, amount)              => api.post(`/auctions/${auctionId}/bids`, { amount }),
  getBidHistory: (auctionId)                      => api.get(`/auctions/${auctionId}/bids`),
  setAutoBid:    (auctionId, maxAmount, increment)=> api.post(`/auctions/${auctionId}/auto-bid`, { maxAmount, increment }),
  cancelAutoBid: (auctionId)                      => api.delete(`/auctions/${auctionId}/auto-bid`),
}

// ── Payments ──────────────────────────────────
export const paymentAPI = {
  process: (auctionId) => api.post('/payments/process', { auctionId }),
}
