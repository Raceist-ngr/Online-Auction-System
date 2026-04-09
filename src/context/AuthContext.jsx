import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    const token  = localStorage.getItem('token')
    if (stored && token) {
      setUser(JSON.parse(stored))
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
  const res = await authAPI.login({ email, password })

  // 🔥 handle both response formats
  const data = res.data.data || res.data

  if (!data.token) {
    throw new Error("Token not received from backend")
  }

  localStorage.setItem('token', data.token)
  localStorage.setItem('user', JSON.stringify(data))

  setUser(data)

  return data
}

  const register = async (name, email, password, role) => {
  const res = await authAPI.register({ name, email, password, role })

  const data = res.data.data || res.data

  localStorage.setItem('token', data.token)
  localStorage.setItem('user', JSON.stringify(data))

  setUser(data)

  return data
}

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
