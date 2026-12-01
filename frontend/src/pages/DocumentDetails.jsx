import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import documentsService from '../services/documentsService'
import DocumentStatusBadge from '../components/documents/DocumentStatusBadge'
import DocumentMetadataModal from '../components/documents/DocumentMetadataModal'
import ExtractedChunksModal from '../components/documents/ExtractedChunksModal'
import {
  ArrowLeft,
  FileText,
  Download,
  Eye,
  Calendar,
  User,
  HardDrive,
  Hash,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Edit3,
  RefreshCw,
  Lock,
  KeyRound,
  LogIn,
  UserPlus,
  ExternalLink,
  Layers,
  FileCheck2,
  BookOpen,
  Sparkles,
  Info,
  Clock,
  Check,
  X,
  FileCode,
  Cpu,
} from 'lucide-react'
import { BISLogoMark } from '../components/Icons'

export default function DocumentDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isAuthenticated, isAdmin } = useAuth()

  const [document, setDocument] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // PDF Preview & Download state
  const [previewBlobUrl, setPreviewBlobUrl] = useState(null)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [previewError, setPreviewError] = useState(null)
  const [downloading, setDownloading] = useState(false)
  const [downloadSuccess, setDownloadSuccess] = useState(false)

  // Edit Metadata Modal state
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState(null)

  // Delete Modal state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Admin Retry state
  const [statusUpdating, setStatusUpdating] = useState(false)
  const [statusMessage, setStatusMessage] = useState(null)

  // Step 7: Chunks & Processing state
  const [chunksModalOpen, setChunksModalOpen] = useState(false)
  const [processLoading, setProcessLoading] = useState(false)

  // Step 8: Vector Indexing & Embeddings state
  const [indexLoading, setIndexLoading] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    fetchDocument()

    return () => {
      if (previewBlobUrl) {
        URL.revokeObjectURL(previewBlobUrl)
      }
    }
  }, [id])

  const fetchDocument = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await documentsService.getDocumentDetail(id)
      setDocument(data)
    } catch (err) {
      console.error('Failed to load document details:', err)
      setError(
        err.response?.data?.detail ||
          err.message ||
          'BIS Document not found or you are not authorized to view it.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Load in-browser PDF preview via authenticated endpoint
  const handleLoadPreview = async () => {
    if (previewBlobUrl) return // already loaded
    setPreviewLoading(true)
    setPreviewError(null)
    try {
      const blob = await documentsService.previewDocument(id)
      const url = URL.createObjectURL(blob)
      setPreviewBlobUrl(url)
    } catch (err) {
      console.error('Failed to preview document:', err)
      setPreviewError(
        err.response?.data?.detail || 'Unable to preview PDF document. Please try downloading instead.'
      )
    } finally {
      setPreviewLoading(false)
    }
  }

  // Handle authenticated download
  const handleDownload = async () => {
    setDownloading(true)
    try {
      await documentsService.downloadDocument(id, document?.original_file_name || `${document?.title}.pdf`)
      setDownloadSuccess(true)
      setTimeout(() => setDownloadSuccess(false), 3000)
    } catch (err) {
      console.error('Download failed:', err)
      alert(err.response?.data?.detail || 'Failed to download document.')
    } finally {
      setDownloading(false)
    }
  }

  // Handle metadata update
  const handleEditSubmit = async (formData) => {
    setEditLoading(true)
    setEditError(null)
    try {
      const updated = await documentsService.updateDocumentMetadata(id, formData)
      setDocument((prev) => ({
        ...prev,
        ...updated,
      }))
      setIsEditOpen(false)
    } catch (err) {
      console.error('Metadata update failed:', err)
      setEditError(
        err.response?.data?.detail ||
          (err.response?.data && Object.values(err.response.data)[0]) ||
          'Failed to update document metadata.'
      )
    } finally {
      setEditLoading(false)
    }
  }

  // Handle document deletion
  const handleDeleteConfirm = async () => {
    setDeleteLoading(true)
    try {
      await documentsService.deleteDocument(id)
      navigate('/documents', { replace: true })
    } catch (err) {
      console.error('Delete failed:', err)
      alert(err.response?.data?.detail || 'Failed to delete document.')
      setDeleteLoading(false)
    }
  }

  // Step 7: Document Processing & Chunks extraction
  const handleProcessDocument = async () => {
    setProcessLoading(true)
    setStatusMessage(null)
    try {
      const res = await documentsService.processDocument(id)
      if (res.document) {
        setDocument(res.document)
      } else {
        await fetchDocument()
      }
      if (res.result?.status === 'REQUIRES_OCR') {
        setStatusMessage('Notice: Scanned document requires OCR processing (Step 7 restriction).')
      } else if (res.result?.status === 'PROCESSED') {
        setStatusMessage(
          `Success: Extracted ${res.result.total_chunks} chunks across ${res.result.total_pages} page(s) (${res.result.total_characters?.toLocaleString()} chars).`
        )
      } else {
        setStatusMessage(res.result?.error || 'Processing completed.')
      }
      setTimeout(() => setStatusMessage(null), 5000)
    } catch (err) {
      console.error('Processing failed:', err)
      alert(err.response?.data?.detail || err.response?.data?.error || 'Document extraction and chunking failed.')
      await fetchDocument()
    } finally {
      setProcessLoading(false)
    }
  }

  // Step 8: Embeddings & Vector Indexing handler
  const handleIndexDocument = async (force = false) => {
    setIndexLoading(true)
    setStatusMessage(null)
    try {
      const res = force
        ? await documentsService.adminReindexDocument(id)
        : await documentsService.adminIndexDocument(id)

      setStatusMessage(res.message || 'Embeddings generated and indexed in FAISS successfully.')
      await fetchDocument()
      setTimeout(() => setStatusMessage(null), 5000)
    } catch (err) {
      console.error('Indexing failed:', err)
      alert(err.response?.data?.message || 'Indexing failed. Verify API key and backend logs.')
      await fetchDocument()
    } finally {
      setIndexLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="h-6 w-36 bg-slate-200 rounded-lg" />
          <div className="h-56 bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="h-8 w-64 bg-slate-200 rounded-xl" />
            <div className="h-5 w-3/4 bg-slate-200 rounded-lg" />
            <div className="h-4 w-1/2 bg-slate-200 rounded-lg" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-44 bg-white rounded-2xl border border-slate-200" />
            <div className="h-44 bg-white rounded-2xl border border-slate-200" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !document) {
    return (
      <div className="w-full min-h-screen bg-slate-50 py-16 px-4">
        <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Document Unavailable</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            {error || 'The requested BIS Document could not be found or you lack permission to view it.'}
          </p>
          <div className="pt-2">
            <Link
              to="/documents"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Document Library</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // ─── UNAUTHENTICATED: SCREEN-FIT "FIRST LOGIN TO ACCESS" VIEW ───
  if (!isAuthenticated) {
    return (
      <div className="w-full min-h-[calc(100vh-90px)] bg-slate-50/80 py-4 sm:py-6 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center animate-fade-in font-sans">
        <div className="max-w-2xl mx-auto w-full space-y-3">
          {/* Top Breadcrumb */}
          <div className="flex items-center justify-between text-xs">
            <Link
              to="/documents"
              className="inline-flex items-center gap-1.5 font-bold text-slate-500 hover:text-blue-600 transition group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              <span>Back to Document Library</span>
            </Link>

            <span className="text-[11px] font-extrabold text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200">
              DOC ID: #{document.id}
            </span>
          </div>

          {/* Screen-Fit Unique First Login To Access Card */}
          <div className="relative overflow-hidden rounded-3xl border-2 border-blue-200/90 bg-gradient-to-br from-[#06112C] via-[#0D1F4D] to-[#012557] text-white p-6 sm:p-7 shadow-2xl">
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-60 h-60 bg-blue-500/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-60 h-60 bg-indigo-500/25 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none" />

            <div className="relative z-10 text-center space-y-3.5">
              <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md">
                <span className="px-2 py-0.5 rounded-lg bg-blue-600 text-white font-black text-xs shadow-xs">
                  PDF Reference
                </span>
                <span className="text-xs font-bold text-white max-w-[240px] sm:max-w-md truncate">
                  {document.title}
                </span>
                <span className="text-[10px] font-bold text-sky-200 bg-sky-950/60 px-2 py-0.5 rounded-full border border-sky-400/30">
                  {document.category}
                </span>
              </div>

              {/* Glowing Holographic Lock Emblem */}
              <div className="relative inline-flex items-center justify-center pt-0.5">
                <div className="w-14 sm:w-16 h-14 sm:h-16 rounded-2xl bg-gradient-to-tr from-blue-500 via-indigo-500 to-sky-300 p-0.5 shadow-xl shadow-blue-500/35">
                  <div className="w-full h-full bg-[#081536] rounded-[14px] flex items-center justify-center relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-600/30 to-transparent" />
                    <Lock className="w-7 sm:w-8 h-7 sm:h-8 text-sky-300 drop-shadow-[0_0_10px_rgba(56,189,248,0.6)]" />
                  </div>
                </div>
                <div className="absolute -top-1 -right-1 w-5 sm:w-6 h-5 sm:h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-black shadow-md">
                  <KeyRound className="w-3 h-3" />
                </div>
              </div>

              {/* Title & Subtitle */}
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-500/15 border border-sky-400/30 text-sky-300 text-[10px] font-extrabold uppercase tracking-widest">
                  <ShieldAlert className="w-3 h-3 text-amber-400" />
                  <span>Access Restriction • Protected Content</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-sky-100 to-blue-200">
                  First Login to Access
                </h2>

                <p className="text-xs sm:text-sm font-bold text-sky-200/90 max-w-md mx-auto">
                  PDF document preview, download links &amp; metadata for{' '}
                  <span className="text-white underline decoration-sky-400 font-extrabold">
                    {document.title}
                  </span>{' '}
                  require verified sign-in.
                </p>

                <p className="text-[11px] text-slate-300/80 max-w-md mx-auto leading-relaxed">
                  बीआईएस आधिकारिक दस्तावेज़, पीडीएफ पूर्वावलोकन एवं डाउनलोड करने के लिए कृपया पहले लॉगिन करें।
                </p>
              </div>

              {/* Dual Action CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link
                  to="/login"
                  state={{ from: location.pathname }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white font-extrabold text-xs shadow-lg shadow-blue-500/40 transition hover:scale-[1.02] active:scale-[0.98]"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login with Credentials</span>
                </Link>

                <Link
                  to="/register"
                  state={{ from: location.pathname }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-sky-100 hover:text-white font-bold text-xs border border-white/20 transition hover:scale-[1.02]"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create BIS Account</span>
                </Link>
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-center gap-6 text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Government Reference
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Secure SHA-256 Storage
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> PDF Verification
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ─── AUTHENTICATED: FULL DOCUMENT DETAILS & PREVIEW ───
  const canEdit = document.can_edit || isAdmin
  const canDelete = document.can_delete || isAdmin

  return (
    <div className="w-full min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Breadcrumb & Action Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            to="/documents"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-blue-700 transition group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to BIS Document Library</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {document.total_chunks > 0 && (
              <button
                type="button"
                onClick={() => setChunksModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold text-xs border border-sky-200 shadow-xs transition"
              >
                <Layers className="w-3.5 h-3.5 text-sky-600" />
                <span>View Chunks ({document.total_chunks})</span>
              </button>
            )}

            {(canEdit || isAdmin) && (
              <button
                type="button"
                onClick={handleProcessDocument}
                disabled={processLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs border border-slate-300 shadow-xs transition disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${processLoading ? 'animate-spin' : ''}`} />
                <span>{processLoading ? 'Processing...' : document.total_chunks > 0 ? 'Reprocess Chunks' : 'Process Document'}</span>
              </button>
            )}

            {canEdit && (
              <button
                type="button"
                onClick={() => setIsEditOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs border border-slate-300 shadow-xs transition"
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                <span>Edit Metadata</span>
              </button>
            )}

            {canDelete && (
              <button
                type="button"
                onClick={() => setIsDeleteOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-600 font-bold text-xs border border-rose-200 shadow-xs transition"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                <span>Delete</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 transition disabled:opacity-50"
            >
              {downloading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Downloading...</span>
                </>
              ) : downloadSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Downloaded!</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Status Message Notification if any */}
        {statusMessage && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between animate-fade-in">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              {statusMessage}
            </span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-emerald-700 hover:text-emerald-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Hero Header Card */}
        <div className="bg-gradient-to-r from-[#031536] via-[#08225C] to-[#023E8A] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg bg-sky-500/20 text-sky-200 border border-sky-400/30 text-xs font-extrabold uppercase tracking-wide">
                  {document.category}
                </span>
                <DocumentStatusBadge status={document.processing_status} size="sm" />
                <span className="text-[11px] font-bold text-slate-300 bg-white/10 px-2 py-0.5 rounded-md">
                  Doc #{document.id}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight text-white">
                {document.title}
              </h1>

              {document.description ? (
                <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed font-normal">
                  {document.description}
                </p>
              ) : (
                <p className="text-xs text-blue-200/60 italic">No detailed description provided for this document.</p>
              )}
            </div>

            {/* Quick File Specs Pill */}
            <div className="flex-shrink-0 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 sm:p-5 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-sky-200 font-bold">
                <FileText className="w-4 h-4 text-sky-400" />
                <span className="truncate max-w-[180px]">{document.original_file_name}</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-slate-300 text-[11px]">
                <span>Format: <strong className="text-white uppercase">{document.file_type || 'PDF'}</strong></span>
                <span>Size: <strong className="text-white">{document.file_size_human}</strong></span>
              </div>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-4 text-[11px] text-slate-300">
                <span>Uploaded: <strong className="text-white">{document.created_at ? new Date(document.created_at).toLocaleDateString() : 'N/A'}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Two-Column Details & Preview Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Metadata & Technical Information */}
          <div className="lg:col-span-1 space-y-5">
            {/* Metadata Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-3">
                <Info className="w-4 h-4 text-blue-600" />
                Document Metadata
              </h3>

              <div className="space-y-3.5 text-xs">
                <div>
                  <div className="text-[11px] font-semibold text-slate-400">Title</div>
                  <div className="font-bold text-slate-800 break-words">{document.title}</div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-400">Original File Name</div>
                  <div className="font-mono text-[11px] text-slate-700 break-all">{document.original_file_name}</div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-400">Category</div>
                  <div className="font-semibold text-blue-900 bg-blue-50 px-2 py-0.5 rounded-md inline-block mt-0.5">
                    {document.category}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-400">Uploaded By</div>
                  <div className="font-bold text-slate-800 flex items-center gap-1.5 mt-0.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{document.uploader_name || 'System / Administrator'}</span>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-400">Upload Date</div>
                  <div className="font-medium text-slate-700 flex items-center gap-1.5 mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{document.created_at ? new Date(document.created_at).toLocaleString() : 'N/A'}</span>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-400">File Size</div>
                  <div className="font-medium text-slate-700 flex items-center gap-1.5 mt-0.5">
                    <HardDrive className="w-3.5 h-3.5 text-slate-400" />
                    <span>{document.file_size_human} ({document.file_size?.toLocaleString()} bytes)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Related Standards / Services Card */}
            {(document.related_standard || document.related_service) && (
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Layers className="w-4 h-4 text-blue-600" />
                  Linked BIS Entities
                </h3>

                {document.related_standard && (
                  <div className="p-3 bg-blue-50/60 rounded-2xl border border-blue-100 space-y-1">
                    <div className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Indian Standard</div>
                    <Link
                      to={`/standards/${document.related_standard.id}`}
                      className="font-bold text-xs text-blue-900 hover:text-blue-700 flex items-center justify-between group"
                    >
                      <span>{document.related_standard.is_number}: {document.related_standard.title}</span>
                      <ExternalLink className="w-3 h-3 text-blue-500 group-hover:translate-x-0.5 transition" />
                    </Link>
                  </div>
                )}

                {document.related_service && (
                  <div className="p-3 bg-indigo-50/60 rounded-2xl border border-indigo-100 space-y-1">
                    <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">BIS Service</div>
                    <Link
                      to={`/services/${document.related_service.id}`}
                      className="font-bold text-xs text-indigo-900 hover:text-indigo-700 flex items-center justify-between group"
                    >
                      <span>{document.related_service.name}</span>
                      <ExternalLink className="w-3 h-3 text-indigo-500 group-hover:translate-x-0.5 transition" />
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Security & Integrity Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-3">
                <Hash className="w-4 h-4 text-emerald-600" />
                Security &amp; Integrity
              </h3>

              <div className="space-y-2 text-xs">
                <div className="text-[11px] font-semibold text-slate-400">SHA-256 Checksum</div>
                <div className="font-mono text-[10px] text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200 break-all select-all">
                  {document.checksum || 'SHA-256 verified on upload'}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-semibold pt-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Bitstream signature verified &amp; deduplicated</span>
                </div>
              </div>
            </div>

            {/* Step 7: Processing & Chunking Information Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-600" />
                  Text Extraction &amp; Chunks
                </h3>
                <DocumentStatusBadge status={document.processing_status} />
              </div>

              {/* 4-Box Metric Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Pages</div>
                  <div className="text-base font-black text-slate-800">{document.total_pages || 0}</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Extracted Chars</div>
                  <div className="text-base font-black text-slate-800">
                    {document.total_characters ? document.total_characters.toLocaleString() : 0}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-100 space-y-1">
                  <div className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Generated Chunks</div>
                  <div className="text-base font-black text-blue-900">{document.total_chunks || 0}</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Chunk Unit</div>
                  <div className="text-xs font-bold text-slate-700 mt-1">Characters</div>
                </div>
              </div>

              {/* Timestamp & Error Warning */}
              <div className="space-y-2 pt-1 text-xs">
                <div className="text-[11px] text-slate-500 flex items-center justify-between">
                  <span>Last Processed:</span>
                  <strong className="text-slate-700 font-semibold">
                    {document.last_processed_at ? new Date(document.last_processed_at).toLocaleString() : 'Not processed'}
                  </strong>
                </div>

                {document.error_message && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] leading-relaxed flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-bold block">Processing Notice:</strong>
                      {document.error_message}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col gap-2">
                {document.total_chunks > 0 && (
                  <button
                    type="button"
                    onClick={() => setChunksModalOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 transition cursor-pointer"
                  >
                    <Layers className="w-4 h-4" />
                    <span>View Extracted Chunks ({document.total_chunks})</span>
                  </button>
                )}

                {(canEdit || isAdmin) && (
                  <button
                    type="button"
                    onClick={handleProcessDocument}
                    disabled={processLoading}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs border border-slate-200 transition cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${processLoading ? 'animate-spin' : ''}`} />
                    <span>
                      {processLoading
                        ? 'Running Extraction Pipeline...'
                        : document.total_chunks > 0
                        ? 'Reprocess & Regenerate Chunks'
                        : 'Start Text Extraction Pipeline'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Step 8: Text Embeddings & Vector Indexing Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-purple-600" />
                  Vector Index &amp; Embeddings
                </h3>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    document.indexing_status === 'INDEXED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : document.indexing_status === 'INDEXING'
                      ? 'bg-blue-100 text-blue-800 animate-pulse'
                      : document.indexing_status === 'FAILED'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {document.indexing_status === 'INDEXED' && <CheckCircle2 className="w-3 h-3" />}
                  {document.indexing_status === 'FAILED' && <AlertTriangle className="w-3 h-3" />}
                  {document.indexing_status || 'PENDING'}
                </span>
              </div>

              {/* 4-Box Metric Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-purple-50/70 border border-purple-100 space-y-1">
                  <div className="text-[10px] font-bold text-purple-600 uppercase tracking-wider">
                    Indexed Vectors
                  </div>
                  <div className="text-base font-black text-purple-900">
                    {document.total_embeddings || 0}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Vector Store
                  </div>
                  <div className="text-xs font-bold text-slate-700 mt-1 truncate" title="FAISS FlatIP">
                    FAISS FlatIP
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    AI Model
                  </div>
                  <div className="text-xs font-bold text-slate-700 mt-1 truncate" title="Gemini Embeddings">
                    Gemini Exp
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Dimension
                  </div>
                  <div className="text-xs font-bold text-slate-700 mt-1">3072 / 768</div>
                </div>
              </div>

              {/* Timestamp & Error Warning */}
              <div className="space-y-2 pt-1 text-xs">
                <div className="text-[11px] text-slate-500 flex items-center justify-between">
                  <span>Last Indexed:</span>
                  <strong className="text-slate-700 font-semibold">
                    {document.last_indexed_at
                      ? new Date(document.last_indexed_at).toLocaleString()
                      : 'Not indexed'}
                  </strong>
                </div>

                {document.indexing_error && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] leading-relaxed flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-bold block">Indexing Error:</strong>
                      {document.indexing_error}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col gap-2">
                {(canEdit || isAdmin) && (
                  <button
                    type="button"
                    onClick={() => handleIndexDocument(document.indexing_status === 'INDEXED')}
                    disabled={indexLoading || document.processing_status !== 'PROCESSED'}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs shadow-md shadow-purple-600/20 transition cursor-pointer"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${indexLoading ? 'animate-spin' : ''}`} />
                    <span>
                      {indexLoading
                        ? 'Generating Embeddings...'
                        : document.indexing_status === 'INDEXED'
                        ? 'Re-index Document in FAISS'
                        : 'Generate Embeddings & Index'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: PDF Preview / Viewer */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col min-h-[600px]">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-blue-600" />
                  <h3 className="text-sm font-black text-slate-900">PDF Document Preview</h3>
                </div>

                <div className="flex items-center gap-2">
                  {!previewBlobUrl && (
                    <button
                      type="button"
                      onClick={handleLoadPreview}
                      disabled={previewLoading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition border border-blue-200"
                    >
                      {previewLoading ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          <span>Loading Preview...</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3" />
                          <span>Load Interactive Preview</span>
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download</span>
                  </button>
                </div>
              </div>

              {/* Preview Body */}
              <div className="flex-1 w-full bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 flex flex-col items-center justify-center relative min-h-[500px]">
                {previewLoading ? (
                  <div className="text-center space-y-3 p-8">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-xs font-bold text-slate-700">Fetching PDF stream securely...</p>
                    <p className="text-[11px] text-slate-400">Verifying JWT token authorization</p>
                  </div>
                ) : previewError ? (
                  <div className="text-center space-y-3 p-8 max-w-md">
                    <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
                    <h4 className="text-sm font-bold text-slate-800">Preview Unavailable</h4>
                    <p className="text-xs text-slate-500">{previewError}</p>
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-xs"
                    >
                      Download PDF to View
                    </button>
                  </div>
                ) : previewBlobUrl ? (
                  <iframe
                    src={previewBlobUrl}
                    title={document.title}
                    className="w-full h-full min-h-[580px] rounded-2xl border-0"
                  />
                ) : (
                  <div className="text-center space-y-4 p-8 max-w-md">
                    <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-inner">
                      <FileText className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-base font-bold text-slate-800">Interactive PDF Viewer</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Click below to view the verified PDF document directly within the browser window.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLoadPreview}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/30 transition hover:scale-[1.02]"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Open In-Browser PDF Preview</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Metadata Edit Modal */}
      <DocumentMetadataModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleEditSubmit}
        document={document}
        loading={editLoading}
        error={editError}
      />

      {/* Delete Confirmation Modal */}
      {isDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900">Delete Document</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Are you sure you want to delete <strong className="text-slate-800">{document.title}</strong>?
                This action is permanent and will remove the file from storage and database.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteOpen(false)}
                disabled={deleteLoading}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleteLoading}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-md transition disabled:opacity-50"
              >
                {deleteLoading ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 7: Extracted Chunks Viewer Modal */}
      <ExtractedChunksModal
        isOpen={chunksModalOpen}
        onClose={() => setChunksModalOpen(false)}
        documentId={document.id}
        documentTitle={document.title}
      />
    </div>
  )
}
