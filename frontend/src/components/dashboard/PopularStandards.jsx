import React from 'react'
import { Star, ArrowRight } from 'lucide-react'

export default function PopularStandards({ standards = [], onViewAll, onSelectStandard }) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-xs">
            <Star className="w-3.5 h-3.5 fill-current" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900 tracking-tight">
            Popular Standards
          </h3>
        </div>

        <button
          onClick={onViewAll}
          className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {standards.slice(0, 2).map((item) => (
          <div
            key={item.id}
            className="p-4 rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between bg-slate-50/40 hover:bg-white"
          >
            <div className="flex items-start gap-3">
              {/* Blue IS Badge */}
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center flex-shrink-0 shadow-sm">
                IS
              </div>
              <div className="min-w-0 flex-1">
                <span className="font-mono text-xs font-black text-slate-900 block leading-tight">
                  {item.code}
                </span>
                <p className="text-xs text-slate-600 font-medium line-clamp-1 mt-0.5 leading-snug">
                  {item.title}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end">
              <button
                type="button"
                onClick={() => onSelectStandard && onSelectStandard(item)}
                className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition"
              >
                <span>View Details</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
