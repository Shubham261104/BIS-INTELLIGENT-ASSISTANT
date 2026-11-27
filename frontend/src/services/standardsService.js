import api from './api'

/**
 * Service to interact with Indian Standards endpoints.
 */
export const standardsService = {
  // Public / User Standards APIs
  async getStandards(params = {}) {
    const res = await api.get('/v1/standards/', { params })
    return res.data
  },

  async getCategories() {
    const res = await api.get('/v1/standards/categories/')
    return res.data
  },

  async quickSearch(q) {
    const res = await api.get('/v1/standards/search/', { params: { q } })
    return res.data
  },

  async getStandardDetail(idOrNumber) {
    const res = await api.get(`/v1/standards/${encodeURIComponent(idOrNumber)}/`)
    return res.data
  },

  async getRelatedStandards(id) {
    const res = await api.get(`/v1/standards/${id}/related/`)
    return res.data
  },

  // Admin Standards Management APIs
  async adminGetStandards(params = {}) {
    const res = await api.get('/v1/admin/standards/', { params })
    return res.data
  },

  async adminCreateStandard(data) {
    const res = await api.post('/v1/admin/standards/', data)
    return res.data
  },

  async adminUpdateStandard(id, data) {
    const res = await api.put(`/v1/admin/standards/${id}/`, data)
    return res.data
  },

  async adminPatchStandard(id, data) {
    const res = await api.patch(`/v1/admin/standards/${id}/`, data)
    return res.data
  },

  async adminDeleteStandard(id, hard = false) {
    const res = await api.delete(`/v1/admin/standards/${id}/`, {
      params: { hard: hard ? 'true' : 'false' }
    })
    return res.data
  },
}

export default standardsService
