import api from './api'

/**
 * Service to interact with Bureau of Indian Standards (BIS) Document endpoints.
 */
export const documentsService = {
  // Public / Authenticated Document APIs
  async getDocuments(params = {}) {
    const res = await api.get('/v1/documents/', { params })
    return res.data
  },

  async getCategories() {
    const res = await api.get('/v1/documents/categories/')
    return res.data
  },

  async getDocumentDetail(id) {
    const res = await api.get(`/v1/documents/${id}/`)
    return res.data
  },

  async uploadDocument(formData, onProgress) {
    const res = await api.post('/v1/documents/upload/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(percent)
        }
      },
    })
    return res.data
  },

  async updateDocument(id, data) {
    const res = await api.patch(`/v1/documents/${id}/`, data)
    return res.data
  },

  async updateDocumentMetadata(id, data) {
    return this.updateDocument(id, data)
  },

  async deleteDocument(id) {
    const res = await api.delete(`/v1/documents/${id}/`)
    return res.data
  },

  async downloadDocument(id, filename = 'document.pdf') {
    const res = await api.get(`/v1/documents/${id}/download/`, {
      responseType: 'blob',
    })
    // Create download link and trigger
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    link.parentNode.removeChild(link)
    window.URL.revokeObjectURL(url)
    return true
  },

  async getPreviewBlob(id) {
    const res = await api.get(`/v1/documents/${id}/preview/`, {
      responseType: 'blob',
    })
    return new Blob([res.data], { type: 'application/pdf' })
  },

  async previewDocument(id) {
    return this.getPreviewBlob(id)
  },

  // Admin Document APIs
  async adminGetDocuments(params = {}) {
    const res = await api.get('/v1/admin/documents/', { params })
    return res.data
  },

  async adminGetStatistics() {
    const res = await api.get('/v1/admin/documents/statistics/')
    return res.data
  },

  async adminUpdateStatus(id, processingStatus) {
    const res = await api.patch(`/v1/admin/documents/${id}/status/`, {
      processing_status: processingStatus,
    })
    return res.data
  },

  async adminCreateCategory(data) {
    const res = await api.post('/v1/admin/documents/categories/', data)
    return res.data
  },

  async adminUpdateCategory(id, data) {
    const res = await api.put(`/v1/admin/documents/categories/${id}/`, data)
    return res.data
  },

  async adminDeleteCategory(id) {
    const res = await api.delete(`/v1/admin/documents/categories/${id}/`)
    return res.data
  },

  // Step 7: Processing & Chunks APIs
  async processDocument(id, data = {}) {
    const res = await api.post(`/v1/documents/${id}/process/`, data)
    return res.data
  },

  async getProcessingStatus(id) {
    const res = await api.get(`/v1/documents/${id}/processing-status/`)
    return res.data
  },

  async getDocumentChunks(id, params = {}) {
    const res = await api.get(`/v1/documents/${id}/chunks/`, { params })
    return res.data
  },

  async adminGetProcessingStats() {
    const res = await api.get('/v1/admin/documents/processing-stats/')
    return res.data
  },

  // Step 8: Embeddings & Vector Indexing APIs
  async adminGetEmbeddingStatistics() {
    const res = await api.get('/v1/admin/embeddings/statistics/')
    return res.data
  },

  async adminIndexDocument(id, force = false) {
    const res = await api.post(`/v1/admin/embeddings/index/${id}/`, { force })
    return res.data
  },

  async adminReindexDocument(id) {
    const res = await api.post(`/v1/admin/embeddings/reindex/${id}/`)
    return res.data
  },

  async adminGetEmbeddingStatus(id) {
    const res = await api.get(`/v1/admin/embeddings/status/${id}/`)
    return res.data
  },

  async adminRebuildIndex() {
    const res = await api.post('/v1/admin/embeddings/rebuild-index/')
    return res.data
  },
}

export default documentsService

