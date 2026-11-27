import React from 'react'
import { Search, X } from 'lucide-react'

export default function StandardsSearch({
  searchTerm,
  onSearchChange,
  onSearchSubmit,
  onClear,
  placeholder = "Search by IS Number, Standard Name or Keyword...",
  className = "",
}) {
  const handleSubmit = (e) => {
    e.preventDefault()
    if (onSearchSubmit) {
      onSearchSubmit(searchTerm)
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`relative w-full ${className}`}>
      <div className="relative flex items-center shadow-lg rounded-2xl overflow-hidden bg-white border border-slate-200/90 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100 transition-all">
        <div className="pl-4 sm:pl-5 text-slate-400 flex items-center pointer-events-none">
          <Search className="w-5 h-5 text-blue-600" />
        </div>

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="w-full py-3.5 sm:py-4 pl-3 pr-28 sm:pr-36 text-xs sm:text-sm text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none"
        />

        <div className="absolute right-2 flex items-center gap-1.5">
          {searchTerm && (
            <button
              type="button"
              onClick={onClear}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            type="submit"
            className="px-3.5 sm:px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow transition flex items-center gap-1.5"
          >
            <span>Search</span>
          </button>
        </div>
      </div>
    </form>
  )
}
