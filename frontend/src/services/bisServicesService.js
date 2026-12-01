import api from './api'

/**
 * Service to interact with Bureau of Indian Standards (BIS) Services endpoints.
 */
export const bisServicesService = {
  // Public APIs
  async getServices(params = {}) {
    const res = await api.get('/v1/services/', { params })
    return res.data
  },

  async getCategories() {
    const res = await api.get('/v1/services/categories/')
    return res.data
  },

  async quickSearch(q) {
    const res = await api.get('/v1/services/search/', { params: { q } })
    return res.data
  },

  async getFeaturedServices() {
    const res = await api.get('/v1/services/featured/')
    return res.data
  },

  async getServiceDetail(id) {
    const res = await api.get(`/v1/services/${id}/`)
    return res.data
  },

  async getRelatedServices(id) {
    const res = await api.get(`/v1/services/${id}/related/`)
    return res.data
  },

  // Admin APIs
  async adminGetServices(params = {}) {
    const res = await api.get('/v1/admin/services/', { params })
    return res.data
  },

  async adminCreateService(data) {
    const res = await api.post('/v1/admin/services/', data)
    return res.data
  },

  async adminGetServiceDetail(id) {
    const res = await api.get(`/v1/admin/services/${id}/`)
    return res.data
  },

  async adminUpdateService(id, data) {
    const res = await api.put(`/v1/admin/services/${id}/`, data)
    return res.data
  },

  async adminPatchService(id, data) {
    const res = await api.patch(`/v1/admin/services/${id}/`, data)
    return res.data
  },

  async adminDeleteService(id) {
    const res = await api.delete(`/v1/admin/services/${id}/`)
    return res.data
  },
}
