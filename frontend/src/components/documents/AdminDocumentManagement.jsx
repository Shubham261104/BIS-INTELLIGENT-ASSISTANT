import React, { useState, useEffect, useCallback } from 'react'
import { documentsService } from '../../services/documentsService'
import DocumentStatusBadge from './DocumentStatusBadge'
import DocumentMetadataModal from './DocumentMetadataModal'
import ExtractedChunksModal from './ExtractedChunksModal'
import {
  FileText,
  Search,
  Filter,
  Download,
  Eye,
  Edit2,
  Trash2,
  RefreshCw,
  HardDrive,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
} from 'lucide-react'
import { Link } from 'react-router-dom'

export default function AdminDocumentManagement() {
  const [documents, setDocuments] = useState([])
  const [categories, setCategories] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  // Filters
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    count: 0,
    total_pages: 1,
    current_page: 1,
  })

  // Edit Modal
  const [editingDoc, setEditingDoc] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState(null)

  // Step 7: Chunks Viewer & Processing
  const [viewingChunksDoc, setViewingChunksDoc] = useState(null)
  const [processingId, setProcessingId] = useState(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [docsData, statsData, catsData] = await Promise.all([
        documentsService.adminGetDocuments({
          page,
          search: search.trim() || undefined,
          category: selectedCategory !== 'All' ? selectedCategory : undefined,
          status: selectedStatus !== 'All' ? selectedStatus : undefined,
        }),
        documentsService.adminGetStatistics(),
        documentsService.getCategories(),
      ])

      setDocuments(docsData.results || [])
      setStats(statsData)
      setCategories(catsData.results || [])
      setPagination({
        count: docsData.count || docsData.total_count || 0,
        total_pages: Math.ceil((docsData.count || 1) / 20) || 1,
        current_page: page,
      })
    } catch (err) {
      console.error('Failed to load admin document data:', err)
      setError('Failed to load document records. Please verify admin session.')
    } finally {
      setLoading(false)
    }
  }, [page, search, selectedCategory, selectedStatus])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Update Status (e.g. Retry processing)
  const handleStatusChange = async (docId, newStatus) => {
    try {
      await documentsService.adminUpdateStatus(docId, newStatus)
      setSuccessMsg(`Document processing status updated to ${newStatus}.`)
      fetchData()
      setTimeout(() => setSuccessMsg(null), 3500)
    } catch (err) {
      setError('Failed to update document status.')
    }
  }

  // Step 7: Trigger extraction & chunking
  const handleProcessDoc = async (docId) => {
    setProcessingId(docId)
    try {
      const res = await documentsService.processDocument(docId)
      setSuccessMsg(
        res.result?.status === 'PROCESSED'
          ? `Document processed: ${res.result.total_chunks} chunks extracted.`
          : `Processing completed with status: ${res.result?.status || 'UNKNOWN'}`
      )
      fetchData()
      setTimeout(() => setSuccessMsg(null), 4000)
    } catch (err) {
      setError(err.response?.data?.detail || 'Extraction and chunking failed.')
    } finally {
      setProcessingId(null)
    }
  }

  // Edit Metadata
  const handleEditSubmit = async (formData) => {
    setEditLoading(true)
    setEditError(null)
    try {
      await documentsService.updateDocument(editingDoc.id, formData)
      setSuccessMsg(`Document metadata updated successfully.`)
      setModalOpen(false)
      setEditingDoc(null)
      fetchData()
      setTimeout(() => setSuccessMsg(null), 3500)
    } catch (err) {
      setEditError(err.response?.data?.detail || 'Failed to update metadata.')
    } finally {
      setEditLoading(false)
    }
  }

  // Delete
  const handleDelete = async (doc) => {
    if (!window.confirm(`Are you sure you want to delete "${doc.title}"? This will remove the file from storage.`)) {
      return
    }
    try {
      await documentsService.deleteDocument(doc.id)
      setSuccessMsg(`Document "${doc.title}" deleted successfully.`)
      fetchData()
      setTimeout(() => setSuccessMsg(null), 3500)
    } catch (err) {
      setError('Failed to delete document.')
    }
  }

  // Download
  const handleDownload = async (doc) => {
    try {
      await documentsService.downloadDocument(doc.id, doc.original_file_name)
    } catch (err) {
      alert('Failed to download document.')
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-900 font-extrabold text-lg sm:text-xl tracking-tight">
            <FileText className="w-6 h-6 text-blue-600" />
            <span>Admin Document Repository &amp; Storage</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor uploaded Indian Standards, manage processing pipelines, and govern storage files.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/documents/upload"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Upload New Document</span>
          </Link>

          <button
            type="button"
            onClick={fetchData}
            className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition"
            title="Refresh list"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-xs text-emerald-800 font-bold animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2 text-xs text-rose-800 font-bold animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 5 Statistics Metric Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Total Docs</div>
            <div className="text-xl font-black text-slate-900 mt-1">{stats.total_documents}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Processed</div>
            <div className="text-xl font-black text-emerald-600 mt-1">{stats.processed_documents}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Pending</div>
            <div className="text-xl font-black text-amber-600 mt-1">{stats.pending_documents}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Processing</div>
            <div className="text-xl font-black text-blue-600 mt-1">{stats.processing_documents}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Failed</div>
            <div className="text-xl font-black text-rose-600 mt-1">{stats.failed_documents}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Storage Used</div>
            <div className="text-base font-black text-indigo-700 mt-1 font-mono">{stats.total_storage_human}</div>
          </div>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search by title, original filename, or category..."
            className="w-full h-10 pl-9 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value)
              setPage(1)
            }}
            className="w-full h-10 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.id || c.slug} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value)
              setPage(1)
            }}
            className="w-full h-10 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="PROCESSED">Processed</option>
            <option value="PENDING">Pending Processing</option>
            <option value="PROCESSING">Processing</option>
            <option value="FAILED">Processing Failed</option>
            <option value="UPLOADED">Uploaded</option>
          </select>
        </div>
      </div>

      {/* Admin Documents Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading document catalog...</div>
        ) : documents.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No documents found matching current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4">Document Title &amp; File</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">File Size</th>
                  <th className="py-3.5 px-4">Pipeline Status</th>
                  <th className="py-3.5 px-4">Status Actions</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <Link
                            to={`/documents/${doc.id}`}
                            className="font-bold text-slate-900 hover:text-blue-600 line-clamp-1 transition"
                          >
                            {doc.title}
                          </Link>
                          <div className="text-[11px] text-slate-400 font-mono truncate">
                            {doc.original_file_name}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-700 font-medium">
                      {doc.category}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600 font-semibold font-mono">
                      {doc.file_size_human}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <DocumentStatusBadge status={doc.processing_status} />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {doc.processing_status === 'FAILED' ? (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(doc.id, 'PENDING')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-bold border border-rose-200 transition cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Retry</span>
                        </button>
                      ) : (
                        <select
                          value={doc.processing_status}
                          onChange={(e) => handleStatusChange(doc.id, e.target.value)}
                          className="text-[10px] font-bold px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white cursor-pointer"
                        >
                          <option value="UPLOADED">Uploaded</option>
                          <option value="PENDING">Pending</option>
                          <option value="PROCESSING">Processing</option>
                          <option value="PROCESSED">Processed</option>
                          <option value="FAILED">Failed</option>
                          <option value="REQUIRES_OCR">Requires OCR</option>
                        </select>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingChunksDoc(doc)}
                          className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition cursor-pointer"
                          title="View Extracted Chunks"
                        >
                          <Layers className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleProcessDoc(doc.id)}
                          disabled={processingId === doc.id}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer disabled:opacity-50"
                          title="Process / Reprocess Chunks"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${processingId === doc.id ? 'animate-spin text-blue-600' : ''}`} />
                        </button>

                        <Link
                          to={`/documents/${doc.id}`}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="View Details & Preview"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDownload(doc)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                          title="Download PDF"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingDoc(doc)
                            setModalOpen(true)
                          }}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                          title="Edit Metadata"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(doc)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          title="Delete Document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.total_pages > 1 && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>
              Total documents: <strong>{pagination.count}</strong>
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 font-bold text-slate-700">
                {page} / {pagination.total_pages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}
                disabled={page === pagination.total_pages}
                className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Screen-Fit Edit Metadata Modal */}
      <DocumentMetadataModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setEditingDoc(null)
        }}
        onSubmit={handleEditSubmit}
        document={editingDoc}
        loading={editLoading}
        error={editError}
      />

      {/* Step 7: Extracted Chunks Modal */}
      <ExtractedChunksModal
        isOpen={Boolean(viewingChunksDoc)}
        onClose={() => setViewingChunksDoc(null)}
        documentId={viewingChunksDoc?.id}
        documentTitle={viewingChunksDoc?.title}
      />
    </div>
  )
}
