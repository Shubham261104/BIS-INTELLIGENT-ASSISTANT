import React from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, ArrowRight, Tag } from 'lucide-react'

export default function RelatedStandards({ standards = [], categoryName }) {
  if (!standards || standards.length === 0) return null

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span>Related Indian Standards in {categoryName}</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Standards published under the same technical committee or division.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {standards.map((std) => (
          <Link
            key={std.id}
            to={`/standards/${std.id}`}
            className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black text-blue-700 bg-blue-50 border border-blue-200/80 px-2.5 py-0.5 rounded-lg">
                  {std.is_number}
                </span>
                <span className="text-[10px] font-bold text-slate-500 uppercase">
                  {std.status}
                </span>
              </div>

              <h4 className="font-bold text-xs sm:text-sm text-slate-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                {std.title}
              </h4>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span className="text-[10px] font-semibold text-slate-400">
                Year: {std.publication_year || 'N/A'}
              </span>
              <span className="font-bold text-blue-600 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                <span>View</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
