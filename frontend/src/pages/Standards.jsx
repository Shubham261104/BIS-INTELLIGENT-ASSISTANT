import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import standardsService from '../services/standardsService'
import StandardCard from '../components/standards/StandardCard'
import StandardsSearch from '../components/standards/StandardsSearch'
import StandardsCategories from '../components/standards/StandardsCategories'
import StandardsFilters from '../components/standards/StandardsFilters'
import StandardsPagination from '../components/standards/StandardsPagination'
import {
  BookOpen,
  Sparkles,
  TrendingUp,
  Clock,
  Layers,
  ArrowRight,
  RotateCcw,
  AlertCircle,
} from 'lucide-react'
import { BISLogoMark } from '../components/Icons'

export default function Standards() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  // URL state parameters
  const queryParam = searchParams.get('q') || searchParams.get('search') || ''
  const categoryParam = searchParams.get('category') || 'All'
  const statusParam = searchParams.get('status') || 'All'
  const yearParam = searchParams.get('year') || 'All'
  const orderingParam = searchParams.get('ordering') || 'popular'
  const pageParam = parseInt(searchParams.get('page') || '1', 10)
  const viewModeParam = searchParams.get('view') || 'overview' // 'overview' | 'all'

  // Internal state
  const [searchInput, setSearchInput] = useState(queryParam)
  const [categories, setCategories] = useState([])
  const [totalAvailable, setTotalAvailable] = useState(864)

  // Standards list state
  const [standards, setStandards] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({
    count: 0,
    total_pages: 1,
    current_page: 1,
    has_next: false,
    has_prev: false,
  })

  // Overview spotlight lists
  const [popularStandards, setPopularStandards] = useState([])
  const [recentStandards, setRecentStandards] = useState([])
  const [overviewLoading, setOverviewLoading] = useState(true)

  // Sync searchInput when URL changes
  useEffect(() => {
    setSearchInput(queryParam)
  }, [queryParam])

  // 1. Fetch Categories & Overview data once
  useEffect(() => {
    const fetchOverviewData = async () => {
      setOverviewLoading(true)
      try {
        const catRes = await standardsService.getCategories()
        setCategories(catRes.categories || [])
        if (catRes.total_standards) {
          setTotalAvailable(catRes.total_standards)
        }

        // Fetch popular standards
        const popRes = await standardsService.getStandards({
          popular: 'true',
          page_size: 4,
        })
        setPopularStandards(popRes.results || [])

        // Fetch recently added standards
        const recRes = await standardsService.getStandards({
          ordering: 'recently_added',
          page_size: 4,
        })
        setRecentStandards(recRes.results || [])
      } catch (err) {
        console.error('Failed to load categories/overview:', err)
      } finally {
        setOverviewLoading(false)
      }
    }

    fetchOverviewData()
  }, [])

  // 2. Fetch main standards list based on URL params
  const fetchStandardsList = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {
        page: pageParam,
        page_size: 12,
        search: queryParam,
        category: categoryParam !== 'All' ? categoryParam : undefined,
        status: statusParam !== 'All' ? statusParam : undefined,
        year: yearParam !== 'All' ? yearParam : undefined,
        ordering: orderingParam,
      }

      const data = await standardsService.getStandards(params)
      setStandards(data.results || [])
      setPagination({
        count: data.count || 0,
        total_pages: data.total_pages || 1,
        current_page: data.current_page || 1,
        has_next: Boolean(data.has_next),
        has_prev: Boolean(data.has_previous),
      })
      if (data.total_available) {
        setTotalAvailable(data.total_available)
      }
    } catch (err) {
      console.error('Failed to fetch standards list:', err)
      setError(err.response?.data?.detail || err.message || 'Failed to load Indian Standards.')
    } finally {
      setLoading(false)
    }
  }, [queryParam, categoryParam, statusParam, yearParam, orderingParam, pageParam])

  useEffect(() => {
    fetchStandardsList()
  }, [fetchStandardsList])

  // URL State Updaters
  const updateUrlParams = (newParams) => {
    const updated = new URLSearchParams(searchParams)

    Object.entries(newParams).forEach(([key, val]) => {
      if (val === undefined || val === null || val === '' || val === 'All') {
        updated.delete(key)
      } else {
        updated.set(key, val)
      }
    })

    // Reset page to 1 if filter changed
    if (!('page' in newParams)) {
      updated.delete('page')
    }

    setSearchParams(updated)
  }

  // Handlers
  const handleSearchSubmit = (term) => {
    updateUrlParams({ search: term.trim(), view: 'all' })
  }

  const handleSearchClear = () => {
    setSearchInput('')
    updateUrlParams({ search: '' })
  }

  const handleCategorySelect = (catName) => {
    updateUrlParams({
      category: catName === 'All' ? undefined : catName,
      view: 'all',
    })
  }

  const handleClearAllFilters = () => {
    setSearchInput('')
    setSearchParams(new URLSearchParams({ view: 'all' }))
  }

  const isBrowsingAll =
    viewModeParam === 'all' ||
    Boolean(queryParam) ||
    (categoryParam && categoryParam !== 'All') ||
    (statusParam && statusParam !== 'All') ||
    (yearParam && yearParam !== 'All')

  return (
    <div className="w-full bg-[#F4F7FC] min-h-screen py-8 sm:py-12 animate-fade-in font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* ── 1. Hero Overview Section ───────────────────────────── */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#012557] via-[#023E8A] to-[#0077B6] p-6 sm:p-10 text-white shadow-xl">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-sky-200 border border-white/20 text-xs font-bold backdrop-blur-xs">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>Official Indian Standards Repository</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Indian Standards (IS)
            </h1>

            <p className="text-xs sm:text-base text-blue-100 leading-relaxed max-w-2xl">
              Statutory specifications, quality benchmarks, and compulsory technical regulations (QCO)
              established by the Bureau of Indian Standards to ensure public safety, industrial excellence,
              and consumer confidence across India.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-cyan-400/20 text-cyan-200 border border-cyan-400/30 text-xs font-bold">
                <BookOpen className="w-4 h-4 text-cyan-300" />
                <span>{totalAvailable}+ Active Standards in Database</span>
              </div>

              {!isBrowsingAll && (
                <button
                  type="button"
                  onClick={() => updateUrlParams({ view: 'all' })}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-blue-900 font-extrabold text-xs shadow-md hover:bg-blue-50 transition cursor-pointer"
                >
                  <span>Browse All Standards</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Large Search Bar integrated in Hero */}
          <div className="mt-8 relative z-10 max-w-3xl">
            <StandardsSearch
              searchTerm={searchInput}
              onSearchChange={setSearchInput}
              onSearchSubmit={handleSearchSubmit}
              onClear={handleSearchClear}
              placeholder="Search by IS Number, Standard Name or Keyword..."
            />
          </div>
        </div>

        {/* ── 2. View Toggle Tabs ─────────────────────────────────── */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => updateUrlParams({ view: 'overview' })}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                !isBrowsingAll
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Standards Overview</span>
            </button>

            <button
              type="button"
              onClick={() => updateUrlParams({ view: 'all' })}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                isBrowsingAll
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>All Standards Catalog ({totalAvailable})</span>
            </button>
          </div>
        </div>

        {/* ── 3. Mode A: OVERVIEW PAGE ────────────────────────────── */}
        {!isBrowsingAll && (
          <div className="space-y-12 animate-fade-in">
            {/* A. Categories Grid */}
            <StandardsCategories
              categories={categories}
              selectedCategory={categoryParam}
              onSelectCategory={handleCategorySelect}
              totalStandards={totalAvailable}
            />

            {/* B. Popular Standards Section */}
            {popularStandards.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-blue-600" />
                      <span>Popular Indian Standards</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      Frequently verified industrial and mandatory consumer standards.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => updateUrlParams({ view: 'all', ordering: 'popular' })}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 transition cursor-pointer flex items-center gap-1"
                  >
                    <span>View All Popular</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {popularStandards.map((std) => (
                    <StandardCard key={std.id} standard={std} />
                  ))}
                </div>
              </div>
            )}

            {/* C. Recently Added Standards Section */}
            {recentStandards.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                      <Clock className="w-5 h-5 text-blue-600" />
                      <span>Recently Added Standards</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      Latest additions and specifications synchronized into the database.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => updateUrlParams({ view: 'all', ordering: 'recently_added' })}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 transition cursor-pointer flex items-center gap-1"
                  >
                    <span>View All Recent</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {recentStandards.map((std) => (
                    <StandardCard key={std.id} standard={std} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── 4. Mode B: ALL STANDARDS LISTING WITH FILTERS ────────── */}
        {isBrowsingAll && (
          <div className="space-y-6 animate-fade-in">
            {/* Filter Panel */}
            <StandardsFilters
              categories={categories}
              selectedCategory={categoryParam}
              onCategoryChange={(val) => updateUrlParams({ category: val })}
              selectedStatus={statusParam}
              onStatusChange={(val) => updateUrlParams({ status: val })}
              selectedYear={yearParam}
              onYearChange={(val) => updateUrlParams({ year: val })}
              selectedOrdering={orderingParam}
              onOrderingChange={(val) => updateUrlParams({ ordering: val })}
              onClearAll={handleClearAllFilters}
              totalMatching={pagination.count}
            />

            {/* Error State */}
            {error && (
              <div className="p-6 bg-rose-50 border border-rose-200 rounded-3xl flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-rose-800">{error}</span>
                </div>
                <button
                  type="button"
                  onClick={fetchStandardsList}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Loading Skeletons */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4 animate-pulse"
                  >
                    <div className="flex justify-between">
                      <div className="h-5 w-24 bg-slate-200 rounded-lg" />
                      <div className="h-5 w-16 bg-slate-200 rounded-lg" />
                    </div>
                    <div className="h-5 w-3/4 bg-slate-200 rounded-md" />
                    <div className="h-10 w-full bg-slate-100 rounded-md" />
                    <div className="h-8 w-full bg-slate-200 rounded-xl" />
                  </div>
                ))}
              </div>
            ) : standards.length === 0 ? (
              /* Empty State */
              <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center max-w-lg mx-auto space-y-4 shadow-xs">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                  <BookOpen className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">No Indian Standards Found</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  No standards matched your search query or filter combination. Try clearing your filters
                  or searching with a different IS number or keyword.
                </p>
                <button
                  type="button"
                  onClick={handleClearAllFilters}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            ) : (
              /* Standards Cards Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {standards.map((std) => (
                  <StandardCard key={std.id} standard={std} />
                ))}
              </div>
            )}

            {/* Pagination Controls */}
            {!loading && standards.length > 0 && (
              <StandardsPagination
                currentPage={pagination.current_page}
                totalPages={pagination.total_pages}
                onPageChange={(page) => updateUrlParams({ page })}
                hasNext={pagination.has_next}
                hasPrev={pagination.has_prev}
              />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
