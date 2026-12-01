import React, { useState, useEffect } from 'react'
import { Search, X } from 'lucide-react'

export default function DocumentSearch({
  searchTerm = '',
  onSearch,
  placeholder = 'Search by document title, filename, category or keywords...',
  className = '',
}) {
  const [query, setQuery] = useState(searchTerm)

  useEffect(() => {
    setQuery(searchTerm)
  }, [searchTerm])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (onSearch) {
      onSearch(query.trim())
    }
  }

  const handleClear = () => {
    setQuery('')
    if (onSearch) {
      onSearch('')
    }
  }

  return (
    <div className={`relative w-full ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center w-full">
        <div className="absolute left-4 text-blue-600 pointer-events-none flex items-center">
          <Search className="w-5 h-5" />
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full h-12 sm:h-14 pl-12 pr-28 rounded-2xl bg-white border-2 border-slate-200/90 text-slate-800 placeholder-slate-400 font-medium text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 shadow-sm transition-all"
        />

        <div className="absolute right-2 flex items-center gap-1.5">
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            type="submit"
            className="h-9 sm:h-10 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm hover:shadow transition flex items-center gap-1 cursor-pointer"
          >
            <span>Search</span>
          </button>
        </div>
      </form>
    </div>
  )
}
