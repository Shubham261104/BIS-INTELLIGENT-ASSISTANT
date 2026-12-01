import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { bisServicesService } from '../services/bisServicesService'
import RelatedServices from '../components/services/RelatedServices'
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Bot,
  Clock,
  Banknote,
  FileText,
  ListOrdered,
  AlertTriangle,
  ChevronDown,
  Building2,
  Eye,
  HelpCircle,
  Award,
  Gem,
  Cpu,
  Layers,
  FlaskConical,
  Users,
  Lock,
  KeyRound,
  LogIn,
  UserPlus,
  ShieldAlert,
} from 'lucide-react'

const ICON_MAP = {
  Award,
  Gem,
  Cpu,
  Layers,
  FlaskConical,
  Users,
  ShieldCheck,
}

export default function ServiceDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated } = useAuth()

  const [service, setService] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [openFaqIndex, setOpenFaqIndex] = useState(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    fetchServiceDetail()
  }, [id])

  const fetchServiceDetail = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await bisServicesService.getServiceDetail(id)
      setService(data)
      setRelated(data.related_services || [])
    } catch (err) {
      console.error('Failed to load service detail:', err)
      setError(
        err.response?.data?.detail ||
          'BIS Service details temporarily unavailable or record does not exist.'
      )
    } finally {
      setLoading(false)
    }
  }

  const toggleFaq = (idx) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto animate-pulse">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold text-slate-500">Loading statutory service details...</p>
        </div>
      </div>
    )
  }

  if (error || !service) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-base font-extrabold text-slate-800">Service Not Found</h2>
          <p className="text-xs text-slate-500">{error || 'This service record could not be found.'}</p>
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to BIS Services</span>
          </button>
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
              to="/services"
              className="inline-flex items-center gap-1.5 font-bold text-slate-500 hover:text-blue-600 transition group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              <span>Back to All BIS Services</span>
            </Link>

            <span className="text-[11px] font-extrabold text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200">
              Category: {service.category}
            </span>
          </div>

          {/* Screen-Fit Unique First Login To Access Card */}
          <div className="relative overflow-hidden rounded-3xl border-2 border-blue-200/90 bg-gradient-to-br from-[#06112C] via-[#0D1F4D] to-[#012557] text-white p-6 sm:p-7 shadow-2xl">
            {/* Ambient Lighting Orbs */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-60 h-60 bg-blue-500/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-60 h-60 bg-indigo-500/25 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none" />

            <div className="relative z-10 text-center space-y-3.5">
              {/* Service Identification Bar */}
              <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md">
                <span className="px-2 py-0.5 rounded-lg bg-blue-600 text-white font-black text-xs shadow-xs">
                  {service.target_audience}
                </span>
                <span className="text-xs font-bold text-white max-w-[240px] sm:max-w-md truncate">
                  {service.name}
                </span>
                <span className="text-[10px] font-bold text-sky-200 bg-sky-950/60 px-2 py-0.5 rounded-full border border-sky-400/30">
                  {service.category}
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
                  Complete application process, eligibility criteria, document checklists &amp; guidelines for{' '}
                  <span className="text-white underline decoration-sky-400 font-extrabold">
                    {service.name}
                  </span>{' '}
                  require user sign-in.
                </p>

                <p className="text-[11px] text-slate-300/80 max-w-md mx-auto leading-relaxed">
                  बीआईएस सेवा के आवेदन प्रक्रिया, आवश्यक दस्तावेज़ और दिशा-निर्देश देखने के लिए कृपया पहले लॉगिन करें।
                </p>
              </div>

              {/* 4 Feature Badges (Compact) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-left max-w-xl mx-auto">
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2">
                  <ListOrdered className="w-3.5 h-3.5 text-sky-300 flex-shrink-0" />
                  <span className="text-[10.5px] font-bold text-white truncate">Application Steps</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0" />
                  <span className="text-[10.5px] font-bold text-white truncate">Document Checklist</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2">
                  <Banknote className="w-3.5 h-3.5 text-purple-300 flex-shrink-0" />
                  <span className="text-[10.5px] font-bold text-white truncate">Fee & Timelines</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
                  <span className="text-[10.5px] font-bold text-white truncate">Official Portal Link</span>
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
                  to="/services"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-slate-300 hover:text-white font-semibold text-xs hover:bg-white/5 transition"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Back to Services</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const IconComponent = ICON_MAP[service.icon] || ShieldCheck

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      {/* Top Breadcrumb & Navigation */}
      <div className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-blue-600 transition group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Services</span>
          </Link>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="hidden sm:inline font-semibold text-slate-700 truncate max-w-xs">
              {service.name}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3 h-3" />
              <span>Verified BIS Service</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        {/* Header Hero Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 font-extrabold text-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                  <span>{service.category}</span>
                </span>

                <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
                  Audience: {service.target_audience}
                </span>

                {service.view_count !== undefined && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 pl-1">
                    <Eye className="w-3 h-3" />
                    <span>{service.view_count} views</span>
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                {service.name}
              </h1>

              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                {service.short_description}
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 flex-shrink-0 min-w-[200px]">
              {service.official_source_url && (
                <a
                  href={service.official_source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm hover:shadow transition"
                >
                  <span>Visit Official BIS Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
              >
                <Bot className="w-4 h-4 text-blue-600" />
                <span>Ask AI About This Service</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 2-Column Detail Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column (2 Cols): Comprehensive Information */}
          <div className="lg:col-span-2 space-y-8">
            {/* Detailed Description */}
            {service.detailed_description && (
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-3">
                <h3 className="font-extrabold text-slate-900 text-base">Overview & Scheme Framework</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {service.detailed_description}
                </p>
              </div>
            )}

            {/* Purpose & Objectives */}
            {service.purpose && (
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-3">
                <h3 className="font-extrabold text-slate-900 text-base">Purpose of the Service</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {service.purpose}
                </p>
              </div>
            )}

            {/* Eligibility Criteria */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-3">
              <h3 className="font-extrabold text-slate-900 text-base">Eligibility Criteria</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {service.eligibility_criteria || 'Information not available from official sources.'}
              </p>
            </div>

            {/* Step-by-Step Application Process */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-slate-900">
                <ListOrdered className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-base">Step-by-Step Application Process</h3>
              </div>

              {Array.isArray(service.application_process) &&
              service.application_process.length > 0 ? (
                <div className="space-y-3">
                  {service.application_process.map((step, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100"
                    >
                      <div className="w-7 h-7 rounded-xl bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
                        {idx + 1}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">Information not available.</p>
              )}
            </div>

            {/* Mandatory Required Documents */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-slate-900">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-base">Required Documents Checklist</h3>
              </div>

              {Array.isArray(service.required_documents) &&
              service.required_documents.length > 0 ? (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {service.required_documents.map((doc, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50/70 border border-slate-200/80 text-xs text-slate-700 font-medium"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500 italic">Information not available.</p>
              )}
            </div>

            {/* Frequently Asked Questions */}
            {Array.isArray(service.faqs) && service.faqs.length > 0 && (
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-slate-900">
                  <HelpCircle className="w-5 h-5 text-blue-600" />
                  <h3 className="font-extrabold text-base">Frequently Asked Questions</h3>
                </div>

                <div className="space-y-3">
                  {service.faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="border border-slate-200 rounded-2xl overflow-hidden transition"
                    >
                      <button
                        type="button"
                        onClick={() => toggleFaq(idx)}
                        className="w-full text-left p-4 bg-slate-50/70 hover:bg-slate-100/70 flex items-center justify-between gap-3 font-bold text-xs sm:text-sm text-slate-800 transition cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform ${
                            openFaqIndex === idx ? 'rotate-180 text-blue-600' : ''
                          }`}
                        />
                      </button>
                      {openFaqIndex === idx && (
                        <div className="p-4 bg-white text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column (1 Col): Key Info & Guidelines */}
          <div className="space-y-6">
            {/* Quick Metadata Card */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
              <h4 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
                Service Parameters
              </h4>

              <div className="space-y-3.5 text-xs">
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-700 block">Processing Timeline</span>
                    <span className="text-slate-500">
                      {service.processing_time || 'Information not available'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Banknote className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-700 block">Statutory Fees</span>
                    <span className="text-slate-500">
                      {service.fee_information || 'Information not available'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-700 block">Primary Audience</span>
                    <span className="text-slate-500">{service.target_audience}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Important Guidelines & Compliance */}
            {service.important_guidelines && (
              <div className="bg-amber-50/70 border border-amber-200/90 rounded-3xl p-6 shadow-xs space-y-2.5">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wide">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Important Compliance Guidelines</span>
                </div>
                <p className="text-xs text-amber-900/90 leading-relaxed">
                  {service.important_guidelines}
                </p>
              </div>
            )}

            {/* Official Source Disclaimer */}
            <div className="bg-blue-50/60 border border-blue-200/70 rounded-3xl p-6 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-blue-900 font-bold text-xs uppercase tracking-wide">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>Statutory Source Notice</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                All statutory data displayed is verified from the Bureau of Indian Standards (BIS)
                official publications under the BIS Act, 2016 and Conformity Assessment Regulations.
              </p>
              {service.official_source_url && (
                <a
                  href={service.official_source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-900 underline"
                >
                  <span>Verify on Manakonline</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Related Services Section */}
        {related.length > 0 && <RelatedServices services={related} />}
      </div>
    </div>
  )
}
