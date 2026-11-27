import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import authService from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getUser())
  const [loading, setLoading] = useState(true)
  const [lang, setLang] = useState(() => localStorage.getItem('bis_lang') || 'en')

  const changeLang = (newLang) => {
    setLang(newLang)
    localStorage.setItem('bis_lang', newLang)
  }

  // Load user profile on mount if token exists
  useEffect(() => {
    const initAuth = async () => {
      if (authService.isAuthenticated()) {
        try {
          const data = await authService.getProfile()
          if (data?.user) {
            setUser(data.user)
          }
        } catch (err) {
          console.warn('Initial session check failed:', err.message)
          setUser(null)
        }
      }
      setLoading(false)
    }

    initAuth()

    const handleAutoLogout = () => {
      setUser(null)
    }
    window.addEventListener('auth:logout', handleAutoLogout)
    return () => window.removeEventListener('auth:logout', handleAutoLogout)
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await authService.login(email, password)
    if (data?.user) {
      setUser(data.user)
    }
    return data
  }, [])

  const register = useCallback(async (formData) => {
    const data = await authService.register(formData)
    if (data?.user) {
      setUser(data.user)
    }
    return data
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (profileData) => {
    const data = await authService.updateProfile(profileData)
    if (data?.user) {
      setUser(data.user)
    }
    return data
  }, [])

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    login,
    register,
    logout,
    updateProfile,
    lang,
    setLang: changeLang,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
