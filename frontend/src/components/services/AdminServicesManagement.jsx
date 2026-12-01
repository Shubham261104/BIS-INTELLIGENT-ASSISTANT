import React, { useState, useEffect, useCallback } from 'react'
import { bisServicesService } from '../../services/bisServicesService'
import { ServiceFormModal } from './AdminServicesModal'
import {
  ShieldCheck,
  Plus,
  Search,
  Edit2,
  Trash2,
  RotateCcw,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Eye,
  Tag,
} from 'lucide-react'

const CATEGORY_LIST = [
  'All',
  'Product Certification',
  'Hallmarking Services',
  'Compulsory Registration Scheme',
  'Management System Certification',
  'Laboratory Services',
  'Consumer Services',
]

export default function AdminServicesManagement() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  // Filters & Search
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    count: 0,
    total_pages: 1,
    current_page: 1,
  })

  // Modal State
  const [modalOpen, setModalOpen] = useState(false)
  const [editingService, setEditingService] = useState(null)
  const [formLoading, setFormLoading] = useState(false)
  const [formError, setFormError] = useState(null)

  const fetchServices = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = { page }
      if (search.trim()) params.search = search.trim()
      if (selectedCategory !== 'All') params.category = selectedCategory
      if (selectedStatus !== 'All') params.status = selectedStatus

      const data = await bisServicesService.adminGetServices(params)
      setServices(data.results || [])
      setPagination({
        count: data.count || data.total_count || 0,
        total_pages: Math.ceil((data.count || 1) / 20) || 1,
        current_page: page,
      })
    } catch (err) {
      console.error('Failed to fetch services:', err)
      setError('Failed to load services. Please ensure your admin token is active.')
    } finally {
      setLoading(false)
    }
  }, [page, search, selectedCategory, selectedStatus])

  useEffect(() => {
    fetchServices()
  }, [fetchServices])

  // Handle Form Submit (Add or Edit)
  const handleFormSubmit = async (formData) => {
    setFormLoading(true)
    setFormError(null)
    try {
      if (editingService?.id) {
        await bisServicesService.adminUpdateService(editingService.id, formData)
        setSuccessMsg(`Service "${formData.name}" updated successfully.`)
      } else {
        await bisServicesService.adminCreateService(formData)
        setSuccessMsg(`Service "${formData.name}" created successfully.`)
      }
      setModalOpen(false)
      setEditingService(null)
      fetchServices()
      setTimeout(() => setSuccessMsg(null), 4000)
    } catch (err) {
      console.error('Save failed:', err)
      const msg = err.response?.data?.name?.[0] ||
        err.response?.data?.detail ||
        'Failed to save service. Please check your inputs.'
      setFormError(msg)
    } finally {
      setFormLoading(false)
    }
  }

  // Handle Soft-Delete / Archive
  const handleDelete = async (service) => {
    if (!window.confirm(`Are you sure you want to archive "${service.name}"?`)) return
    try {
      await bisServicesService.adminDeleteService(service.id)
      setSuccessMsg(`Service "${service.name}" archived successfully.`)
      fetchServices()
      setTimeout(() => setSuccessMsg(null), 4000)
    } catch (err) {
      setError('Failed to archive service.')
    }
  }

  const handleOpenAdd = () => {
    setEditingService(null)
    setFormError(null)
    setModalOpen(true)
  }

  const handleOpenEdit = async (service) => {
    try {
      const full = await bisServicesService.adminGetServiceDetail(service.id)
      setEditingService(full)
    } catch (err) {
      setEditingService(service)
    }
    setFormError(null)
    setModalOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-900 font-extrabold text-lg sm:text-xl tracking-tight">
            <ShieldCheck className="w-6 h-6 text-blue-600" />
            <span>Manage BIS Services</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Administer statutory schemes, eligibility parameters, document checklists, and guidelines.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm hover:shadow transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Success Notification */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-800 font-bold animate-in fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search service name, description..."
            className="w-full h-10 pl-9 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value)
              setPage(1)
            }}
            className="w-full h-10 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            {CATEGORY_LIST.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value)
              setPage(1)
            }}
            className="w-full h-10 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
      </div>

      {/* Services Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading services...</div>
        ) : services.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No services found matching current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4">Service Details</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Audience</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Views</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((svc) => (
                  <tr key={svc.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 line-clamp-1">{svc.name}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {svc.short_description}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-700 font-medium">
                      {svc.category}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {svc.target_audience}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          svc.publication_status === 'PUBLISHED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : svc.publication_status === 'DRAFT'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {svc.publication_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-500">
                      {svc.view_count ?? 0}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(svc)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Edit Service"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(svc)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Archive Service"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.total_pages > 1 && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>
              Total records: <strong>{pagination.count}</strong>
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 font-bold text-slate-700">
                {page} / {pagination.total_pages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}
                disabled={page === pagination.total_pages}
                className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Screen-fit Form */}
      <ServiceFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editingService}
        loading={formLoading}
        error={formError}
      />
    </div>
  )
}
