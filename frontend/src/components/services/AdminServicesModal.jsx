import React, { useState, useEffect } from 'react'
import {
  X,
  AlertCircle,
  ShieldCheck,
  Plus,
  Trash2,
  Save,
  HelpCircle,
  FileText,
  ListOrdered,
} from 'lucide-react'

const CATEGORY_CHOICES = [
  'Product Certification',
  'Hallmarking Services',
  'Compulsory Registration Scheme',
  'Management System Certification',
  'Laboratory Services',
  'Consumer Services',
]

const AUDIENCE_CHOICES = [
  'Manufacturers',
  'Consumers',
  'Importers',
  'Businesses',
  'Students',
  'All',
]

const STATUS_CHOICES = ['PUBLISHED', 'DRAFT', 'ARCHIVED']

const ICON_CHOICES = [
  'Award',
  'Gem',
  'Cpu',
  'Layers',
  'FlaskConical',
  'Users',
  'ShieldCheck',
  'Building2',
  'Smartphone',
  'AlertCircle',
  'GraduationCap',
  'Leaf',
  'Sun',
  'Globe',
  'UtensilsCrossed',
  'Microscope',
]

export function ServiceFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  loading = false,
  error = null,
}) {
  const isEdit = Boolean(initialData?.id)

  const [formData, setFormData] = useState({
    name: '',
    category: 'Product Certification',
    short_description: '',
    detailed_description: '',
    purpose: '',
    eligibility_criteria: '',
    target_audience: 'Manufacturers',
    processing_time: '',
    fee_information: '',
    official_source_url: '',
    important_guidelines: '',
    icon: 'Award',
    is_featured: false,
    publication_status: 'PUBLISHED',
    required_documents: [''],
    application_process: [''],
    faqs: [{ question: '', answer: '' }],
  })

  const [formErrors, setFormErrors] = useState({})

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        category: initialData.category || 'Product Certification',
        short_description: initialData.short_description || '',
        detailed_description: initialData.detailed_description || '',
        purpose: initialData.purpose || '',
        eligibility_criteria: initialData.eligibility_criteria || '',
        target_audience: initialData.target_audience || 'Manufacturers',
        processing_time: initialData.processing_time || '',
        fee_information: initialData.fee_information || '',
        official_source_url: initialData.official_source_url || '',
        important_guidelines: initialData.important_guidelines || '',
        icon: initialData.icon || 'Award',
        is_featured: Boolean(initialData.is_featured),
        publication_status: initialData.publication_status || 'PUBLISHED',
        required_documents:
          Array.isArray(initialData.required_documents) && initialData.required_documents.length > 0
            ? initialData.required_documents
            : [''],
        application_process:
          Array.isArray(initialData.application_process) && initialData.application_process.length > 0
            ? initialData.application_process
            : [''],
        faqs:
          Array.isArray(initialData.faqs) && initialData.faqs.length > 0
            ? initialData.faqs
            : [{ question: '', answer: '' }],
      })
    } else {
      setFormData({
        name: '',
        category: 'Product Certification',
        short_description: '',
        detailed_description: '',
        purpose: '',
        eligibility_criteria: '',
        target_audience: 'Manufacturers',
        processing_time: '',
        fee_information: '',
        official_source_url: '',
        important_guidelines: '',
        icon: 'Award',
        is_featured: false,
        publication_status: 'PUBLISHED',
        required_documents: [''],
        application_process: [''],
        faqs: [{ question: '', answer: '' }],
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

  // Dynamic Array handlers
  const handleDocChange = (index, val) => {
    const updated = [...formData.required_documents]
    updated[index] = val
    setFormData((prev) => ({ ...prev, required_documents: updated }))
  }

  const addDocField = () => {
    setFormData((prev) => ({
      ...prev,
      required_documents: [...prev.required_documents, ''],
    }))
  }

  const removeDocField = (index) => {
    const updated = formData.required_documents.filter((_, i) => i !== index)
    setFormData((prev) => ({
      ...prev,
      required_documents: updated.length > 0 ? updated : [''],
    }))
  }

  const handleStepChange = (index, val) => {
    const updated = [...formData.application_process]
    updated[index] = val
    setFormData((prev) => ({ ...prev, application_process: updated }))
  }

  const addStepField = () => {
    setFormData((prev) => ({
      ...prev,
      application_process: [...prev.application_process, ''],
    }))
  }

  const removeStepField = (index) => {
    const updated = formData.application_process.filter((_, i) => i !== index)
    setFormData((prev) => ({
      ...prev,
      application_process: updated.length > 0 ? updated : [''],
    }))
  }

  const handleFaqChange = (index, field, val) => {
    const updated = [...formData.faqs]
    updated[index] = { ...updated[index], [field]: val }
    setFormData((prev) => ({ ...prev, faqs: updated }))
  }

  const addFaqField = () => {
    setFormData((prev) => ({
      ...prev,
      faqs: [...prev.faqs, { question: '', answer: '' }],
    }))
  }

  const removeFaqField = (index) => {
    const updated = formData.faqs.filter((_, i) => i !== index)
    setFormData((prev) => ({
      ...prev,
      faqs: updated.length > 0 ? updated : [{ question: '', answer: '' }],
    }))
  }

  const validate = () => {
    const errors = {}
    if (!formData.name.trim()) errors.name = 'Service name is mandatory.'
    if (!formData.category.trim()) errors.category = 'Category is required.'
    if (!formData.short_description.trim())
      errors.short_description = 'Short description is required.'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const cleanedData = {
      ...formData,
      name: formData.name.trim(),
      short_description: formData.short_description.trim(),
      required_documents: formData.required_documents.filter((d) => d.trim()),
      application_process: formData.application_process.filter((s) => s.trim()),
      faqs: formData.faqs.filter((f) => f.question.trim() && f.answer.trim()),
    }

    onSubmit(cleanedData)
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[88vh]">
        {/* Header - Fixed */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#012557] to-[#0245A3] text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight leading-tight">
                {isEdit ? `Edit BIS Service: ${initialData.name}` : 'Add New BIS Service'}
              </h2>
              <p className="text-[11px] text-blue-200">
                Statutory schemes and public service configuration.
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
            {/* Service Name */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                Service Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Gold Jewellery Hallmarking Scheme"
                className={`w-full h-9.5 px-3 text-xs font-semibold rounded-xl border bg-slate-50 focus:bg-white focus:outline-none transition ${
                  formErrors.name
                    ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                    : 'border-slate-200 focus:ring-2 focus:ring-blue-500'
                }`}
              />
              {formErrors.name && (
                <p className="text-[10px] text-rose-600 font-semibold mt-1">
                  {formErrors.name}
                </p>
              )}
            </div>

            {/* Category & Target Audience */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Category <span className="text-rose-500">*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full h-9.5 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
                >
                  {CATEGORY_CHOICES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Target Audience
                </label>
                <select
                  name="target_audience"
                  value={formData.target_audience}
                  onChange={handleChange}
                  className="w-full h-9.5 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
                >
                  {AUDIENCE_CHOICES.map((aud) => (
                    <option key={aud} value={aud}>
                      {aud}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Short Description */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                Short Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                name="short_description"
                rows="2"
                value={formData.short_description}
                onChange={handleChange}
                placeholder="Brief summary displayed on card preview..."
                className={`w-full p-2.5 text-xs font-medium rounded-xl border bg-slate-50 focus:bg-white focus:outline-none transition resize-none ${
                  formErrors.short_description
                    ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                    : 'border-slate-200 focus:ring-2 focus:ring-blue-500'
                }`}
              />
            </div>

            {/* Detailed Description */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                Detailed Description
              </label>
              <textarea
                name="detailed_description"
                rows="3"
                value={formData.detailed_description}
                onChange={handleChange}
                placeholder="Comprehensive explanation of statutory scheme..."
                className="w-full p-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>

            {/* Purpose & Eligibility */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Purpose & Objective
                </label>
                <textarea
                  name="purpose"
                  rows="2"
                  value={formData.purpose}
                  onChange={handleChange}
                  placeholder="Statutory objective..."
                  className="w-full p-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Eligibility Criteria
                </label>
                <textarea
                  name="eligibility_criteria"
                  rows="2"
                  value={formData.eligibility_criteria}
                  onChange={handleChange}
                  placeholder="Who is eligible..."
                  className="w-full p-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
                />
              </div>
            </div>

            {/* Processing Time, Fee Info, Official URL */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Processing Time
                </label>
                <input
                  type="text"
                  name="processing_time"
                  value={formData.processing_time}
                  onChange={handleChange}
                  placeholder="e.g. 30 Business Days"
                  className="w-full h-9.5 px-3 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Icon
                </label>
                <select
                  name="icon"
                  value={formData.icon}
                  onChange={handleChange}
                  className="w-full h-9.5 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  {ICON_CHOICES.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Publication Status
                </label>
                <select
                  name="publication_status"
                  value={formData.publication_status}
                  onChange={handleChange}
                  className="w-full h-9.5 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  {STATUS_CHOICES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Official Source URL */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                Official BIS Portal URL
              </label>
              <input
                type="url"
                name="official_source_url"
                value={formData.official_source_url}
                onChange={handleChange}
                placeholder="https://www.manakonline.in/..."
                className="w-full h-9.5 px-3 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Fee Information & Guidelines */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Fee Schedule
                </label>
                <textarea
                  name="fee_information"
                  rows="2"
                  value={formData.fee_information}
                  onChange={handleChange}
                  placeholder="Application and surveillance fees..."
                  className="w-full p-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Important Guidelines
                </label>
                <textarea
                  name="important_guidelines"
                  rows="2"
                  value={formData.important_guidelines}
                  onChange={handleChange}
                  placeholder="Compliance warnings and instructions..."
                  className="w-full p-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
            </div>

            {/* Required Documents Section */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  <span>Required Documents Checklist</span>
                </span>
                <button
                  type="button"
                  onClick={addDocField}
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add Doc
                </button>
              </div>

              <div className="space-y-2">
                {formData.required_documents.map((doc, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={doc}
                      onChange={(e) => handleDocChange(idx, e.target.value)}
                      placeholder={`Document #${idx + 1}`}
                      className="flex-1 h-8 px-3 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeDocField(idx)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Application Process Steps */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                  <ListOrdered className="w-3.5 h-3.5 text-blue-600" />
                  <span>Step-by-Step Application Steps</span>
                </span>
                <button
                  type="button"
                  onClick={addStepField}
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add Step
                </button>
              </div>

              <div className="space-y-2">
                {formData.application_process.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-6 text-[11px] font-bold text-slate-400 text-center">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={step}
                      onChange={(e) => handleStepChange(idx, e.target.value)}
                      placeholder={`Step ${idx + 1} instruction...`}
                      className="flex-1 h-8 px-3 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeStepField(idx)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQs Section */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
                  <span>Frequently Asked Questions</span>
                </span>
                <button
                  type="button"
                  onClick={addFaqField}
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add FAQ
                </button>
              </div>

              <div className="space-y-2.5">
                {formData.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">
                        FAQ Item #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFaqField(idx)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => handleFaqChange(idx, 'question', e.target.value)}
                      placeholder="Question..."
                      className="w-full h-8 px-2.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white"
                    />
                    <textarea
                      rows="2"
                      value={faq.answer}
                      onChange={(e) => handleFaqChange(idx, 'answer', e.target.value)}
                      placeholder="Answer..."
                      className="w-full p-2 text-xs rounded-lg border border-slate-200 bg-white resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Featured Checkbox */}
            <div className="pt-2">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_featured"
                  checked={formData.is_featured}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <span className="text-xs font-bold text-slate-700">
                  Feature this service on overview and landing banners
                </span>
              </label>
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
              <span>{loading ? 'Saving...' : isEdit ? 'Update Service' : 'Create Service'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
