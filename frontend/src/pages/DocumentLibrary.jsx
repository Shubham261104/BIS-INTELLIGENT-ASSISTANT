import React, { useState, useEffect, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { documentsService } from '../services/documentsService'
import DocumentCard from '../components/documents/DocumentCard'
import DocumentTable from '../components/documents/DocumentTable'
import DocumentSearch from '../components/documents/DocumentSearch'
import DocumentFilters from '../components/documents/DocumentFilters'
import ServicesPagination from '../components/services/ServicesPagination'
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  Clock,
  AlertCircle,
  HardDrive,
  LayoutGrid,
  List,
  RotateCcw,
  ShieldCheck,
  Lock,
  KeyRound,
  LogIn,
  UserPlus,
  ShieldAlert,
  ArrowLeft,
} from 'lucide-react'

export default function DocumentLibrary() {
  const { isAuthenticated } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const searchParam = searchParams.get('search') || ''
  const categoryParam = searchParams.get('category') || 'All'
  const statusParam = searchParams.get('status') || 'All'
  const sortParam = searchParams.get('sort') || '-created_at'
  const pageParam = parseInt(searchParams.get('page') || '1', 10)

  const [documents, setDocuments] = useState([])
  const [categories, setCategories] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [viewMode, setViewMode] = useState('grid') // 'grid' | 'table'

  // Metric counts
  const [counts, setCounts] = useState({
    total: 0,
    processed: 0,
    pending: 0,
    failed: 0,
  })

  // Fetch Categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const catData = await documentsService.getCategories()
        setCategories(catData.results || [])
      } catch (err) {
        console.error('Failed to load document categories:', err)
      }
    }
    fetchCats()
  }, [])

  // Fetch Documents
  const fetchDocuments = useCallback(async () => {
    if (!isAuthenticated) return
    setLoading(true)
    setError(null)
    try {
      const params = {
        page: pageParam,
        ordering: sortParam,
      }
      if (searchParam) params.search = searchParam
      if (categoryParam !== 'All') params.category = categoryParam
      if (statusParam !== 'All') params.status = statusParam

      const data = await documentsService.getDocuments(params)
      const results = data.results || []
      setDocuments(results)
      const count = data.total_count ?? data.count ?? 0
      setTotalCount(count)

      // Calculate quick counts from results or overall
      const processed = results.filter((d) => d.processing_status === 'PROCESSED').length
      const pending = results.filter((d) => d.processing_status === 'PENDING' || d.processing_status === 'UPLOADED').length
      const failed = results.filter((d) => d.processing_status === 'FAILED').length

      setCounts({
        total: count,
        processed: processed,
        pending: pending,
        failed: failed,
      })
    } catch (err) {
      console.error('Failed to load documents:', err)
      setError('Could not load documents. Please check your network connection.')
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated, pageParam, searchParam, categoryParam, statusParam, sortParam])

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  const updateUrlParams = (newParams) => {
    const current = Object.fromEntries(searchParams.entries())
    const merged = { ...current, ...newParams }
    Object.keys(merged).forEach((k) => {
      if (!merged[k] || merged[k] === 'All') delete merged[k]
    })
    setSearchParams(merged)
  }

  const handleSearch = (q) => {
    updateUrlParams({ search: q, page: '1' })
  }

  const handleCategoryChange = (cat) => {
    updateUrlParams({ category: cat, page: '1' })
  }

  const handleStatusChange = (st) => {
    updateUrlParams({ status: st, page: '1' })
  }

  const handleSortChange = (sort) => {
    updateUrlParams({ sort, page: '1' })
  }

  const handleResetFilters = () => {
    setSearchParams({})
  }

  const handleDownload = async (doc) => {
    try {
      await documentsService.downloadDocument(doc.id, doc.original_file_name)
    } catch (err) {
      alert('Failed to download document. Please ensure your session is active.')
    }
  }

  const totalPages = Math.ceil(totalCount / 12) || 1

  // ─── UNAUTHENTICATED: SCREEN-FIT "FIRST LOGIN TO ACCESS" VIEW ───
  if (!isAuthenticated) {
    return (
      <div className="w-full min-h-[calc(100vh-90px)] bg-slate-50/80 py-4 sm:py-6 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center animate-fade-in font-sans">
        <div className="max-w-2xl mx-auto w-full space-y-3">
          {/* Compact Top Navigation Breadcrumb */}
          <div className="flex items-center justify-between text-xs">
            <Link
              to="/standards"
              className="inline-flex items-center gap-1.5 font-bold text-slate-500 hover:text-blue-600 transition group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              <span>Explore Indian Standards</span>
            </Link>

            <span className="text-[11px] font-extrabold text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200">
              BIS Document Library
            </span>
          </div>

          {/* Screen-Fit Unique First Login To Access Card */}
          <div className="relative overflow-hidden rounded-3xl border-2 border-blue-200/90 bg-gradient-to-br from-[#06112C] via-[#0D1F4D] to-[#012557] text-white p-6 sm:p-7 shadow-2xl">
            {/* Ambient Lighting Orbs */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-60 h-60 bg-blue-500/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-60 h-60 bg-indigo-500/25 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none" />

            <div className="relative z-10 text-center space-y-3.5">
              {/* Library Bar */}
              <div className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md">
                <FileText className="w-4 h-4 text-sky-300" />
                <span className="text-xs font-bold text-white">
                  Bureau of Indian Standards Document Repository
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

              {/* Unique Title & Subtitle */}
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-500/15 border border-sky-400/30 text-sky-300 text-[10px] font-extrabold uppercase tracking-widest">
                  <ShieldAlert className="w-3 h-3 text-amber-400" />
                  <span>Access Restriction • Protected Content</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-sky-100 to-blue-200">
                  First Login to Access
                </h2>

                <p className="text-xs sm:text-sm font-bold text-sky-200/90 max-w-md mx-auto">
                  Access to full PDF Indian Standards, Quality Control Orders (QCOs), guidelines, and reference documents requires user sign-in.
                </p>

                <p className="text-[11px] text-slate-300/80 max-w-md mx-auto leading-relaxed">
                  बीआईएस दस्तावेज़ लाइब्रेरी तक पहुँचने और पीडीएफ डाउनलोड करने के लिए कृपया पहले लॉगिन करें।
                </p>
              </div>

              {/* 4 Feature Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-left max-w-xl mx-auto">
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-sky-300 flex-shrink-0" />
                  <span className="text-[10.5px] font-bold text-white truncate">Full Standard PDFs</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2">
                  <UploadCloud className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0" />
                  <span className="text-[10.5px] font-bold text-white truncate">PDF Upload Portal</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2">
                  <HardDrive className="w-3.5 h-3.5 text-purple-300 flex-shrink-0" />
                  <span className="text-[10.5px] font-bold text-white truncate">Secure Storage</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
                  <span className="text-[10.5px] font-bold text-white truncate">Verified Gazettes</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                <Link
                  to="/login"
                  state={{ from: { pathname: '/documents' } }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-extrabold text-xs shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login to Access Library</span>
                </Link>

                <Link
                  to="/register"
                  state={{ from: { pathname: '/documents' } }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 backdrop-blur-md transition-all cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create Free Account</span>
                </Link>

                <Link
                  to="/standards"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-slate-300 hover:text-white font-semibold text-xs hover:bg-white/5 transition"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Back to Standards</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16 font-sans">
      {/* ─── Hero Banner ─────────────────────────────────────────────────── */}
      <div className="relative bg-gradient-to-br from-[#012557] via-[#023E8A] to-[#0077B6] text-white pt-12 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden shadow-inner">
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="max-w-6xl mx-auto relative z-10 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sky-200 text-xs font-bold shadow-xs">
            <ShieldCheck className="w-4 h-4 text-sky-300" />
            <span>Official BIS Regulatory Repository</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            BIS Document Library
          </h1>

          <p className="text-sm sm:text-base text-blue-100 font-normal leading-relaxed max-w-2xl mx-auto">
            Access and manage Indian Standards, gazette notifications, Quality Control Orders (QCOs),
            and technical guidelines.
          </p>

          {/* Search Bar */}
          <div className="w-full max-w-2xl mx-auto pt-4">
            <DocumentSearch
              searchTerm={searchParam}
              onSearch={handleSearch}
              placeholder="Search by document title, filename, category, or standard number..."
            />
          </div>
        </div>
      </div>

      {/* ─── Quick Stats & Actions Header Bar ────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
            <div className="p-2 sm:p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wide block">
                Total Documents
              </span>
              <span className="text-lg sm:text-xl font-black text-slate-900 mt-0.5 block">
                {totalCount}
              </span>
            </div>

            <div className="p-2 sm:p-3 bg-emerald-50/70 rounded-2xl border border-emerald-100">
              <span className="text-[10.5px] font-bold text-emerald-800 uppercase tracking-wide block flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Processed
              </span>
              <span className="text-lg sm:text-xl font-black text-emerald-700 mt-0.5 block">
                {counts.processed}
              </span>
            </div>

            <div className="p-2 sm:p-3 bg-amber-50/70 rounded-2xl border border-amber-100">
              <span className="text-[10.5px] font-bold text-amber-800 uppercase tracking-wide block flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-600" /> Pending
              </span>
              <span className="text-lg sm:text-xl font-black text-amber-700 mt-0.5 block">
                {counts.pending}
              </span>
            </div>

            <div className="p-2 sm:p-3 bg-rose-50/70 rounded-2xl border border-rose-100">
              <span className="text-[10.5px] font-bold text-rose-800 uppercase tracking-wide block flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-rose-600" /> Failed
              </span>
              <span className="text-lg sm:text-xl font-black text-rose-700 mt-0.5 block">
                {counts.failed}
              </span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <Link
              to="/documents/upload"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-sm hover:shadow transition"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Document</span>
            </Link>

            <div className="flex items-center border border-slate-200 rounded-xl p-1 bg-slate-50">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition ${
                  viewMode === 'grid' ? 'bg-white shadow-xs text-blue-600' : 'text-slate-400 hover:text-slate-600'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition ${
                  viewMode === 'table' ? 'bg-white shadow-xs text-blue-600' : 'text-slate-400 hover:text-slate-600'
                }`}
                title="Table View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Main Content ─────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
        {/* Filters */}
        <DocumentFilters
          categories={categories}
          selectedCategory={categoryParam}
          selectedStatus={statusParam}
          selectedSort={sortParam}
          onCategoryChange={handleCategoryChange}
          onStatusChange={handleStatusChange}
          onSortChange={handleSortChange}
          onReset={handleResetFilters}
        />

        {/* Active Filter Bar */}
        {(searchParam || categoryParam !== 'All' || statusParam !== 'All') && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-blue-50/80 border border-blue-200/80 rounded-2xl text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-blue-900">Active Filters:</span>
              {searchParam && (
                <span className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-800 font-semibold text-[11px]">
                  Search: &ldquo;{searchParam}&rdquo;
                </span>
              )}
              {categoryParam !== 'All' && (
                <span className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-800 font-semibold text-[11px]">
                  Category: {categoryParam}
                </span>
              )}
              {statusParam !== 'All' && (
                <span className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-800 font-semibold text-[11px]">
                  Status: {statusParam}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear All</span>
            </button>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2.5 text-xs text-rose-800 font-semibold">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-60 bg-slate-100 rounded-2xl animate-pulse border border-slate-200"
              />
            ))}
          </div>
        ) : documents.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center max-w-lg mx-auto space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <FileText className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No Documents Found</h3>
            <p className="text-xs text-slate-500">
              No matching PDF documents were found for this query or category filter.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-200 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
              <Link
                to="/documents/upload"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Upload Document</span>
              </Link>
            </div>
          </div>
        ) : (
          /* Document Listing: Grid vs Table */
          <div className="space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Showing <strong className="text-slate-800">{documents.length}</strong> of{' '}
                <strong className="text-slate-800">{totalCount}</strong> documents
              </span>
              <span>
                Page <strong className="text-slate-800">{pageParam}</strong> of{' '}
                <strong className="text-slate-800">{totalPages}</strong>
              </span>
            </div>

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {documents.map((doc) => (
                  <DocumentCard
                    key={doc.id}
                    document={doc}
                    onDownload={handleDownload}
                  />
                ))}
              </div>
            ) : (
              <DocumentTable
                documents={documents}
                onDownload={handleDownload}
              />
            )}

            {/* Pagination */}
            <ServicesPagination
              currentPage={pageParam}
              totalPages={totalPages}
              totalCount={totalCount}
              pageSize={12}
              onPageChange={(p) => {
                updateUrlParams({ page: String(p) })
                window.scrollTo({ top: 350, behavior: 'smooth' })
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
