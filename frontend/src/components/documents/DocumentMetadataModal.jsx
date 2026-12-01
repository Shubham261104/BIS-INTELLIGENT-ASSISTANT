import React, { useState, useEffect } from 'react'
import { X, FileText, Save, AlertCircle } from 'lucide-react'

const DEFAULT_CATEGORIES = [
  'Indian Standards',
  'Product Certification',
  'Hallmarking',
  'CRS Registration',
  'Laboratory Services',
  'Consumer Services',
  'BIS Guidelines',
  'Technical Reference Documents',
  'Other BIS Documents',
]

export default function DocumentMetadataModal({
  isOpen,
  onClose,
  onSubmit,
  document: doc,
  loading = false,
  error = null,
}) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Indian Standards',
  })
  const [formErrors, setFormErrors] = useState({})

  useEffect(() => {
    if (doc) {
      setFormData({
        title: doc.title || '',
        description: doc.description || '',
        category: doc.category || 'Indian Standards',
      })
    }
    setFormErrors({})
  }, [doc, isOpen])

  if (!isOpen || !doc) return null

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }))
    }
  }

  const validate = () => {
    const errors = {}
    if (!formData.title.trim()) errors.title = 'Title is required.'
    if (!formData.category.trim()) errors.category = 'Category is required.'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category.trim(),
    })
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[88vh]">
        {/* Header - Fixed */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#012557] to-[#0245A3] text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center font-bold">
              <FileText className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight leading-tight">
                Edit Document Metadata
              </h2>
              <p className="text-[11px] text-blue-200 truncate max-w-xs">
                {doc.original_file_name}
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

        {/* Form Body - Scrollable */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          {error && (
            <div className="mx-6 mt-4 p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2.5 text-xs text-rose-800 font-semibold flex-shrink-0">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{typeof error === 'string' ? error : JSON.stringify(error)}</span>
            </div>
          )}

          <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1 overscroll-contain">
            {/* Title */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                Document Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Drinking Water Quality Specification"
                className={`w-full h-9.5 px-3 text-xs font-semibold rounded-xl border bg-slate-50 focus:bg-white focus:outline-none transition ${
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

            {/* Category */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                Document Category <span className="text-rose-500">*</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full h-9.5 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
              >
                {DEFAULT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                Description
              </label>
              <textarea
                name="description"
                rows="4"
                value={formData.description}
                onChange={handleChange}
                placeholder="Brief summary or scope of this document..."
                className="w-full p-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
              />
            </div>

            {/* Readonly Technical Metadata */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
              <div>
                <span className="font-bold">Original File:</span> {doc.original_file_name}
              </div>
              <div>
                <span className="font-bold">File Size:</span> {doc.file_size_human}
              </div>
              <div>
                <span className="font-bold">Checksum:</span>{' '}
                <span className="font-mono text-[11px]">{doc.checksum?.substring(0, 16)}...</span>
              </div>
            </div>
          </div>

          {/* Footer - Fixed */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm hover:shadow transition disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? 'Saving...' : 'Save Metadata'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
