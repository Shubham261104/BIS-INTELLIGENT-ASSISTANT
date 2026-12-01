import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { bisServicesService } from '../services/bisServicesService'
import ServiceCard from '../components/services/ServiceCard'
import ServicesSearch from '../components/services/ServicesSearch'
import ServicesCategories from '../components/services/ServicesCategories'
import ServicesFilters from '../components/services/ServicesFilters'
import ServicesPagination from '../components/services/ServicesPagination'
import {
  ShieldCheck,
  Sparkles,
  Layers,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react'

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  // URL state
  const queryParam = searchParams.get('q') || searchParams.get('search') || ''
  const categoryParam = searchParams.get('category') || ''
  const audienceParam = searchParams.get('audience') || ''
  const sortParam = searchParams.get('sort') || 'featured'
  const pageParam = parseInt(searchParams.get('page') || '1', 10)
  const viewModeParam = searchParams.get('view') || 'overview' // 'overview' | 'all'

  // Internal state
  const [categories, setCategories] = useState([])
  const [services, setServices] = useState([])
  const [featuredServices, setFeaturedServices] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [overviewLoading, setOverviewLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch Categories & Featured Services on mount
  useEffect(() => {
    const fetchOverviewData = async () => {
      try {
        setOverviewLoading(true)
        const [catData, featData] = await Promise.all([
          bisServicesService.getCategories(),
          bisServicesService.getFeaturedServices(),
        ])
        setCategories(catData.results || [])
        setFeaturedServices(featData.results || featData || [])
      } catch (err) {
        console.error('Failed to load categories/featured:', err)
      } finally {
        setOverviewLoading(false)
      }
    }
    fetchOverviewData()
  }, [])

  // Fetch Services list when in 'all' view or when filters change
  const fetchServices = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const params = {
        page: pageParam,
        sort: sortParam,
      }
      if (queryParam) params.search = queryParam
      if (categoryParam) params.category = categoryParam
      if (audienceParam) params.audience = audienceParam

      const data = await bisServicesService.getServices(params)
      setServices(data.results || [])
      setTotalCount(data.total_count ?? data.count ?? 0)
    } catch (err) {
      console.error('Failed to fetch services:', err)
      setError('Could not load services. Please check your network connection.')
    } finally {
      setLoading(false)
    }
  }, [queryParam, categoryParam, audienceParam, sortParam, pageParam])

  useEffect(() => {
    fetchServices()
  }, [fetchServices])

  // Helpers to update URL parameters
  const updateUrlParams = (newParams) => {
    const current = Object.fromEntries(searchParams.entries())
    const merged = { ...current, ...newParams }

    // Clean up empty params
    Object.keys(merged).forEach((k) => {
      if (!merged[k] || merged[k] === 'All') delete merged[k]
    })

    setSearchParams(merged)
  }

  const handleSearch = (q) => {
    updateUrlParams({
      search: q,
      page: '1',
      view: 'all',
    })
  }

  const handleCategorySelect = (catName) => {
    updateUrlParams({
      category: catName,
      page: '1',
      view: catName ? 'all' : 'overview',
    })
  }

  const handleAudienceChange = (aud) => {
    updateUrlParams({
      audience: aud,
      page: '1',
      view: 'all',
    })
  }

  const handleSortChange = (sort) => {
    updateUrlParams({
      sort,
      page: '1',
    })
  }

  const handlePageChange = (newPage) => {
    updateUrlParams({ page: String(newPage) })
    window.scrollTo({ top: 380, behavior: 'smooth' })
  }

  const handleResetFilters = () => {
    setSearchParams({ view: 'all' })
  }

  const totalPages = Math.ceil(totalCount / 12) || 1

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      {/* ─── Hero Banner ─────────────────────────────────────────────────── */}
      <div className="relative bg-gradient-to-br from-[#012557] via-[#023E8A] to-[#0077B6] text-white pt-12 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden shadow-inner">
        {/* Geometric subtle overlay */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sky-200 text-xs font-bold shadow-xs">
              <ShieldCheck className="w-4 h-4 text-sky-300" />
              <span>National Standards Body of India</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              BIS Services
            </h1>

            <p className="text-sm sm:text-base text-blue-100 font-normal leading-relaxed max-w-2xl">
              Explore Indian Standards-related certification, testing, registration and consumer
              services designed for manufacturers, businesses, and Indian consumers.
            </p>

            {/* Prominent Search Bar */}
            <div className="w-full max-w-2xl pt-4">
              <ServicesSearch
                searchTerm={queryParam}
                onSearch={handleSearch}
                placeholder="Search BIS services, certification, hallmarking, CRS, labs..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* ─── Navigation Tabs & View Mode Bar ──────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-md p-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => updateUrlParams({ view: 'overview' })}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                viewModeParam === 'overview'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Services Overview</span>
            </button>

            <button
              type="button"
              onClick={() => updateUrlParams({ view: 'all' })}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                viewModeParam === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Services ({totalCount > 0 ? totalCount : '16+'})</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-3 pr-3 text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1 text-emerald-600 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Verified Official Portals</span>
            </span>
          </div>
        </div>
      </div>

      {/* ─── Main Content Container ───────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-12">
        {/* VIEW 1: OVERVIEW MODE */}
        {viewModeParam === 'overview' && (
          <>
            {/* Category Section */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                    Browse by Service Category
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select a statutory domain to browse certified schemes and application guidelines
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => updateUrlParams({ view: 'all' })}
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition"
                >
                  <span>View All Services</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <ServicesCategories
                categories={categories}
                selectedCategory={categoryParam}
                onSelectCategory={handleCategorySelect}
                loading={overviewLoading}
              />
            </section>

            {/* Featured BIS Services */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                      Featured BIS Services
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Most requested licensing schemes, hallmarking services, and citizen apps
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => updateUrlParams({ view: 'all', sort: 'featured' })}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 transition"
                >
                  <span>Explore All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {featuredServices.slice(0, 6).map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            </section>

            {/* Official BIS Digital Resources Banner */}
            <section className="bg-gradient-to-r from-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-8 shadow-md">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-2 text-center md:text-left">
                  <span className="inline-block px-3 py-1 rounded-full bg-blue-500/20 text-sky-300 font-bold text-[11px] border border-blue-400/30">
                    Official Portals
                  </span>
                  <h3 className="text-lg sm:text-xl font-black">
                    Official Bureau of Indian Standards Portals
                  </h3>
                  <p className="text-xs text-slate-300 max-w-xl">
                    Apply directly on official portals for product certification (Manakonline), CRS
                    self-declaration, or download the BIS Care App for real-time mobile verification.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href="https://www.manakonline.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-sm transition"
                  >
                    <span>Manakonline Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <a
                    href="https://www.crsbis.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition"
                  >
                    <span>CRSBIS Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </section>
          </>
        )}

        {/* VIEW 2: ALL SERVICES / FILTERED LISTING */}
        {viewModeParam === 'all' && (
          <div className="space-y-6">
            {/* Filter Bar */}
            <ServicesFilters
              categories={categories}
              selectedCategory={categoryParam}
              selectedAudience={audienceParam}
              selectedSort={sortParam}
              onCategoryChange={(cat) => updateUrlParams({ category: cat, page: '1' })}
              onAudienceChange={handleAudienceChange}
              onSortChange={handleSortChange}
              onReset={handleResetFilters}
            />

            {/* Active Search & Filter Indicator */}
            {(queryParam || categoryParam || audienceParam) && (
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-blue-50/80 border border-blue-200/80 rounded-2xl text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-blue-900">Active Filters:</span>
                  {queryParam && (
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-800 font-semibold text-[11px]">
                      Search: &ldquo;{queryParam}&rdquo;
                    </span>
                  )}
                  {categoryParam && (
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-800 font-semibold text-[11px]">
                      Category: {categoryParam}
                    </span>
                  )}
                  {audienceParam && (
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-800 font-semibold text-[11px]">
                      Audience: {audienceParam}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Clear All</span>
                </button>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2.5 text-xs text-rose-800 font-semibold">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Loading Skeletons */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="h-64 bg-slate-100 rounded-2xl animate-pulse border border-slate-200"
                  />
                ))}
              </div>
            ) : services.length === 0 ? (
              /* Empty State */
              <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center max-w-lg mx-auto space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-800">No BIS Services Found</h3>
                <p className="text-xs text-slate-500">
                  No statutory services match your query. Try broadening your keywords or clearing
                  applied filters.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            ) : (
              /* Services Grid */
              <div className="space-y-6">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Found <strong className="text-slate-800">{totalCount}</strong> verified services
                  </span>
                  <span>
                    Page <strong className="text-slate-800">{pageParam}</strong> of{' '}
                    <strong className="text-slate-800">{totalPages}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {services.map((service) => (
                    <ServiceCard key={service.id} service={service} />
                  ))}
                </div>

                {/* Pagination */}
                <ServicesPagination
                  currentPage={pageParam}
                  totalPages={totalPages}
                  totalCount={totalCount}
                  pageSize={12}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
