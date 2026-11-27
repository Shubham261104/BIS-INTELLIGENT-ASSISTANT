import React, { useState, useEffect, useCallback } from 'react'
import standardsService from '../../services/standardsService'
import { StandardFormModal, DeleteStandardModal } from './AdminStandardsModal'
import {
  BookOpen,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  RotateCcw,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'

export default function AdminStandardsManagement() {
  const [standards, setStandards] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  // Filters & Search
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    count: 0,
    total_pages: 1,
    current_page: 1,
  })

  // Modals state
  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingStandard, setEditingStandard] = useState(null)
  const [formLoading, setFormLoading] = useState(false)
  const [formError, setFormError] = useState(null)

  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deletingStandard, setDeletingStandard] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const fetchStandards = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {
        page,
        page_size: 15,
        search: search.trim() || undefined,
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
      }
      const data = await standardsService.adminGetStandards(params)
      setStandards(data.results || [])
      setPagination({
        count: data.count || 0,
        total_pages: data.total_pages || 1,
        current_page: data.current_page || 1,
      })
    } catch (err) {
      console.error('Failed to load admin standards:', err)
      setError(err.response?.data?.detail || 'Failed to retrieve Indian Standards catalog.')
    } finally {
      setLoading(false)
    }
  }, [page, search, selectedCategory])

  useEffect(() => {
    fetchStandards()
  }, [fetchStandards])

  // Form Submit (Add or Edit)
  const handleFormSubmit = async (formData) => {
    setFormLoading(true)
    setFormError(null)
    try {
      if (editingStandard?.id) {
        await standardsService.adminUpdateStandard(editingStandard.id, formData)
        setSuccessMsg(`Standard '${formData.is_number}' updated successfully.`)
      } else {
        await standardsService.adminCreateStandard(formData)
        setSuccessMsg(`New standard '${formData.is_number}' created successfully.`)
      }
      setFormModalOpen(false)
      setEditingStandard(null)
      fetchStandards()
      setTimeout(() => setSuccessMsg(null), 4000)
    } catch (err) {
      console.error('Form submission failed:', err)
      const errData = err.response?.data
      setFormError(
        errData?.message ||
          errData?.errors?.is_number?.[0] ||
          errData?.errors?.title?.[0] ||
          errData?.detail ||
          'Failed to save standard. Please verify required fields.'
      )
    } finally {
      setFormLoading(false)
    }
  }

  // Delete Confirm
  const handleDeleteConfirm = async () => {
    if (!deletingStandard) return
    setDeleteLoading(true)
    try {
      await standardsService.adminDeleteStandard(deletingStandard.id, false)
      setSuccessMsg(`Standard '${deletingStandard.is_number}' archived successfully.`)
      setDeleteModalOpen(false)
      setDeletingStandard(null)
      fetchStandards()
      setTimeout(() => setSuccessMsg(null), 4000)
    } catch (err) {
      console.error('Failed to archive standard:', err)
      alert(err.response?.data?.message || 'Failed to archive standard.')
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <BookOpen className="w-4 h-4" />
            </span>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              Indian Standards Administration
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Create, modify, verify, and maintain authorized records in the central Indian Standards repository.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingStandard(null)
            setFormError(null)
            setFormModalOpen(true)
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/30 transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Standard</span>
        </button>
      </div>

      {/* Success Notification Alert */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center justify-between text-xs font-bold animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="text-emerald-700 hover:text-emerald-900"
          >
            ✕
          </button>
        </div>
      )}

      {/* 2. Controls & Search Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search IS number or title..."
            className="w-full h-10 pl-9 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
        </div>

        {/* Category & Status */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value)
              setPage(1)
            }}
            className="h-10 px-3 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="All">All Categories</option>
            <option value="Electrical Engineering">Electrical Engineering</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
            <option value="Civil Engineering">Civil Engineering</option>
            <option value="Chemical Engineering">Chemical Engineering</option>
            <option value="Food and Agriculture">Food and Agriculture</option>
            <option value="Electronics and IT">Electronics and IT</option>
            <option value="Textiles">Textiles</option>
            <option value="Medical Equipment">Medical Equipment</option>
            <option value="Building Materials">Building Materials</option>
            <option value="Consumer Products">Consumer Products</option>
          </select>

          {(search || selectedCategory !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setSelectedCategory('All')
                setPage(1)
              }}
              className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition"
              title="Reset Filters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          <span className="text-xs font-bold text-slate-500 ml-2 hidden sm:inline">
            Total: {pagination.count}
          </span>
        </div>
      </div>

      {/* 3. Standards Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-black uppercase text-slate-500 tracking-wider">
                <th className="py-3.5 px-4 sm:px-6">IS Number</th>
                <th className="py-3.5 px-4">Standard Title</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-3">Year</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3">Views</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4 px-6">
                      <div className="h-4 w-24 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-64 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-28 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-3">
                      <div className="h-4 w-12 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-3">
                      <div className="h-4 w-16 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-3">
                      <div className="h-4 w-8 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="h-4 w-16 bg-slate-200 rounded ml-auto" />
                    </td>
                  </tr>
                ))
              ) : standards.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <div className="font-bold text-slate-700">No standards found</div>
                    <div className="text-[11px] text-slate-400">
                      Try adjusting your search criteria or add a new standard.
                    </div>
                  </td>
                </tr>
              ) : (
                standards.map((std) => (
                  <tr key={std.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* IS Number */}
                    <td className="py-3.5 px-4 sm:px-6 font-bold text-blue-700 whitespace-nowrap">
                      {std.is_number}
                    </td>

                    {/* Title */}
                    <td className="py-3.5 px-4 font-semibold text-slate-900 max-w-xs truncate" title={std.title}>
                      {std.title}
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[11px] font-semibold text-slate-700 border border-slate-200">
                        {std.category}
                      </span>
                    </td>

                    {/* Year */}
                    <td className="py-3.5 px-3 text-slate-500 whitespace-nowrap">
                      {std.publication_year || '—'}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                          std.status === 'Mandatory'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {std.status}
                      </span>
                    </td>

                    {/* Views */}
                    <td className="py-3.5 px-3 text-slate-500 font-medium">
                      {std.view_count ?? 0}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingStandard(std)
                            setFormError(null)
                            setFormModalOpen(true)
                          }}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                          title="Edit Standard"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDeletingStandard(std)
                            setDeleteModalOpen(true)
                          }}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          title="Archive Standard"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination footer */}
        {pagination.total_pages > 1 && (
          <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600">
            <div>
              Page <span className="font-bold text-slate-900">{pagination.current_page}</span> of{' '}
              <span className="font-bold text-slate-900">{pagination.total_pages}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                disabled={page >= pagination.total_pages}
                onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. Form Modal (Add / Edit) */}
      <StandardFormModal
        isOpen={formModalOpen}
        onClose={() => {
          setFormModalOpen(false)
          setEditingStandard(null)
          setFormError(null)
        }}
        onSubmit={handleFormSubmit}
        initialData={editingStandard}
        loading={formLoading}
        error={formError}
      />

      {/* 5. Delete / Archive Modal */}
      <DeleteStandardModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false)
          setDeletingStandard(null)
        }}
        onConfirm={handleDeleteConfirm}
        standard={deletingStandard}
        loading={deleteLoading}
      />
    </div>
  )
}
