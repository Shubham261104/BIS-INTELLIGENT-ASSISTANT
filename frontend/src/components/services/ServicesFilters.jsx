import React from 'react'
import { Filter, RotateCcw } from 'lucide-react'

const AUDIENCES = [
  'All',
  'Consumers',
  'Manufacturers',
  'Businesses',
  'Importers',
  'Students',
]

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured & Popular' },
  { value: 'name', label: 'Service Name (A-Z)' },
  { value: 'views', label: 'Most Viewed' },
  { value: 'newest', label: 'Recently Added' },
]

export default function ServicesFilters({
  categories = [],
  selectedCategory = '',
  selectedAudience = '',
  selectedSort = 'featured',
  onCategoryChange,
  onAudienceChange,
  onSortChange,
  onReset,
}) {
  const hasActiveFilters = Boolean(
    selectedCategory || (selectedAudience && selectedAudience !== 'All') || selectedSort !== 'featured'
  )

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-slate-800 font-bold text-xs sm:text-sm">
          <Filter className="w-4 h-4 text-blue-600" />
          <span>Filter & Sort Services</span>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 hover:bg-blue-100 transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
        {/* Category Filter */}
        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
            Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full h-10 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id || cat.name} value={cat.name}>
                {cat.name} ({cat.services_count ?? 0})
              </option>
            ))}
          </select>
        </div>

        {/* Target Audience Filter */}
        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
            Target Audience
          </label>
          <select
            value={selectedAudience}
            onChange={(e) => onAudienceChange(e.target.value)}
            className="w-full h-10 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
          >
            {AUDIENCES.map((aud) => (
              <option key={aud} value={aud === 'All' ? '' : aud}>
                {aud === 'All' ? 'All Audiences' : aud}
              </option>
            ))}
          </select>
        </div>

        {/* Sorting */}
        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
            Sort Order
          </label>
          <select
            value={selectedSort}
            onChange={(e) => onSortChange(e.target.value)}
            className="w-full h-10 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
