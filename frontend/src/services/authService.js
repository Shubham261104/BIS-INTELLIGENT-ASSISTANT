import api from './api'

/**
 * Authentication service for communicating with Django REST Framework JWT endpoints.
 */
const authService = {
  /**
   * Register a new user
   * POST /api/auth/register/
   */
  async register(data) {
    const response = await api.post('/auth/register/', data)
    if (response.data?.tokens && response.data?.user) {
      this.saveAuth(response.data.tokens, response.data.user)
    }
    return response.data
  },

  /**
   * Login user with email & password
   * POST /api/auth/login/
   */
  async login(email, password) {
    const response = await api.post('/auth/login/', { email, password })
    if (response.data?.tokens && response.data?.user) {
      this.saveAuth(response.data.tokens, response.data.user)
    }
    return response.data
  },

  /**
   * Logout user and blacklist refresh token
   * POST /api/auth/logout/
   */
  async logout() {
    const refreshToken = localStorage.getItem('refresh_token')
    try {
      if (refreshToken) {
        await api.post('/auth/logout/', { refresh: refreshToken })
      }
    } catch (err) {
      console.warn('Backend logout warning:', err.response?.data || err.message)
    } finally {
      this.clearAuth()
    }
  },

  /**
   * Fetch authenticated user's profile
   * GET /api/auth/profile/
   */
  async getProfile() {
    const response = await api.get('/auth/profile/')
    if (response.data?.user) {
      localStorage.setItem('user', JSON.stringify(response.data.user))
    }
    return response.data
  },

  /**
   * Update authenticated user's profile
   * PATCH /api/auth/profile/
   */
  async updateProfile(profileData) {
    const response = await api.patch('/auth/profile/', profileData)
    if (response.data?.user) {
      localStorage.setItem('user', JSON.stringify(response.data.user))
    }
    return response.data
  },

  /**
   * Refresh JWT token
   * POST /api/auth/token/refresh/
   */
  async refreshToken() {
    const refreshToken = localStorage.getItem('refresh_token')
    if (!refreshToken) throw new Error('No refresh token available')
    const response = await api.post('/auth/token/refresh/', { refresh: refreshToken })
    if (response.data?.access) {
      localStorage.setItem('access_token', response.data.access)
      if (response.data.refresh) {
        localStorage.setItem('refresh_token', response.data.refresh)
      }
    }
    return response.data
  },

  /**
   * Store auth tokens & user in localStorage
   */
  saveAuth(tokens, user) {
    if (tokens.access) localStorage.setItem('access_token', tokens.access)
    if (tokens.refresh) localStorage.setItem('refresh_token', tokens.refresh)
    if (user) localStorage.setItem('user', JSON.stringify(user))
  },

  /**
   * Clear auth session
   */
  clearAuth() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
  },

  /**
   * Get cached user
   */
  getUser() {
    try {
      const stored = localStorage.getItem('user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  },

  /**
   * Check if token exists
   */
  isAuthenticated() {
    return !!localStorage.getItem('access_token')
  },
}

export default authService
