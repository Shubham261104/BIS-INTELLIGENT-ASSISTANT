import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { documentsService } from '../services/documentsService'
import DragDropUpload from '../components/documents/DragDropUpload'
import UploadProgress from '../components/documents/UploadProgress'
import {
  ArrowLeft,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Tag,
  BookOpen,
} from 'lucide-react'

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

export default function DocumentUpload() {
  const navigate = useNavigate()

  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Indian Standards')
  const [relatedStandard, setRelatedStandard] = useState('')
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES)

  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)
  const [successDoc, setSuccessDoc] = useState(null)

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const data = await documentsService.getCategories()
        if (data.results && data.results.length > 0) {
          setCategories(data.results.map((c) => c.name))
        }
      } catch (err) {
        // Fallback to DEFAULT_CATEGORIES
      }
    }
    fetchCats()
  }, [])

  // Auto-fill title from filename if title is empty
  const handleFileSelect = (selectedFile) => {
    setFile(selectedFile)
    setError(null)
    if (!title && selectedFile?.name) {
      // Remove .pdf extension and clean up underscores
      const cleanName = selectedFile.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' ')
      setTitle(cleanName)
    }
  }

  const handleFileRemove = () => {
    setFile(null)
    setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!file) {
      setError('Please select or drop a valid PDF file to upload.')
      return
    }

    if (!title.trim()) {
      setError('Document title is mandatory.')
      return
    }

    setUploading(true)
    setProgress(0)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('title', title.trim())
      formData.append('description', description.trim())
      formData.append('category', category)

      const result = await documentsService.uploadDocument(formData, (percent) => {
        setProgress(percent)
      })

      setSuccessDoc(result)
    } catch (err) {
      console.error('Upload failed:', err)
      const errDetail =
        err.response?.data?.file?.[0] ||
        err.response?.data?.title?.[0] ||
        err.response?.data?.detail ||
        'Upload failed. Please check file format and network connectivity.'
      setError(errDetail)
    } finally {
      setUploading(false)
    }
  }

  const handleReset = () => {
    setFile(null)
    setTitle('')
    setDescription('')
    setCategory('Indian Standards')
    setSuccessDoc(null)
    setError(null)
    setProgress(0)
  }

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16 font-sans">
      {/* Top Breadcrumb Navigation */}
      <div className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link
            to="/documents"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-blue-600 transition group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Document Library</span>
          </Link>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Official BIS Upload Portal</span>
          </div>
        </div>
      </div>

      {/* Main Form Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-8 space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden p-6 sm:p-10">
          {/* Header */}
          <div className="space-y-1.5 pb-6 border-b border-slate-100">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
              <UploadCloud className="w-3.5 h-3.5" />
              <span>PDF Document Intake</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Upload BIS Documents
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
              Upload Indian Standards publications, Quality Control Orders (QCOs), scheme
              guidelines, or gazette notifications in secure PDF format.
            </p>
          </div>

          {/* Success Banner */}
          {successDoc ? (
            <div className="py-8 space-y-5 text-center max-w-md mx-auto animate-in fade-in">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-900">Document Uploaded Successfully!</h3>
                <p className="text-xs text-slate-500">
                  <span className="font-bold text-slate-700">{successDoc.title}</span> has been securely stored in the BIS Document Repository.
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 font-mono">
                Checksum: {successDoc.checksum?.substring(0, 24)}...
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link
                  to={`/documents/${successDoc.id}`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition"
                >
                  <FileText className="w-4 h-4" />
                  <span>View Uploaded Document</span>
                </Link>

                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
                >
                  <span>Upload Another Document</span>
                </button>
              </div>
            </div>
          ) : (
            /* Upload Form */
            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              {/* Error Notice */}
              {error && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2.5 text-xs text-rose-800 font-semibold animate-in fade-in">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
              )}

              {/* Drag & Drop Area */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
                  Select Document File <span className="text-rose-500">*</span>
                </label>
                <DragDropUpload
                  file={file}
                  onFileSelect={handleFileSelect}
                  onFileRemove={handleFileRemove}
                  disabled={uploading}
                />
              </div>

              {/* Metadata Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Title */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Document Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. IS 10500:2012 Drinking Water Specification"
                    disabled={uploading}
                    className="w-full h-11 px-3.5 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    disabled={uploading}
                    className="w-full h-11 px-3.5 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Related IS Number (Optional) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Related Standard (Optional)
                  </label>
                  <input
                    type="text"
                    value={relatedStandard}
                    onChange={(e) => setRelatedStandard(e.target.value)}
                    placeholder="e.g. IS 10500 or IS 1786"
                    disabled={uploading}
                    className="w-full h-11 px-3.5 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Description &amp; Document Summary
                  </label>
                  <textarea
                    rows="3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Summarize the core technical scope, regulatory mandate, or applicable industry sector..."
                    disabled={uploading}
                    className="w-full p-3 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
                  />
                </div>
              </div>

              {/* Upload Progress Bar */}
              {uploading && <UploadProgress progress={progress} />}

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <Link
                  to="/documents"
                  className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={uploading || !file || !title.trim()}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md shadow-blue-600/25 hover:shadow-blue-600/40 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>{uploading ? `Uploading (${progress}%)...` : 'Upload to Library'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
