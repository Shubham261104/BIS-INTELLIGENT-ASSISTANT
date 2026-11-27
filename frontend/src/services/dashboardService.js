import api from './api'

/**
 * Service methods for User and Admin Dashboard data.
 */
export const dashboardService = {
  getUserDashboard: async () => {
    const res = await api.get('/v1/dashboard/user/')
    return res.data
  },

  getAdminDashboard: async () => {
    const res = await api.get('/v1/dashboard/admin/')
    return res.data
  },

  getRecentActivity: async (limit = 10) => {
    const res = await api.get('/v1/dashboard/recent-activity/', {
      params: { limit },
    })
    return res.data
  },

  getPopularStandards: async () => {
    const res = await api.get('/v1/dashboard/popular-standards/')
    return res.data
  },

  searchStandards: async (q = '', category = '') => {
    const res = await api.get('/v1/dashboard/standards/', {
      params: { q, category },
    })
    return res.data
  },
}

export default dashboardService
