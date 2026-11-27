import React from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Calendar, ArrowRight, ShieldCheck, Tag } from 'lucide-react'

export default function StandardCard({ standard }) {
  if (!standard) return null

  // Status badge styling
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

  // Category accent colors
  const getCategoryBadge = (category) => {
    return 'bg-slate-100 text-slate-700 border-slate-200'
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.03)] hover:shadow-lg hover:border-blue-300 transition-all duration-200 flex flex-col justify-between p-5 group">
      <div>
        {/* Top Header: IS Code & Status */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200 text-blue-900 font-extrabold text-xs tracking-tight shadow-xs">
            <BookOpen className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
            <span>{standard.is_number}</span>
          </div>

          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getStatusBadge(
              standard.status
            )}`}
          >
            {standard.status || 'Verified'}
          </span>
        </div>

        {/* Standard Title */}
        <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
          {standard.title}
        </h3>

        {/* Short Description */}
        <p className="mt-2 text-xs text-slate-500 leading-relaxed line-clamp-3">
          {standard.description || 'Official Bureau of Indian Standards specification.'}
        </p>
      </div>

      {/* Card Footer: Metadata & Action */}
      <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-3">
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1 max-w-[170px] truncate" title={standard.category}>
            <Tag className="w-3 h-3 text-slate-400 flex-shrink-0" />
            <span className="font-semibold text-slate-600 truncate">{standard.category}</span>
          </span>

          {standard.publication_year && (
            <span className="inline-flex items-center gap-1 text-slate-500 flex-shrink-0">
              <Calendar className="w-3 h-3 text-slate-400" />
              <span>Year: {standard.publication_year}</span>
            </span>
          )}
        </div>

        <Link
          to={`/standards/${standard.id}`}
          className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-50 hover:bg-blue-600 text-slate-700 hover:text-white font-bold text-xs border border-slate-200 hover:border-blue-600 transition-all shadow-xs group/btn"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1" />
        </Link>
      </div>
    </div>
  )
}
