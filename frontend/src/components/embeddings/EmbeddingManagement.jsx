import React, { useState, useEffect } from 'react'
import documentsService from '../../services/documentsService'
import {
  Cpu,
  Database,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  Sparkles,
  FileText,
  Search,
  Check,
  X,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react'

export default function EmbeddingManagement() {
  const [stats, setStats] = useState(null)
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState({})
  const [rebuildLoading, setRebuildLoading] = useState(false)
  const [feedbackMessage, setFeedbackMessage] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [statsRes, docsRes] = await Promise.all([
        documentsService.adminGetEmbeddingStatistics(),
        documentsService.adminGetDocuments({ page_size: 50 }),
      ])
      if (statsRes.success) setStats(statsRes.statistics)
      if (docsRes.results) setDocuments(docsRes.results)
      else if (Array.isArray(docsRes)) setDocuments(docsRes)
    } catch (err) {
      console.error('Failed to load embedding management data:', err)
      setFeedbackMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to fetch vector database metrics.',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleIndexDocument = async (docId, force = false) => {
    setActionLoading((prev) => ({ ...prev, [docId]: true }))
    setFeedbackMessage(null)
    try {
      const res = force
        ? await documentsService.adminReindexDocument(docId)
        : await documentsService.adminIndexDocument(docId)
      
      setFeedbackMessage({
        type: res.success ? 'success' : 'error',
        text: res.message || 'Operation completed.',
      })
      await loadData()
    } catch (err) {
      setFeedbackMessage({
        type: 'error',
        text: err.response?.data?.message || 'Indexing failed. Please verify API key configuration.',
      })
    } finally {
      setActionLoading((prev) => ({ ...prev, [docId]: false }))
    }
  }

  const handleRebuildIndex = async () => {
    if (!window.confirm('Are you sure you want to rebuild the entire FAISS Vector Index from scratch? This may take some time.')) {
      return
    }

    setRebuildLoading(true)
    setFeedbackMessage(null)
    try {
      const res = await documentsService.adminRebuildIndex()
      setFeedbackMessage({
        type: res.success ? 'success' : 'error',
        text: res.message || 'FAISS index rebuilt successfully.',
      })
      await loadData()
    } catch (err) {
      setFeedbackMessage({
        type: 'error',
        text: err.response?.data?.message || 'Rebuild failed. Verify backend services and logs.',
      })
    } finally {
      setRebuildLoading(false)
    }
  }

  const filteredDocuments = documents.filter((doc) => {
    const q = searchQuery.toLowerCase()
    return (
      doc.title?.toLowerCase().includes(q) ||
      doc.category?.toLowerCase().includes(q) ||
      doc.indexing_status?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#0a192f] via-[#112240] to-[#1e3a8a] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-400/30 mb-2">
            <Cpu className="w-3.5 h-3.5" />
            <span>Step 8 • AI Vector Database Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            FAISS Vector Index &amp; Text Embeddings
          </h1>
          <p className="text-xs sm:text-sm text-blue-200/90 mt-1 max-w-2xl">
            Converts extracted text chunks into high-dimensional numerical vectors using Google Gemini Embedding Model, enabling sub-millisecond semantic retrieval across Indian Standards.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition border border-white/20 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleRebuildIndex}
            disabled={rebuildLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-900 rounded-xl text-xs font-black transition shadow-lg shadow-amber-500/20 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${rebuildLoading ? 'animate-spin' : ''}`} />
            <span>{rebuildLoading ? 'Rebuilding Index...' : 'Rebuild Entire Index'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Alert */}
      {feedbackMessage && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-center justify-between animate-in fade-in duration-200 ${
            feedbackMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <div className="flex items-center gap-2.5 font-medium">
            {feedbackMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
            )}
            <span>{feedbackMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            className="p-1 hover:bg-black/5 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {[
          {
            label: 'Indexed Documents',
            val: stats?.indexed_documents ?? 0,
            sub: `of ${stats?.total_documents ?? 0} total`,
            icon: FileText,
            color: 'text-blue-600 bg-blue-50',
          },
          {
            label: 'Extracted Chunks',
            val: stats?.total_chunks ?? 0,
            sub: 'prepared for AI',
            icon: Layers,
            color: 'text-indigo-600 bg-indigo-50',
          },
          {
            label: 'FAISS Vectors',
            val: stats?.faiss?.ntotal ?? stats?.indexed_embeddings ?? 0,
            sub: 'active in index',
            icon: Database,
            color: 'text-emerald-600 bg-emerald-50',
          },
          {
            label: 'Vector Dimension',
            val: stats?.vector_dimension ?? 3072,
            sub: 'dense floats',
            icon: Cpu,
            color: 'text-purple-600 bg-purple-50',
          },
          {
            label: 'Pending Indexing',
            val: stats?.pending_indexing ?? 0,
            sub: 'processed docs',
            icon: Clock,
            color: 'text-amber-600 bg-amber-50',
          },
          {
            label: 'Failed Indexing',
            val: stats?.failed_indexing ?? 0,
            sub: 'attention needed',
            icon: AlertTriangle,
            color: 'text-red-600 bg-red-50',
          },
        ].map((item, i) => {
          const Icon = item.icon
          return (
            <div
              key={i}
              className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
                  {item.label}
                </span>
                <div className={`w-7 h-7 rounded-lg ${item.color} flex items-center justify-center`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <div>
                <div className="text-xl font-black text-slate-900 tracking-tight">
                  {item.val}
                </div>
                <div className="text-[10px] text-slate-400 font-semibold mt-0.5">
                  {item.sub}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Model & Engine Card */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Active Embedding Model
            </div>
            <div className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <span>{stats?.model_name || 'gemini-embedding-exp-03-07'}</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                Online
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
          <div>
            <span className="text-slate-400">FAISS Index Type:</span>{' '}
            <strong className="text-slate-800">{stats?.faiss?.index_type || 'IndexIDMap2(IndexFlatIP)'}</strong>
          </div>
          <div className="h-4 w-px bg-slate-200" />
          <div>
            <span className="text-slate-400">Distance Metric:</span>{' '}
            <strong className="text-slate-800">Cosine Similarity (Normalized IP)</strong>
          </div>
        </div>
      </div>

      {/* Documents Indexing Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-slate-900">
              Document Vector Indexing Status
            </h3>
            <p className="text-xs text-slate-400">
              Track vectorization progress and trigger real-time embedding generation for BIS reference documents.
            </p>
          </div>

          <div className="w-full sm:w-64 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search documents or status..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-100">
              <tr>
                <th className="py-3 px-3">Document Title</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Chunks</th>
                <th className="py-3 px-3">Indexing Status</th>
                <th className="py-3 px-3">Vectors</th>
                <th className="py-3 px-3">Last Indexed</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredDocuments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No documents found matching the search filter.
                  </td>
                </tr>
              ) : (
                filteredDocuments.map((doc) => {
                  const isIndexing = actionLoading[doc.id]
                  const status = doc.indexing_status || 'PENDING'

                  return (
                    <tr key={doc.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 truncate max-w-xs" title={doc.title}>
                          {doc.title}
                        </div>
                        <div className="text-[10px] text-slate-400">ID #{doc.id}</div>
                      </td>
                      <td className="py-3 px-3">{doc.category || 'General'}</td>
                      <td className="py-3 px-3 font-semibold text-slate-800">
                        {doc.total_chunks || 0}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            status === 'INDEXED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : status === 'INDEXING'
                              ? 'bg-blue-100 text-blue-800 animate-pulse'
                              : status === 'FAILED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {status === 'INDEXED' && <CheckCircle2 className="w-3 h-3" />}
                          {status === 'FAILED' && <AlertTriangle className="w-3 h-3" />}
                          {status}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900">
                        {doc.total_embeddings || 0}
                      </td>
                      <td className="py-3 px-3 text-slate-400">
                        {doc.last_indexed_at
                          ? new Date(doc.last_indexed_at).toLocaleDateString()
                          : 'Not yet'}
                      </td>
                      <td className="py-3 px-3 text-right">
                        {doc.processing_status !== 'PROCESSED' ? (
                          <span className="text-[10px] text-slate-400 italic">
                            Requires Text Processing
                          </span>
                        ) : status === 'INDEXED' ? (
                          <button
                            type="button"
                            onClick={() => handleIndexDocument(doc.id, true)}
                            disabled={isIndexing}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition cursor-pointer"
                          >
                            <RefreshCw className={`w-3 h-3 ${isIndexing ? 'animate-spin' : ''}`} />
                            <span>{isIndexing ? 'Re-indexing...' : 'Re-index'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleIndexDocument(doc.id, false)}
                            disabled={isIndexing}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
                          >
                            <Sparkles className={`w-3 h-3 ${isIndexing ? 'animate-spin' : ''}`} />
                            <span>{isIndexing ? 'Indexing...' : 'Index Now'}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
