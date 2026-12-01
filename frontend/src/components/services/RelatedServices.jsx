import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Layers, ShieldCheck } from 'lucide-react'

export default function RelatedServices({ services = [] }) {
  if (!services || services.length === 0) return null

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">
              Related BIS Services
            </h3>
            <p className="text-xs text-slate-500">
              Other statutory schemes under this category
            </p>
          </div>
        </div>

        <Link
          to="/services"
          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 transition"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {services.map((svc) => (
          <Link
            key={svc.id}
            to={`/services/${svc.id}`}
            className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-blue-300 hover:shadow-md transition-all group flex flex-col justify-between"
          >
            <div>
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block mb-1">
                {svc.category}
              </span>
              <h4 className="font-bold text-slate-800 text-xs sm:text-sm line-clamp-2 group-hover:text-blue-600 transition-colors">
                {svc.name}
              </h4>
              <p className="text-[11px] text-slate-500 mt-2 line-clamp-2">
                {svc.short_description}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-slate-600 group-hover:text-blue-600">
              <span>Explore</span>
              <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
