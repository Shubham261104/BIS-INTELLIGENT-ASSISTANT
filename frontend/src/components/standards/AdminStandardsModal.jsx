import React, { useState, useEffect } from 'react'
import { X, AlertCircle, CheckCircle, ShieldAlert, BookOpen, Save, Trash2 } from 'lucide-react'

const CATEGORY_CHOICES = [
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Food and Agriculture',
  'Electronics and IT',
  'Textiles',
  'Medical Equipment',
  'Building Materials',
  'Consumer Products',
]

const STATUS_CHOICES = [
  'Mandatory',
  'Voluntary',
  'Under Revision',
  'Amended',
  'Withdrawn',
]

/**
 * Modal to Add or Edit an Indian Standard.
 */
export function StandardFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  loading = false,
  error = null,
}) {
  const isEdit = Boolean(initialData?.id)

  const [formData, setFormData] = useState({
    is_number: '',
    title: '',
    category: 'Civil Engineering',
    status: 'Mandatory',
    publication_year: '',
    revision_year: '',
    description: '',
    scope: '',
    technical_committee: '',
    official_source_url: '',
    is_popular: false,
  })

  const [formErrors, setFormErrors] = useState({})

  useEffect(() => {
    if (initialData) {
      setFormData({
        is_number: initialData.is_number || '',
        title: initialData.title || '',
        category: initialData.category || 'Civil Engineering',
        status: initialData.status || 'Mandatory',
        publication_year: initialData.publication_year || '',
        revision_year: initialData.revision_year || '',
        description: initialData.description || '',
        scope: initialData.scope || '',
        technical_committee: initialData.technical_committee || '',
        official_source_url: initialData.official_source_url || '',
        is_popular: Boolean(initialData.is_popular),
      })
    } else {
      setFormData({
        is_number: '',
        title: '',
        category: 'Civil Engineering',
        status: 'Mandatory',
        publication_year: new Date().getFullYear().toString(),
        revision_year: '',
        description: '',
        scope: '',
        technical_committee: '',
        official_source_url: '',
        is_popular: false,
      })
    }
    setFormErrors({})
  }, [initialData, isOpen])

  if (!isOpen) return null

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errors = {}

    if (!formData.is_number.trim()) {
      errors.is_number = 'IS Number is required (e.g. IS 10500:2012)'
    }
    if (!formData.title.trim()) {
      errors.title = 'Standard Title is required'
    }
    if (!formData.category.trim()) {
      errors.category = 'Category is required'
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    onSubmit(formData)
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[88vh]">
        {/* Header - Fixed at Top */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#012557] to-[#0245A3] text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center font-bold">
              <BookOpen className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight leading-tight">
                {isEdit ? `Edit Standard: ${initialData.is_number}` : 'Add New Indian Standard'}
              </h2>
              <p className="text-[11px] text-blue-200">
                Authorized Bureau of Indian Standards master catalog modification.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form with Scrollable Body and Pinned Footer */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          {/* Global Error Banner */}
          {error && (
            <div className="mx-6 mt-4 p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2.5 text-xs text-rose-800 font-semibold flex-shrink-0">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{typeof error === 'string' ? error : JSON.stringify(error)}</span>
            </div>
          )}

          {/* Scrollable Form Body */}
          <div className="p-5 sm:p-6 space-y-3.5 overflow-y-auto flex-1 overscroll-contain">
            {/* Row 1: IS Number & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  IS Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="is_number"
                  value={formData.is_number}
                  onChange={handleChange}
                  placeholder="e.g. IS 10500:2012"
                  className={`w-full h-9.5 px-3 text-xs font-bold rounded-xl border bg-slate-50 focus:bg-white focus:outline-none transition ${
                    formErrors.is_number
                      ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                      : 'border-slate-200 focus:ring-2 focus:ring-blue-500'
                  }`}
                />
                {formErrors.is_number && (
                  <p className="text-[10px] text-rose-600 font-semibold mt-1">
                    {formErrors.is_number}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Category <span className="text-rose-500">*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full h-9.5 px-3 text-xs font-bold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
                >
                  {CATEGORY_CHOICES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: Standard Title */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                Standard Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Drinking Water Specification"
                className={`w-full h-9.5 px-3 text-xs font-medium rounded-xl border bg-slate-50 focus:bg-white focus:outline-none transition ${
                  formErrors.title
                    ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                    : 'border-slate-200 focus:ring-2 focus:ring-blue-500'
                }`}
              />
              {formErrors.title && (
                <p className="text-[10px] text-rose-600 font-semibold mt-1">
                  {formErrors.title}
                </p>
              )}
            </div>

            {/* Row 3: Status, Publication Year, Revision Year */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Standard Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full h-9.5 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
                >
                  {STATUS_CHOICES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Publication Year
                </label>
                <input
                  type="text"
                  name="publication_year"
                  value={formData.publication_year}
                  onChange={handleChange}
                  placeholder="e.g. 2012"
                  className="w-full h-9.5 px-3 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Revision Year (Optional)
                </label>
                <input
                  type="text"
                  name="revision_year"
                  value={formData.revision_year}
                  onChange={handleChange}
                  placeholder="e.g. 2021"
                  className="w-full h-9.5 px-3 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            {/* Row 4: Technical Committee & Official Source URL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Technical Sectional Committee
                </label>
                <input
                  type="text"
                  name="technical_committee"
                  value={formData.technical_committee}
                  onChange={handleChange}
                  placeholder="e.g. CHD 13 (Drinking Water)"
                  className="w-full h-9.5 px-3 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Official BIS Source URL
                </label>
                <input
                  type="url"
                  name="official_source_url"
                  value={formData.official_source_url}
                  onChange={handleChange}
                  placeholder="https://www.services.bis.gov.in/..."
                  className="w-full h-9.5 px-3 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            {/* Row 5: Description & Scope */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Summary Description
                </label>
                <textarea
                  name="description"
                  rows={2}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Brief overview of standard requirements..."
                  className="w-full p-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Prescribed Scope &amp; Applicability
                </label>
                <textarea
                  name="scope"
                  rows={2}
                  value={formData.scope}
                  onChange={handleChange}
                  placeholder="Technical testing bounds and statutory compliance order..."
                  className="w-full p-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none leading-relaxed"
                />
              </div>
            </div>

            {/* Row 6: Popularity toggle */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="is_popular"
                name="is_popular"
                checked={formData.is_popular}
                onChange={handleChange}
                className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
              />
              <label htmlFor="is_popular" className="text-xs font-semibold text-slate-700 cursor-pointer select-none">
                Mark as Popular Standard (Highlights on dashboard and landing page)
              </label>
            </div>
          </div>

          {/* Footer - Pinned at Bottom */}
          <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/30 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Standard'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/**
 * Delete / Archive confirmation modal.
 */
export function DeleteStandardModal({
  isOpen,
  onClose,
  onConfirm,
  standard,
  loading = false,
}) {
  if (!isOpen || !standard) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <Trash2 className="w-6 h-6" />
        </div>

        <div>
          <h3 className="text-lg font-black text-slate-900 tracking-tight">
            Archive Standard?
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            Are you sure you want to archive <span className="font-bold text-slate-900">{standard.is_number}</span> (
            {standard.title})?
          </p>
          <p className="text-[11px] text-slate-400 mt-2">
            This standard will be removed from public search and category listings.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-600/30 transition"
          >
            {loading ? 'Archiving...' : 'Yes, Archive Standard'}
          </button>
        </div>
      </div>
    </div>
  )
}
