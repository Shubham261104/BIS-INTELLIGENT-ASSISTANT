import React from 'react'
import { Filter, RotateCcw, ArrowUpDown } from 'lucide-react'

export default function StandardsFilters({
  categories = [],
  selectedCategory,
  onCategoryChange,
  selectedStatus,
  onStatusChange,
  selectedYear,
  onYearChange,
  selectedOrdering,
  onOrderingChange,
  onClearAll,
  totalMatching,
}) {
  const statusOptions = ['All', 'Mandatory', 'Voluntary', 'Under Revision']

  const orderingOptions = [
    { value: 'popular', label: 'Popularity & Views' },
    { value: 'recently_added', label: 'Recently Added' },
    { value: 'is_number', label: 'IS Standard Code' },
    { value: 'alphabetical', label: 'Alphabetical Title (A-Z)' },
    { value: 'year', label: 'Publication Year (Newest)' },
  ]

  // Distinct common publication years
  const yearOptions = ['All', '2023', '2022', '2021', '2020', '2019', '2018', '2016', '2015', '2012', '2008']

  const hasActiveFilters =
    (selectedCategory && selectedCategory !== 'All') ||
    (selectedStatus && selectedStatus !== 'All') ||
    (selectedYear && selectedYear !== 'All')

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
      {/* Top Filter Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
            <Filter className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm text-slate-800">Filter &amp; Sort Standards</span>
          {typeof totalMatching === 'number' && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {totalMatching} standards found
            </span>
          )}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-800 transition cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear All Filters</span>
          </button>
        )}
      </div>

      {/* Filter Select Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* 1. Category */}
        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
            Category
          </label>
          <select
            value={selectedCategory || 'All'}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition cursor-pointer"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id || cat.name} value={cat.name}>
                {cat.name} ({cat.standards_count ?? 0})
              </option>
            ))}
          </select>
        </div>

        {/* 2. Status */}
        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
            Standard Status
          </label>
          <select
            value={selectedStatus || 'All'}
            onChange={(e) => onStatusChange(e.target.value)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition cursor-pointer"
          >
            {statusOptions.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All Statuses' : st}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Publication Year */}
        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
            Publication Year
          </label>
          <select
            value={selectedYear || 'All'}
            onChange={(e) => onYearChange(e.target.value)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition cursor-pointer"
          >
            {yearOptions.map((yr) => (
              <option key={yr} value={yr}>
                {yr === 'All' ? 'All Years' : yr}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Sort Ordering */}
        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
            Sort Order
          </label>
          <div className="relative">
            <select
              value={selectedOrdering || 'popular'}
              onChange={(e) => onOrderingChange(e.target.value)}
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition cursor-pointer"
            >
              {orderingOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}
