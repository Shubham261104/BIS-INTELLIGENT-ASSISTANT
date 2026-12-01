import React, { useState, useEffect } from 'react'
import { ShieldCheck, AlertTriangle, XCircle, CheckCircle2, Loader2, RefreshCw, Eye } from 'lucide-react'
import assistantService from '../../services/assistantService'

const STATUS_CONFIG = {
  pass: { icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', label: 'Pass' },
  flagged: { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', label: 'Flagged' },
  no_context: { icon: AlertTriangle, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', label: 'No Context' },
  failed: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', label: 'Failed' },
}

function StatBox({ label, value, sub, color = 'text-slate-800' }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-xs text-slate-500 mt-0.5 font-medium">{label}</div>
      {sub && <div className="text-[11px] text-slate-400 mt-0.5">{sub}</div>}
    </div>
  )
}

export function AIQualityMonitor() {
  const [quality, setQuality] = useState(null)
  const [flagged, setFlagged] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingFlagged, setLoadingFlagged] = useState(false)
  const [error, setError] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [showFlagged, setShowFlagged] = useState(false)

  useEffect(() => {
    loadQuality()
  }, [])

  const loadQuality = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await assistantService.getQualityMonitoring()
      if (res.success) setQuality(res)
    } catch (err) {
      setError('Failed to load quality monitoring data.')
    } finally {
      setLoading(false)
    }
  }

  const loadFlagged = async (filter = '') => {
    setLoadingFlagged(true)
    try {
      const res = await assistantService.getFlaggedResponses(filter)
      if (res.success) setFlagged(res.records || [])
    } catch {
      setFlagged([])
    } finally {
      setLoadingFlagged(false)
    }
  }

  const handleShowFlagged = () => {
    setShowFlagged(true)
    loadFlagged(statusFilter)
  }

  const handleFilterChange = (f) => {
    setStatusFilter(f)
    if (showFlagged) loadFlagged(f)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 flex items-center gap-2">
        <XCircle className="w-4 h-4" />
        {error}
      </div>
    )
  }

  const s = quality?.summary || {}

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-blue-600" />
          <div>
            <h3 className="font-bold text-slate-800">AI Response Quality Monitor</h3>
            <p className="text-xs text-slate-500">Rule-based checks • {quality?.newly_evaluated || 0} newly evaluated</p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadQuality}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-50 text-blue-700 rounded-xl border border-blue-200 hover:bg-blue-100 transition font-medium"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatBox label="Total AI Responses" value={s.total_responses || 0} />
        <StatBox label="Evaluated" value={s.total_evaluated || 0} />
        <StatBox label="Passed" value={s.passed || 0} color="text-green-600" />
        <StatBox label="Flagged" value={(s.flagged || 0) + (s.no_context || 0) + (s.failed || 0)} color="text-amber-600" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatBox label="Valid Citations" value={s.with_valid_citations || 0} color="text-blue-600" />
        <StatBox label="No Citations" value={s.without_citations || 0} color="text-amber-600" />
        <StatBox label="Avg Latency" value={`${s.average_latency_ms || 0}ms`} />
        <StatBox
          label="Negative Feedback"
          value={`${s.negative_feedback_pct || 0}%`}
          sub={`${s.feedback?.dislikes || 0} dislikes / ${(s.feedback?.likes || 0) + (s.feedback?.dislikes || 0)} total`}
          color={s.negative_feedback_pct > 20 ? 'text-red-600' : 'text-green-600'}
        />
      </div>

      {/* Quality Breakdown Bar */}
      {s.total_evaluated > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Quality Breakdown</h4>
          <div className="flex h-4 rounded-full overflow-hidden gap-0.5">
            {s.passed > 0 && (
              <div
                className="bg-green-500 h-full"
                style={{ width: `${(s.passed / s.total_evaluated) * 100}%` }}
                title={`Pass: ${s.passed}`}
              />
            )}
            {s.flagged > 0 && (
              <div
                className="bg-amber-400 h-full"
                style={{ width: `${(s.flagged / s.total_evaluated) * 100}%` }}
                title={`Flagged: ${s.flagged}`}
              />
            )}
            {s.no_context > 0 && (
              <div
                className="bg-blue-400 h-full"
                style={{ width: `${(s.no_context / s.total_evaluated) * 100}%` }}
                title={`No Context: ${s.no_context}`}
              />
            )}
            {s.failed > 0 && (
              <div
                className="bg-red-500 h-full"
                style={{ width: `${(s.failed / s.total_evaluated) * 100}%` }}
                title={`Failed: ${s.failed}`}
              />
            )}
          </div>
          <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-600">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" />Pass ({s.passed})</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />Flagged ({s.flagged})</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-400 inline-block" />No Context ({s.no_context})</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />Failed ({s.failed})</span>
          </div>
        </div>
      )}

      {/* Top Topics */}
      {quality?.top_topics && quality.top_topics.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Frequently Searched Topics</h4>
          <div className="flex flex-wrap gap-2">
            {quality.top_topics.map((t) => (
              <span key={t.topic} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium border border-blue-200">
                {t.topic}
                <span className="text-blue-400">×{t.count}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Flagged Responses Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Responses Requiring Review
          </h4>
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => handleFilterChange(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-2 py-1 text-slate-600 focus:outline-none"
            >
              <option value="">All Issues</option>
              <option value="flagged">Flagged</option>
              <option value="no_context">No Context</option>
              <option value="failed">Failed</option>
            </select>
            <button
              type="button"
              onClick={handleShowFlagged}
              className="flex items-center gap-1 text-xs text-blue-700 font-semibold px-3 py-1 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition"
            >
              <Eye className="w-3.5 h-3.5" />
              {showFlagged ? 'Refresh' : 'Load'}
            </button>
          </div>
        </div>

        {loadingFlagged ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          </div>
        ) : showFlagged ? (
          flagged.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">No flagged responses found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500">
                    <th className="text-left pb-2 font-semibold">Status</th>
                    <th className="text-left pb-2 font-semibold">Response Snippet</th>
                    <th className="text-left pb-2 font-semibold">Issue</th>
                    <th className="text-left pb-2 font-semibold">Sources</th>
                    <th className="text-left pb-2 font-semibold">Latency</th>
                    <th className="text-left pb-2 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {flagged.map((rec) => {
                    const cfg = STATUS_CONFIG[rec.quality_status] || STATUS_CONFIG.flagged
                    const Icon = cfg.icon
                    return (
                      <tr key={rec.id} className="border-b border-slate-50 hover:bg-slate-50">
                        <td className="py-2 pr-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.bg} ${cfg.color} border ${cfg.border}`}>
                            <Icon className="w-3 h-3" />
                            {cfg.label}
                          </span>
                        </td>
                        <td className="py-2 pr-3 max-w-[200px]">
                          <p className="truncate text-slate-600">{rec.message_content || '—'}</p>
                        </td>
                        <td className="py-2 pr-3 max-w-[200px]">
                          <p className="text-amber-700 truncate">{rec.flag_reason || '—'}</p>
                        </td>
                        <td className="py-2 pr-3">
                          <span className={`font-semibold ${rec.has_sources ? 'text-green-600' : 'text-red-500'}`}>
                            {rec.source_count} {rec.has_sources ? '✓' : '✗'}
                          </span>
                        </td>
                        <td className="py-2 pr-3 text-slate-500">{rec.latency_ms}ms</td>
                        <td className="py-2 text-slate-400">
                          {new Date(rec.evaluated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <p className="text-xs text-slate-400 text-center py-6">
            Click "Load" to view flagged AI responses requiring attention.
          </p>
        )}
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-slate-400 italic text-center">
        ℹ️ Quality checks are rule-based (citation presence, page validity, response status).
        They do not assess semantic correctness of AI answers.
      </p>
    </div>
  )
}

export default AIQualityMonitor
