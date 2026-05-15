import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('access_token'))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const accessToken = localStorage.getItem('access_token')
    if (accessToken) {
      setToken(accessToken)
    }
    setLoading(false)
  }, [])

  const login = (data) => {
    // data содержит access_token, refresh_token, user
    localStorage.setItem('access_token', data.access_token)
    localStorage.setItem('refresh_token', data.refresh_token)
    setToken(data.access_token)
    setUser(data.user)
  }

  const logout = async () => {
    try {
      const refresh_token = localStorage.getItem('refresh_token')
      if (refresh_token) {
        const { logoutUser } = await import('../../../features/auth/api/authApi')
        await logoutUser(refresh_token)
      }
    } catch (e) {}
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    setToken(null)
    setUser(null)
    window.location.href = '/login'
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)