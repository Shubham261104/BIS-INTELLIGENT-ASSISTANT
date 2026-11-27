import React from 'react'
import { X, FileText, CheckCircle2, Shield, Calendar, Sparkles } from 'lucide-react'

export function StandardDetailModal({ isOpen, onClose, standard, onAskAI }) {
  if (!isOpen || !standard) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 text-white flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center font-extrabold text-base tracking-wider">
              IS
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-extrabold tracking-tight text-white">
                  {standard.code}
                </h3>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/20 text-white border border-white/30">
                  {standard.status}
                </span>
              </div>
              <p className="text-xs text-blue-100 font-medium mt-0.5">
                {standard.category} • Published Year: {standard.year || 'Current'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition focus:outline-none"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 overflow-y-auto">
          <div>
            <h4 className="text-base font-bold text-slate-900 leading-snug">
              {standard.title}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed mt-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              {standard.description}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-2xl">
              <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">
                Applicability
              </span>
              <span className="text-xs font-semibold text-slate-800">
                {standard.status === 'Mandatory' ? 'Mandatory under QCO' : 'Voluntary Adoption'}
              </span>
            </div>

            <div className="p-3 bg-emerald-50/60 border border-emerald-100 rounded-2xl">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
                Standardisation Body
              </span>
              <span className="text-xs font-semibold text-slate-800">
                BIS Division Council
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Public Inquiries
              </span>
              <span className="text-xs font-semibold text-slate-800">
                {standard.view_count || 120}+ Views
              </span>
            </div>
          </div>

          <div className="p-4 bg-sky-50 border border-sky-100 rounded-2xl flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-sky-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-slate-700 leading-relaxed">
              <strong>Quality & Safety Guarantee:</strong> Products certified under this standard are verified through regular factory audits and surveillance laboratory tests.
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
          >
            Close
          </button>
          <button
            onClick={() => {
              onClose()
              if (onAskAI) onAskAI(standard.code)
            }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Query AI Assistant Regarding This Standard</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export function ModulePreviewModal({ isOpen, onClose, moduleName, badge = 'Step 4' }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden text-center p-6 sm:p-8">
        <div className="w-16 h-16 rounded-3xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto mb-4 text-2xl shadow-sm">
          🤖
        </div>
        <div className="inline-block text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200 mb-2">
          {badge} Roadmap Module
        </div>
        <h3 className="text-lg font-extrabold text-slate-900 mb-2">
          {moduleName}
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed mb-6">
          This capability is scheduled for <strong>{badge}</strong> of the BIS Intelligent Assistant roadmap. The Step 3 interactive dashboard framework is active.
        </p>
        <button
          onClick={onClose}
          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
        >
          Understood, Continue to Dashboard
        </button>
      </div>
    </div>
  )
}
