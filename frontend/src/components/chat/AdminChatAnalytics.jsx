import React, { useState, useEffect } from 'react'
import chatService from '../../services/chatService'
import {
  MessageSquare,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  Clock,
  AlertTriangle,
  Globe,
  RefreshCw,
  CheckCircle2,
  Users,
} from 'lucide-react'

export default function AdminChatAnalytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await chatService.getChatAnalytics()
      if (res.success && res.analytics) {
        setData(res.analytics)
      } else {
        setError('Failed to fetch analytics.')
      }
    } catch (err) {
      console.error('Analytics error:', err)
      setError(err.response?.data?.message || 'Could not load chat analytics.')
    } finally {
      setLoading(false)
    }
  }

  const analytics = data || {}

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#012557] via-[#023E8A] to-[#0077B6] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-400/20 text-blue-200 text-xs font-bold border border-blue-400/30 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Reasoning &amp; Chatbot Governance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Chatbot Intelligence Analytics
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl">
            Real-time telemetry on RAG retrieval accuracy, user inquiry satisfaction, latency, and language usage across India.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAnalytics}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition border border-white/20 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* 6 Core Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {[
          {
            label: 'Total Conversations',
            val: analytics.total_conversations ?? 0,
            sub: 'active sessions',
            icon: MessageSquare,
            color: 'text-blue-600 bg-blue-50',
          },
          {
            label: 'User Inquiries',
            val: analytics.total_questions ?? 0,
            sub: 'questions posed',
            icon: Users,
            color: 'text-indigo-600 bg-indigo-50',
          },
          {
            label: 'AI Responses',
            val: analytics.total_responses ?? 0,
            sub: 'context-grounded',
            icon: Sparkles,
            color: 'text-sky-600 bg-sky-50',
          },
          {
            label: 'Average Latency',
            val: `${analytics.average_latency_ms ?? 0} ms`,
            sub: 'RAG + Gemini',
            icon: Clock,
            color: 'text-purple-600 bg-purple-50',
          },
          {
            label: 'User Satisfaction',
            val: `${analytics.feedback?.satisfaction_rate ?? 100}%`,
            sub: `${analytics.feedback?.likes ?? 0} 👍 • ${analytics.feedback?.dislikes ?? 0} 👎`,
            icon: CheckCircle2,
            color: 'text-emerald-600 bg-emerald-50',
          },
          {
            label: 'Unanswered / Fallback',
            val: analytics.unanswered_questions ?? 0,
            sub: 'insufficient docs',
            icon: AlertTriangle,
            color: 'text-amber-600 bg-amber-50',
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

      {/* Language Breakdown & Feedback Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Language Usage */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-600" />
            <h3 className="font-extrabold text-base text-slate-900">
              Language Distribution
            </h3>
          </div>

          <div className="space-y-3 pt-2 text-xs">
            <div>
              <div className="flex justify-between font-bold text-slate-700 mb-1">
                <span>English (Indian Standards Primary)</span>
                <span className="text-blue-600">{analytics.languages?.english ?? 0}</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{
                    width: `${
                      (analytics.languages?.english || 0) + (analytics.languages?.hindi || 0) > 0
                        ? ((analytics.languages?.english || 0) /
                            ((analytics.languages?.english || 0) + (analytics.languages?.hindi || 0))) *
                          100
                        : 80
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-bold text-slate-700 mb-1">
                <span>हिंदी (Hindi &amp; Hinglish Inquiries)</span>
                <span className="text-emerald-600">{analytics.languages?.hindi ?? 0}</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{
                    width: `${
                      (analytics.languages?.english || 0) + (analytics.languages?.hindi || 0) > 0
                        ? ((analytics.languages?.hindi || 0) /
                            ((analytics.languages?.english || 0) + (analytics.languages?.hindi || 0))) *
                          100
                        : 20
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* User Quality Feedback */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-base text-slate-900">
              User Satisfaction &amp; Feedback
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-bold">
                <ThumbsUp className="w-4 h-4" />
                <span>Helpful Ratings</span>
              </div>
              <div className="text-2xl font-black text-emerald-900">
                {analytics.feedback?.likes ?? 0}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-100 space-y-1">
              <div className="flex items-center gap-1.5 text-rose-700 text-xs font-bold">
                <ThumbsDown className="w-4 h-4" />
                <span>Negative Ratings</span>
              </div>
              <div className="text-2xl font-black text-rose-900">
                {analytics.feedback?.dislikes ?? 0}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
