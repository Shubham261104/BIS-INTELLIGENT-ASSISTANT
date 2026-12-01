import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Sparkles, ArrowLeft, ChevronRight, Star, Package, AlertCircle, Loader2, RefreshCw
} from 'lucide-react'
import assistantService from '../services/assistantService'

const INDUSTRY_ICONS = {
  electronics: '⚡',
  food: '🌾',
  construction: '🏗️',
  textiles: '🧵',
  chemicals: '⚗️',
  manufacturing: '🏭',
  consumer: '🛒',
  jewellery: '💍',
  automotive: '🚗',
  other: '🏢',
}

export default function RecommendationsPage() {
  const [preference, setPreference] = useState(null)
  const [industryChoices, setIndustryChoices] = useState([])
  const [recommendations, setRecommendations] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingRec, setLoadingRec] = useState(false)
  const [savingPref, setSavingPref] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadPreference()
  }, [])

  const loadPreference = async () => {
    setLoading(true)
    try {
      const res = await assistantService.getPreference()
      if (res.success) {
        setPreference(res.preference)
        setIndustryChoices(res.industry_choices || [])
        if (res.preference) {
          loadRecommendations(res.preference.industry)
        }
      }
    } catch {
      setError('Failed to load preferences.')
    } finally {
      setLoading(false)
    }
  }

  const loadRecommendations = async (industry) => {
    setLoadingRec(true)
    setError(null)
    try {
      const res = await assistantService.getRecommendations(industry)
      if (res.success) setRecommendations(res)
    } catch {
      setError('Failed to load recommendations.')
    } finally {
      setLoadingRec(false)
    }
  }

  const handleSelectIndustry = async (industry) => {
    setSavingPref(true)
    try {
      const res = await assistantService.savePreference(industry)
      if (res.success) {
        setPreference(res.preference)
        await loadRecommendations(industry)
      }
    } catch {
      setError('Failed to save preference.')
    } finally {
      setSavingPref(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EEF4FF] to-[#F5F8FF] font-sans">
      {/* Header */}
      <div className="bg-[#022A68] text-white px-6 py-4 flex items-center gap-4 shadow-lg">
        <Link to="/chat" className="flex items-center gap-1.5 text-blue-200 hover:text-white transition text-sm font-medium">
          <ArrowLeft className="w-4 h-4" />Back to Chat
        </Link>
        <div className="flex items-center gap-2 ml-2">
          <Sparkles className="w-5 h-5 text-blue-300" />
          <h1 className="text-lg font-bold">Personalized BIS Recommendations</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">

        {/* Industry Selector */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-800 mb-1 flex items-center gap-2">
            <Star className="w-5 h-5 text-blue-500" />
            Select Your Industry or Interest
          </h2>
          <p className="text-sm text-slate-500 mb-4">
            We'll show you relevant BIS standards and services based on your selection.
          </p>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {industryChoices.map((choice) => (
                <button
                  key={choice.value}
                  type="button"
                  onClick={() => handleSelectIndustry(choice.value)}
                  disabled={savingPref}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-medium transition text-center ${
                    preference?.industry === choice.value
                      ? 'bg-[#0B57D0] text-white border-[#0B57D0] shadow-md'
                      : 'bg-white hover:bg-blue-50 text-slate-700 border-slate-200'
                  } ${savingPref ? 'opacity-60 cursor-wait' : 'cursor-pointer'}`}
                >
                  <span className="text-xl">{INDUSTRY_ICONS[choice.value] || '🏢'}</span>
                  <span className="leading-tight">{choice.label}</span>
                </button>
              ))}
            </div>
          )}

          {preference && (
            <p className="mt-3 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-1.5 inline-flex items-center gap-1.5">
              ✓ Preference saved: <strong>{preference.industry_display}</strong>
            </p>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
          </div>
        )}

        {/* Recommendations */}
        {loadingRec && (
          <div className="text-center py-10">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
            <p className="text-slate-500 text-sm">Loading recommendations...</p>
          </div>
        )}

        {recommendations && !loadingRec && (
          <>
            {!recommendations.has_data && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{recommendations.message}</span>
              </div>
            )}

            {/* Standards */}
            {recommendations.standards && recommendations.standards.length > 0 && (
              <div>
                <h3 className="text-base font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <Package className="w-5 h-5 text-blue-500" />
                  Relevant Indian Standards
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {recommendations.standards.map((std) => (
                    <div key={std.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 hover:shadow-md transition">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                          {std.is_number}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          std.status === 'active' ? 'bg-green-50 text-green-700' : 'bg-slate-50 text-slate-500'
                        }`}>
                          {std.status}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-800 mb-1">{std.title}</h4>
                      {std.description && (
                        <p className="text-xs text-slate-500 mb-2 line-clamp-2">{std.description}</p>
                      )}
                      <p className="text-xs text-blue-600 italic mb-3">{std.why}</p>
                      <Link
                        to={`/standards/${std.id}`}
                        className="inline-flex items-center gap-1 text-xs text-[#0B57D0] font-semibold hover:underline"
                      >
                        View Standard <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Services */}
            {recommendations.services && recommendations.services.length > 0 && (
              <div>
                <h3 className="text-base font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-500" />
                  Related BIS Services
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {recommendations.services.map((svc) => (
                    <div key={svc.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 hover:shadow-md transition">
                      <span className="text-xs text-slate-500 uppercase tracking-wide font-semibold">{svc.category}</span>
                      <h4 className="text-sm font-semibold text-slate-800 mt-1 mb-1">{svc.name}</h4>
                      {svc.description && (
                        <p className="text-xs text-slate-500 mb-2 line-clamp-2">{svc.description}</p>
                      )}
                      <p className="text-xs text-blue-600 italic mb-3">{svc.why}</p>
                      <Link
                        to={`/services/${svc.id}`}
                        className="inline-flex items-center gap-1 text-xs text-[#0B57D0] font-semibold hover:underline"
                      >
                        View Service <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {!preference && !loading && (
          <div className="text-center py-12 space-y-3">
            <div className="text-5xl">🎯</div>
            <h3 className="text-lg font-bold text-slate-700">Select your industry above</h3>
            <p className="text-slate-400 text-sm max-w-sm mx-auto">
              We'll show you BIS standards and services most relevant to your field.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
