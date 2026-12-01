import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { X, FileText, Download, ExternalLink, RefreshCw, Eye } from 'lucide-react'
import documentsService from '../../services/documentsService'

export function DocumentViewerModal({ source, isOpen, onClose }) {
  const [blobUrl, setBlobUrl] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (isOpen && source?.document_id) {
      loadPreview(source.document_id)
    }
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl)
      }
    }
  }, [isOpen, source])

  const loadPreview = async (docId) => {
    setLoading(true)
    setError(null)
    try {
      const blob = await documentsService.getPreviewBlob(docId)
      const url = URL.createObjectURL(blob)
      setBlobUrl(url)
    } catch (err) {
      console.error('Failed to load preview blob:', err)
      setError('Could not load inline PDF preview. You can view document details or download the file.')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen || !source) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[85vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 truncate">
                {source.file_name || source.document_title}
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Referenced: Page {source.page_start}{source.page_end !== source.page_start ? `–${source.page_end}` : ''} • Match: {((source.score || 0) * 100).toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Link
              to={`/documents/${source.document_id}`}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 transition flex items-center gap-1.5"
              target="_blank"
            >
              <span>Details</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </Link>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 bg-slate-100 p-3 sm:p-4 overflow-hidden flex flex-col">
          {/* Excerpt Banner */}
          {source.excerpt && (
            <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-900 leading-relaxed max-h-24 overflow-y-auto">
              <strong className="font-bold block mb-0.5">Cited Excerpt from Document:</strong>
              <span className="italic font-mono text-[11px]">{source.excerpt}</span>
            </div>
          )}

          {/* PDF Viewer Frame */}
          <div className="flex-1 bg-white rounded-2xl border border-slate-200 overflow-hidden relative shadow-inner flex items-center justify-center">
            {loading ? (
              <div className="flex flex-col items-center gap-2 text-slate-400 text-xs">
                <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
                <span>Loading authenticated PDF document...</span>
              </div>
            ) : blobUrl ? (
              <iframe
                src={`${blobUrl}#page=${source.page_start || 1}`}
                title="Document Preview"
                className="w-full h-full border-none"
              />
            ) : (
              <div className="text-center p-6 space-y-3">
                <p className="text-xs text-slate-500">{error || 'PDF preview unavailable.'}</p>
                <Link
                  to={`/documents/${source.document_id}`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
                >
                  <Eye className="w-4 h-4" />
                  <span>Open Document Details</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DocumentViewerModal
