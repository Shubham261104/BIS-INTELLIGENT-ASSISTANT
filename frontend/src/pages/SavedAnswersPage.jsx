import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bookmark, Search, Trash2, ExternalLink, ChevronRight, AlertCircle, FileText, ArrowLeft } from 'lucide-react'
import assistantService from '../services/assistantService'

export default function SavedAnswersPage() {
  const navigate = useNavigate()
  const [savedAnswers, setSavedAnswers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    loadSavedAnswers()
  }, [])

  const loadSavedAnswers = async (q = '') => {
    setLoading(true)
    setError(null)
    try {
      const res = await assistantService.getSavedAnswers(q)
      if (res.success) {
        setSavedAnswers(res.saved_answers || [])
      }
    } catch {
      setError('Failed to load saved answers.')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    loadSavedAnswers(searchQuery)
  }

  const handleRemove = async (savedId) => {
    if (!window.confirm('Remove this bookmark?')) return
    try {
      await assistantService.removeSavedAnswer(savedId)
      setSavedAnswers((prev) => prev.filter((s) => s.id !== savedId))
    } catch {
      alert('Failed to remove bookmark.')
    }
  }

  const handleOpenConversation = (conversationId) => {
    navigate('/chat', { state: { openConversationId: conversationId } })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EEF4FF] to-[#F5F8FF] font-sans">
      {/* Header */}
      <div className="bg-[#022A68] text-white px-6 py-4 flex items-center gap-4 shadow-lg">
        <Link
          to="/chat"
          className="flex items-center gap-1.5 text-blue-200 hover:text-white transition text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Chat</span>
        </Link>
        <div className="flex items-center gap-2 ml-2">
          <Bookmark className="w-5 h-5 text-blue-300" />
          <h1 className="text-lg font-bold">Saved Answers</h1>
        </div>
        <span className="ml-auto text-sm text-blue-200">{savedAnswers.length} bookmark{savedAnswers.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved answers..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-[#0B57D0] text-white text-sm font-semibold rounded-xl hover:bg-[#0842A0] transition"
          >
            Search
          </button>
          {searchQuery && (
            <button
              type="button"
              onClick={() => { setSearchQuery(''); loadSavedAnswers('') }}
              className="px-3 py-2.5 text-sm text-slate-600 hover:text-slate-900 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition"
            >
              Clear
            </button>
          )}
        </form>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-5 border border-slate-100 animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-3/4 mb-3" />
                <div className="h-3 bg-slate-100 rounded w-full mb-2" />
                <div className="h-3 bg-slate-100 rounded w-2/3" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && savedAnswers.length === 0 && (
          <div className="text-center py-16 space-y-3">
            <Bookmark className="w-12 h-12 text-slate-200 mx-auto" />
            <h3 className="text-slate-600 font-semibold text-lg">No saved answers yet</h3>
            <p className="text-slate-400 text-sm max-w-sm mx-auto">
              Bookmark AI responses in the chat by clicking the bookmark icon on any answer.
            </p>
            <Link
              to="/chat"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B57D0] text-white rounded-xl text-sm font-semibold hover:bg-[#0842A0] transition mt-2"
            >
              <ChevronRight className="w-4 h-4" />
              Go to AI Assistant
            </Link>
          </div>
        )}

        {/* Saved Answer Cards */}
        {!loading && savedAnswers.length > 0 && (
          <div className="space-y-4">
            {savedAnswers.map((saved) => (
              <div
                key={saved.id}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <span className="text-xs text-slate-500 font-medium truncate">
                      {saved.conversation_title || 'Conversation'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenConversation(saved.conversation_id)}
                      title="Open original conversation"
                      className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(saved.id)}
                      title="Remove bookmark"
                      className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Summary / Content */}
                {saved.summary ? (
                  <p className="text-sm text-slate-700 leading-relaxed mb-3">{saved.summary}</p>
                ) : (
                  <p className="text-sm text-slate-700 leading-relaxed mb-3 line-clamp-3">{saved.content}</p>
                )}

                {/* Key Points */}
                {saved.key_points && saved.key_points.length > 0 && (
                  <ul className="mb-3 space-y-1">
                    {saved.key_points.slice(0, 3).map((pt, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                        <span className="text-green-500 mt-0.5">✓</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Sources */}
                {saved.sources && saved.sources.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {saved.sources.map((src, i) => (
                      <span
                        key={i}
                        className="text-xs bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-2.5 py-1"
                      >
                        📄 {src.document_title} · p.{src.page_start}
                      </span>
                    ))}
                  </div>
                )}

                {/* Note */}
                {saved.note && (
                  <p className="mt-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                    Note: {saved.note}
                  </p>
                )}

                <p className="mt-2 text-xs text-slate-400">
                  Saved {new Date(saved.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
