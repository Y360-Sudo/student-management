import { createContext, useContext, useState } from 'react'
import { login as loginApi } from '../api/authApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [username, setUsername] = useState(localStorage.getItem('username'))
  const [token, setToken] = useState(localStorage.getItem('token'))

  const login = async (usernameInput, password) => {
    const response = await loginApi(usernameInput, password)
    const { token: newToken, username: returnedUsername } = response.data
    localStorage.setItem('token', newToken)
    localStorage.setItem('username', returnedUsername)
    setToken(newToken)
    setUsername(returnedUsername)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    setToken(null)
    setUsername(null)
  }

  const isAuthenticated = Boolean(token)

  return (
    <AuthContext.Provider value={{ username, token, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
