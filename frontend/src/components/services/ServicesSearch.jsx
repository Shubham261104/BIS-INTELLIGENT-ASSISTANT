import React, { useState, useEffect, useRef } from 'react'
import { Search, X, Loader2, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { bisServicesService } from '../../services/bisServicesService'

export default function ServicesSearch({
  searchTerm = '',
  onSearch,
  placeholder = 'Search BIS services, certification, hallmarking, CRS, labs...',
  showSuggestions = true,
  className = '',
}) {
  const [query, setQuery] = useState(searchTerm)
  const [suggestions, setSuggestions] = useState([])
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const wrapperRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    setQuery(searchTerm)
  }, [searchTerm])

  // Handle autocomplete debounce
  useEffect(() => {
    if (!showSuggestions || !query || query.trim().length < 2) {
      setSuggestions([])
      setShowDropdown(false)
      return
    }

    const timer = setTimeout(async () => {
      try {
        setLoadingSuggestions(true)
        const data = await bisServicesService.quickSearch(query.trim())
        setSuggestions(data.results || [])
        setShowDropdown((data.results || []).length > 0)
      } catch (err) {
        setSuggestions([])
      } finally {
        setLoadingSuggestions(false)
      }
    }, 250)

    return () => clearTimeout(timer)
  }, [query, showSuggestions])

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    setShowDropdown(false)
    if (onSearch) {
      onSearch(query.trim())
    }
  }

  const handleClear = () => {
    setQuery('')
    setSuggestions([])
    setShowDropdown(false)
    if (onSearch) {
      onSearch('')
    }
  }

  const handleSelectSuggestion = (service) => {
    setShowDropdown(false)
    navigate(`/services/${service.id}`)
  }

  return (
    <div ref={wrapperRef} className={`relative w-full ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center w-full">
        <div className="absolute left-4 text-blue-600 pointer-events-none flex items-center">
          {loadingSuggestions ? (
            <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
          ) : (
            <Search className="w-5 h-5" />
          )}
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (suggestions.length > 0) setShowDropdown(true)
          }}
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

      {/* Autocomplete Suggestions Dropdown */}
      {showDropdown && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden divide-y divide-slate-100 animate-in fade-in duration-100">
          <div className="px-4 py-2 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Matching BIS Services ({suggestions.length})</span>
            <span className="text-[10px] lowercase text-slate-400">click to view</span>
          </div>

          <div className="max-h-64 overflow-y-auto">
            {suggestions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSuggestion(item)}
                className="w-full text-left px-4 py-2.5 hover:bg-blue-50/70 transition flex items-center justify-between gap-3 group cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800 group-hover:text-blue-600 truncate">
                    {item.name}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {item.category} • {item.target_audience}
                  </div>
                </div>

                <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 flex-shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
