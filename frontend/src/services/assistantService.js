import api from './api'

export const assistantService = {

  // ── Industry Preference ────────────────────────────────────────────────
  async getPreference() {
    const res = await api.get('/v1/assistant/preferences/')
    return res.data
  },

  async savePreference(industry) {
    const res = await api.post('/v1/assistant/preferences/', { industry })
    return res.data
  },

  // ── Recommendations ────────────────────────────────────────────────────
  async getRecommendations(industry = null) {
    const params = industry ? { industry } : {}
    const res = await api.get('/v1/assistant/recommendations/', { params })
    return res.data
  },

  // ── Saved Answers (Bookmarks) ──────────────────────────────────────────
  async getSavedAnswers(query = '') {
    const params = query ? { q: query } : {}
    const res = await api.get('/v1/assistant/saved-answers/', { params })
    return res.data
  },

  async bookmarkMessage(messageId, note = '') {
    const res = await api.post('/v1/assistant/saved-answers/', { message_id: messageId, note })
    return res.data
  },

  async removeSavedAnswer(savedId) {
    const res = await api.delete(`/v1/assistant/saved-answers/${savedId}/`)
    return res.data
  },

  async removeBookmarkByMessageId(messageId) {
    const res = await api.delete(`/v1/assistant/saved-answers/by-message/${messageId}/`)
    return res.data
  },

  // ── Follow-up Suggestions ──────────────────────────────────────────────
  async getFollowUps(messageId) {
    const res = await api.post('/v1/assistant/follow-ups/', { message_id: messageId })
    return res.data
  },

  // ── Conversation Export ────────────────────────────────────────────────
  getExportUrl(conversationId, format = 'pdf') {
    return `/api/v1/assistant/conversations/${conversationId}/export/?export_format=${format}`
  },

  async exportConversation(conversationId, format = 'pdf') {
    const token = localStorage.getItem('access_token')
    const url = `/api/v1/assistant/conversations/${conversationId}/export/?export_format=${format}`
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!response.ok) throw new Error('Export failed')
    const blob = await response.blob()
    const ext = format === 'pdf' ? 'pdf' : 'txt'
    const filename = `BIS_Chat_Export.${ext}`
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = filename
    link.click()
    URL.revokeObjectURL(link.href)
    return true
  },

  // ── BIS Application Guide ──────────────────────────────────────────────
  async getGuideServices() {
    const res = await api.get('/v1/assistant/guide/services/')
    return res.data
  },

  async getGuideDetail(serviceId) {
    const res = await api.get(`/v1/assistant/guide/services/${serviceId}/`)
    return res.data
  },

  async saveGuideProgress(serviceId, currentStep, completedSteps = []) {
    const res = await api.post(`/v1/assistant/guide/services/${serviceId}/progress/`, {
      current_step: currentStep,
      completed_steps: completedSteps,
    })
    return res.data
  },

  // ── AI Quality Monitoring (Admin) ──────────────────────────────────────
  async getQualityMonitoring() {
    const res = await api.get('/v1/assistant/quality/')
    return res.data
  },

  async getFlaggedResponses(statusFilter = '') {
    const params = statusFilter ? { status: statusFilter } : {}
    const res = await api.get('/v1/assistant/quality/flagged/', { params })
    return res.data
  },
}

export default assistantService
