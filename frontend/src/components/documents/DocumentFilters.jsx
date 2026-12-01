import React from 'react'
import { Filter, RotateCcw } from 'lucide-react'

const STATUS_OPTIONS = [
  { value: 'All', label: 'All Statuses' },
  { value: 'PROCESSED', label: 'Processed' },
  { value: 'PENDING', label: 'Pending Processing' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'FAILED', label: 'Processing Failed' },
  { value: 'UPLOADED', label: 'Uploaded' },
]

const SORT_OPTIONS = [
  { value: '-created_at', label: 'Newest First' },
  { value: 'created_at', label: 'Oldest First' },
  { value: 'title', label: 'Title (A-Z)' },
  { value: '-file_size', label: 'Largest Size' },
]

export default function DocumentFilters({
  categories = [],
  selectedCategory = 'All',
  selectedStatus = 'All',
  selectedSort = '-created_at',
  onCategoryChange,
  onStatusChange,
  onSortChange,
  onReset,
}) {
  const hasActiveFilters = Boolean(
    (selectedCategory && selectedCategory !== 'All') ||
    (selectedStatus && selectedStatus !== 'All') ||
    selectedSort !== '-created_at'
  )

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-slate-800 font-bold text-xs sm:text-sm">
          <Filter className="w-4 h-4 text-blue-600" />
          <span>Filter &amp; Sort Documents</span>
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
            Document Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full h-10 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id || cat.slug} value={cat.name}>
                {cat.name} ({cat.documents_count ?? 0})
              </option>
            ))}
          </select>
        </div>

        {/* Processing Status Filter */}
        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
            Processing Status
          </label>
          <select
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value)}
            className="w-full h-10 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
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
