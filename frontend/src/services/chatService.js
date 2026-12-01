import api from './api'

export const chatService = {
  /**
   * Submit a question to the BIS RAG chatbot
   * @param {string} question
   * @param {number|null} conversationId
   * @param {string} language - 'en' | 'hi'
   */
  async askQuestion(question, conversationId = null, language = 'en') {
    const res = await api.post('/v1/chat/ask/', {
      question,
      conversation_id: conversationId,
      language,
    })
    return res.data
  },

  /**
   * List user's conversations
   */
  async getConversations() {
    const res = await api.get('/v1/chat/conversations/')
    return res.data
  },

  /**
   * Create a new conversation session
   */
  async createConversation(title = 'New Conversation', language = 'en') {
    const res = await api.post('/v1/chat/conversations/', { title, language })
    return res.data
  },

  /**
   * Retrieve a single conversation with full message history
   */
  async getConversation(id) {
    const res = await api.get(`/v1/chat/conversations/${id}/`)
    return res.data
  },

  /**
   * Rename a conversation title
   */
  async renameConversation(id, title) {
    const res = await api.patch(`/v1/chat/conversations/${id}/`, { title })
    return res.data
  },

  /**
   * Delete a conversation
   */
  async deleteConversation(id) {
    const res = await api.delete(`/v1/chat/conversations/${id}/`)
    return res.data
  },

  /**
   * Submit Like/Dislike feedback for an assistant response
   */
  async sendFeedback(messageId, rating, comment = '') {
    const res = await api.post(`/v1/chat/messages/${messageId}/feedback/`, {
      rating,
      comment,
    })
    return res.data
  },

  /**
   * Regenerate assistant response
   */
  async regenerateMessage(messageId) {
    const res = await api.post(`/v1/chat/messages/${messageId}/regenerate/`)
    return res.data
  },

  /**
   * Admin analytics metrics
   */
  async getChatAnalytics() {
    const res = await api.get('/v1/chat/analytics/')
    return res.data
  },
}

export default chatService
