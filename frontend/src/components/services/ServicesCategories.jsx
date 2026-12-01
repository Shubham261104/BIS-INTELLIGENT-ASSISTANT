import React from 'react'
import {
  Award,
  Gem,
  Cpu,
  Layers,
  FlaskConical,
  Users,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react'

const CATEGORY_ICONS = {
  'Product Certification': Award,
  'Hallmarking Services': Gem,
  'Compulsory Registration Scheme': Cpu,
  'Management System Certification': Layers,
  'Laboratory Services': FlaskConical,
  'Consumer Services': Users,
}

const CATEGORY_COLORS = {
  'Product Certification': {
    bg: 'bg-blue-500/10',
    text: 'text-blue-700',
    border: 'border-blue-200',
    badge: 'bg-blue-50 text-blue-700',
    accent: 'from-blue-600 to-indigo-600',
  },
  'Hallmarking Services': {
    bg: 'bg-amber-500/10',
    text: 'text-amber-700',
    border: 'border-amber-200',
    badge: 'bg-amber-50 text-amber-700',
    accent: 'from-amber-600 to-yellow-600',
  },
  'Compulsory Registration Scheme': {
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    badge: 'bg-indigo-50 text-indigo-700',
    accent: 'from-indigo-600 to-purple-600',
  },
  'Management System Certification': {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    badge: 'bg-emerald-50 text-emerald-700',
    accent: 'from-emerald-600 to-teal-600',
  },
  'Laboratory Services': {
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-700',
    border: 'border-cyan-200',
    badge: 'bg-cyan-50 text-cyan-700',
    accent: 'from-cyan-600 to-blue-600',
  },
  'Consumer Services': {
    bg: 'bg-rose-500/10',
    text: 'text-rose-700',
    border: 'border-rose-200',
    badge: 'bg-rose-50 text-rose-700',
    accent: 'from-rose-600 to-pink-600',
  },
}

export default function ServicesCategories({
  categories = [],
  selectedCategory = '',
  onSelectCategory,
  loading = false,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="h-32 bg-slate-100 rounded-2xl animate-pulse border border-slate-200"
          />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {categories.map((cat) => {
        const Icon = CATEGORY_ICONS[cat.name] || ShieldCheck
        const colors = CATEGORY_COLORS[cat.name] || {
          bg: 'bg-blue-500/10',
          text: 'text-blue-700',
          border: 'border-blue-200',
          badge: 'bg-blue-50 text-blue-700',
          accent: 'from-blue-600 to-indigo-600',
        }
        const isSelected = selectedCategory === cat.name

        return (
          <button
            key={cat.id || cat.slug}
            type="button"
            onClick={() => onSelectCategory(isSelected ? '' : cat.name)}
            className={`text-left p-5 rounded-2xl border transition-all duration-200 group flex flex-col justify-between cursor-pointer relative overflow-hidden ${
              isSelected
                ? 'bg-blue-50/90 border-blue-500 shadow-md ring-2 ring-blue-500/20'
                : 'bg-white border-slate-200/90 hover:border-blue-300 hover:shadow-md'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors.bg} ${colors.text} group-hover:scale-105 transition-transform`}
                >
                  <Icon className="w-6 h-6" />
                </div>

                <span
                  className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${colors.badge} ${colors.border}`}
                >
                  {cat.services_count ?? 0} {cat.services_count === 1 ? 'Service' : 'Services'}
                </span>
              </div>

              <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug group-hover:text-blue-600 transition-colors">
                {cat.name}
              </h3>

              <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {cat.description}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600 group-hover:text-blue-700">
              <span>{isSelected ? 'Active Filter (Click to Clear)' : 'Browse Services'}</span>
              <ArrowRight
                className={`w-3.5 h-3.5 transition-transform ${
                  isSelected ? 'rotate-90' : 'group-hover:translate-x-1'
                }`}
              />
            </div>
          </button>
        )
      })}
    </div>
  )
}
