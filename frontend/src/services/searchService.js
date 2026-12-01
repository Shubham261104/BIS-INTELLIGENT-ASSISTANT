import api from './api'

export const searchService = {
  /**
   * Perform semantic similarity search across Indian Standards and BIS documents
   * @param {string} query - Natural language query
   * @param {number} topK - Number of nearest neighbors to retrieve (1-20)
   * @param {number} threshold - Minimum cosine similarity threshold (0.0 - 1.0)
   */
  async semanticSearch(query, topK = 5, threshold = 0.0) {
    const res = await api.post('/v1/search/semantic/', {
      query,
      top_k: topK,
      threshold,
    })
    return res.data
  },
}

export default searchService
