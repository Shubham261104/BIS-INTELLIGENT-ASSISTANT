import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import searchService from '../../services/searchService'
import {
  Search,
  Sparkles,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ArrowRight,
  BookOpen,
  Layers,
  Clock,
  ChevronRight,
  ExternalLink,
} from 'lucide-react'

export default function SemanticSearchTesting() {
  const [query, setQuery] = useState('')
  const [topK, setTopK] = useState(5)
  const [threshold, setThreshold] = useState(0.0)
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [searchTime, setSearchTime] = useState(null)
  const [error, setError] = useState(null)

  const presetQueries = [
    'Testing requirements and compressive strength for Portland Cement',
    'Gold jewellery hallmarking registration and purity testing guidelines',
    'CRS scheme conformity assessment procedure for electronic products',
    'Quality control orders and mandatory ISI mark for steel products',
  ]

  const handleSearch = async (e) => {
    if (e) e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    setError(null)
    const startTime = performance.now()

    try {
      const res = await searchService.semanticSearch(query.trim(), topK, threshold)
      const endTime = performance.now()
      setSearchTime(Math.round(endTime - startTime))
      if (res.success) {
        setResults(res.results || [])
      } else {
        setError(res.message || 'Semantic search encountered an error.')
      }
    } catch (err) {
      console.error('Semantic search error:', err)
      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.query?.[0] ||
          'Failed to execute semantic search. Please verify embedding service.'
      )
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score) => {
    if (score >= 0.8) return 'bg-emerald-100 text-emerald-800 border-emerald-200'
    if (score >= 0.6) return 'bg-blue-100 text-blue-800 border-blue-200'
    if (score >= 0.4) return 'bg-amber-100 text-amber-800 border-amber-200'
    return 'bg-slate-100 text-slate-700 border-slate-200'
  }

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#03045E] via-[#023E8A] to-[#0077B6] rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30 mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Vector Database Search Studio</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Semantic Similarity Search Playground
        </h1>
        <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl">
          Test real-time cosine similarity search over FAISS index vectors. Enter any technical query or BIS question to retrieve the most semantically relevant standard clauses and document chunks.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask a technical standard question, clause search, or BIS procedure..."
              className="w-full h-14 pl-12 pr-32 text-sm sm:text-base bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition"
            />
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-4.5" />

            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="absolute right-2 top-2 h-10 px-5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-xl text-xs sm:text-sm font-bold transition shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Searching...' : 'Search'}</span>
            </button>
          </div>

          {/* Preset Queries */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Quick Test Queries:
            </span>
            {presetQueries.map((pq, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setQuery(pq)
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 text-xs transition cursor-pointer"
              >
                {pq}
              </button>
            ))}
          </div>

          {/* Advanced Controls Accordion */}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>Top Results (k)</span>
                <span className="text-blue-600">{topK}</span>
              </div>
              <input
                type="range"
                min="1"
                max="20"
                value={topK}
                onChange={(e) => setTopK(parseInt(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>1</span>
                <span>10</span>
                <span>20</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>Minimum Similarity Threshold</span>
                <span className="text-blue-600">{(threshold * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="0.9"
                step="0.05"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>0% (All)</span>
                <span>50%</span>
                <span>90% (Strict)</span>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results Section */}
      {results !== null && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-slate-900">
              Semantic Search Results ({results.length})
            </h3>
            {searchTime !== null && (
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Retrieved in {searchTime} ms via FAISS
              </span>
            )}
          </div>

          {results.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/90 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                <Search className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-800 text-base">
                No matching chunks found
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No indexed vectors satisfied the minimum similarity score of {(threshold * 100).toFixed(0)}%. Try lowering the threshold slider or indexing more documents.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {results.map((res) => {
                const percentage = (res.score * 100).toFixed(1)

                return (
                  <div
                    key={res.chunk_id}
                    className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm hover:border-blue-400 transition space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center">
                          #{res.rank}
                        </span>
                        <h4 className="font-extrabold text-slate-900 text-sm">
                          {res.document_title}
                        </h4>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                          {res.document_category}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-black border ${getScoreColor(
                            res.score
                          )}`}
                        >
                          {percentage}% Similarity
                        </span>
                        <Link
                          to={`/documents/${res.document_id}`}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-blue-600 transition"
                          title="View Document Details"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs font-mono text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {res.content}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>
                        Chunk #{res.chunk_index} • Pages {res.page_start} - {res.page_end}
                      </span>
                      <span>Document ID: #{res.document_id}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
