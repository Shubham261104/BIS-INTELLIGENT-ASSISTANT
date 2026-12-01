import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import standardsService from '../services/standardsService'
import RelatedStandards from '../components/standards/RelatedStandards'
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  ShieldCheck,
  Tag,
  ExternalLink,
  Bot,
  Layers,
  FileCheck2,
  AlertTriangle,
  Building2,
  Sparkles,
  Lock,
  KeyRound,
  LogIn,
  UserPlus,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react'
import { BISLogoMark } from '../components/Icons'

export default function StandardDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, loading: authLoading } = useAuth()

  const [standard, setStandard] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    fetchStandard()
  }, [id])

  const fetchStandard = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await standardsService.getStandardDetail(id)
      setStandard(data)

      // Fetch related standards in same category
      try {
        const relData = await standardsService.getRelatedStandards(data.id)
        setRelated(relData.results || [])
      } catch (err) {
        console.warn('Could not load related standards:', err)
      }
    } catch (err) {
      console.error('Failed to load standard:', err)
      setError(
        err.response?.data?.detail ||
          err.message ||
          'Indian Standard not found or temporarily unavailable.'
      )
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'mandatory':
        return 'bg-rose-50 text-rose-700 border-rose-200'
      case 'voluntary':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'under revision':
        return 'bg-amber-50 text-amber-700 border-amber-200'
      default:
        return 'bg-blue-50 text-blue-700 border-blue-200'
    }
  }

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="h-6 w-32 bg-slate-200 rounded-lg" />
          <div className="h-48 bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="h-8 w-48 bg-slate-200 rounded-xl" />
            <div className="h-6 w-3/4 bg-slate-200 rounded-lg" />
            <div className="h-4 w-1/2 bg-slate-200 rounded-lg" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-40 bg-white rounded-2xl border border-slate-200" />
            <div className="h-40 bg-white rounded-2xl border border-slate-200" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !standard) {
    return (
      <div className="w-full min-h-screen bg-slate-50 py-16 px-4">
        <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Standard Not Found</h2>
          <p className="text-xs text-slate-500">{error || 'The requested Indian Standard could not be found.'}</p>
          <div className="pt-2">
            <Link
              to="/standards"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Standards</span>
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
          {/* Compact Top Navigation Breadcrumb */}
          <div className="flex items-center justify-between text-xs">
            <Link
              to="/standards"
              className="inline-flex items-center gap-1.5 font-bold text-slate-500 hover:text-blue-600 transition group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              <span>Back to All Standards</span>
            </Link>

            <span className="text-[11px] font-extrabold text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200">
              IS Code: {standard.is_number}
            </span>
          </div>

          {/* Screen-Fit Unique First Login To Access Card */}
          <div className="relative overflow-hidden rounded-3xl border-2 border-blue-200/90 bg-gradient-to-br from-[#06112C] via-[#0D1F4D] to-[#012557] text-white p-6 sm:p-7 shadow-2xl">
            {/* Ambient Lighting Orbs */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-60 h-60 bg-blue-500/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-60 h-60 bg-indigo-500/25 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none" />

            <div className="relative z-10 text-center space-y-3.5">
              {/* Standard Identification Bar */}
              <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md">
                <span className="px-2 py-0.5 rounded-lg bg-blue-600 text-white font-black text-xs shadow-xs">
                  {standard.is_number}
                </span>
                <span className="text-xs font-bold text-white max-w-[240px] sm:max-w-md truncate">
                  {standard.title}
                </span>
                <span className="text-[10px] font-bold text-sky-200 bg-sky-950/60 px-2 py-0.5 rounded-full border border-sky-400/30">
                  {standard.category}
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
                  Technical specifications, scope clauses &amp; committee data for{' '}
                  <span className="text-white underline decoration-sky-400 font-extrabold">
                    {standard.is_number}
                  </span>{' '}
                  require user sign-in.
                </p>

                <p className="text-[11px] text-slate-300/80 max-w-md mx-auto leading-relaxed">
                  भारतीय मानक के तकनीकी विनिर्देश और स्कोप देखने के लिए कृपया पहले लॉगिन करें।
                </p>
              </div>

              {/* 4 Feature Badges (Compact) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-left max-w-xl mx-auto">
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2">
                  <FileCheck2 className="w-3.5 h-3.5 text-sky-300 flex-shrink-0" />
                  <span className="text-[10.5px] font-bold text-white truncate">Scope Clauses</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0" />
                  <span className="text-[10.5px] font-bold text-white truncate">Committee Data</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2">
                  <Bot className="w-3.5 h-3.5 text-purple-300 flex-shrink-0" />
                  <span className="text-[10.5px] font-bold text-white truncate">AI Analysis</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
                  <span className="text-[10.5px] font-bold text-white truncate">BIS Portal Link</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                <Link
                  to="/login"
                  state={{ from: location }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-extrabold text-xs shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login to Access Details</span>
                </Link>

                <Link
                  to="/register"
                  state={{ from: location }}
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
                  <span>Back to Catalog</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen bg-slate-50 py-8 sm:py-12 animate-fade-in font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/standards"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-blue-600 transition group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to All Standards</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-400">IS Code:</span>
            <span className="text-xs font-black text-slate-800 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs">
              {standard.is_number}
            </span>
          </div>
        </div>

        {/* 1. Main Standard Hero Banner */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden p-6 sm:p-8 relative">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 relative z-10">
            <div className="space-y-4 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 text-white font-black text-sm tracking-tight shadow-sm">
                  <BISLogoMark className="w-4 h-4 flex-shrink-0" />
                  <span>{standard.is_number}</span>
                </div>

                <span
                  className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${getStatusBadge(
                    standard.status
                  )}`}
                >
                  {standard.status || 'Verified Standard'}
                </span>

                <span className="text-xs font-bold text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-slate-400" />
                  <span>{standard.category}</span>
                </span>
              </div>

              <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                {standard.title}
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {standard.description || 'Information not available'}
              </p>
            </div>

            {/* Quick Actions Panel */}
            <div className="flex flex-col gap-2.5 flex-shrink-0 w-full sm:w-auto">
              {isAuthenticated ? (
                <>
                  {standard.official_source_url && (
                    <a
                      href={standard.official_source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 transition cursor-pointer"
                    >
                      <span>Official BIS Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      navigate(`/standards?category=${encodeURIComponent(standard.category)}`)
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer border border-slate-200"
                  >
                    <Layers className="w-3.5 h-3.5 text-slate-500" />
                    <span>Explore Related Standards</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      alert(
                        `AI Assistant query for "${standard.is_number}": Step 5 (Gemini AI assistant) will analyze standard provisions.`
                      )
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-50 to-blue-50 border border-blue-200 hover:border-blue-300 text-blue-800 font-bold text-xs transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>Ask AI About This Standard</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  state={{ from: location }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs shadow-lg shadow-blue-600/25 transition cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-sky-200" />
                  <span>Login to Unlock</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* 2. Standard Technical Specifications & Scope Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Scope & Provisions */}
              <div className="lg:col-span-8 space-y-6">
                {/* Scope Card */}
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-3">
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <FileCheck2 className="w-5 h-5 text-blue-600" />
                    <span>Prescribed Scope &amp; Technical Requirements</span>
                  </h2>
                  <div className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    {standard.scope || 'Information not available'}
                  </div>
                </div>

                {/* Technical Committee Details */}
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-3">
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-blue-600" />
                    <span>Technical Sectional Committee</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-700 font-semibold bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    {standard.technical_committee || 'Information not available'}
                  </p>
                </div>
              </div>

              {/* Right Column: Metadata & Notice Card */}
              <div className="lg:col-span-4 space-y-6">
                {/* Specification Metadata Card */}
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100">
                    Standard Metadata
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500 font-medium">Original Publication:</span>
                      <span className="font-bold text-slate-800">
                        {standard.publication_year || 'Information not available'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500 font-medium">Latest Revision:</span>
                      <span className="font-bold text-slate-800">
                        {standard.revision_year || 'Information not available'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500 font-medium">Compliance Category:</span>
                      <span className="font-bold text-slate-800">{standard.status || 'Mandatory'}</span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500 font-medium">Platform Views:</span>
                      <span className="font-bold text-blue-600">{standard.view_count || 1} views</span>
                    </div>
                  </div>
                </div>

                {/* Document Availability Notice */}
                <div className="bg-gradient-to-br from-amber-50/70 to-orange-50/50 rounded-3xl border border-amber-200/80 p-5 space-y-2">
                  <div className="flex items-center gap-2 text-amber-800 font-bold text-xs">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    <span>Official Document Availability</span>
                  </div>
                  <p className="text-[11px] text-amber-900/80 leading-relaxed">
                    Full-text authorized copies of Indian Standards are published under copyright by the
                    Bureau of Indian Standards. Verified standard copies can be obtained directly from the
                    official BIS Sales Portal or authorized regional sales branches.
                  </p>
                </div>
              </div>
            </div>

            {/* 3. Related Standards in Same Category */}
            <div className="pt-4">
              <RelatedStandards standards={related} categoryName={standard.category} />
            </div>
      </div>
    </div>
  )
}
