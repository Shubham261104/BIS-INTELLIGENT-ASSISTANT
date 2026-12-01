import React, { useState, useEffect } from 'react'
import { documentsService } from '../../services/documentsService'
import {
  X,
  Layers,
  FileText,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Hash,
  BookOpen,
} from 'lucide-react'

export default function ExtractedChunksModal({
  isOpen,
  onClose,
  documentId,
  documentTitle = 'Document',
}) {
  const [chunks, setChunks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [copiedIndex, setCopiedIndex] = useState(null)

  const pageSize = 8

  useEffect(() => {
    if (isOpen && documentId) {
      setPage(1)
      fetchChunks(1)
    }
  }, [isOpen, documentId])

  const fetchChunks = async (pageNumber = 1) => {
    setLoading(true)
    setError(null)
    try {
      const data = await documentsService.getDocumentChunks(documentId, {
        page: pageNumber,
        page_size: pageSize,
      })
      setChunks(data.results || [])
      setTotalCount(data.count || 0)
      setPage(pageNumber)
    } catch (err) {
      console.error('Failed to load chunks:', err)
      setError(
        err.response?.data?.detail ||
          'Unable to load extracted text chunks. Please ensure the document is processed.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (content, index) => {
    navigator.clipboard.writeText(content)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  if (!isOpen) return null

  const totalPages = Math.ceil(totalCount / pageSize) || 1

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-fade-in font-sans">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#031536] via-[#08225C] to-[#023E8A] text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/20 text-sky-300 border border-sky-400/30 flex items-center justify-center flex-shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black tracking-tight text-white truncate">
                  Extracted Document Chunks
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-white/10 text-sky-200 text-xs font-bold border border-white/15">
                  {totalCount} Total Chunks
                </span>
              </div>
              <p className="text-xs text-sky-200/80 truncate mt-0.5">
                {documentTitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#F8FAFC] space-y-4">
          {loading ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-700">Loading structured text chunks from MySQL...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center max-w-md mx-auto space-y-3 bg-white rounded-2xl border border-rose-200">
              <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800">Chunk Fetch Failed</h4>
              <p className="text-xs text-slate-500">{error}</p>
              <button
                type="button"
                onClick={() => fetchChunks(page)}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs"
              >
                Retry
              </button>
            </div>
          ) : chunks.length === 0 ? (
            <div className="p-12 text-center max-w-md mx-auto space-y-3 bg-white rounded-2xl border border-slate-200">
              <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800">No Chunks Extracted Yet</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                This document has not been chunked or contains no selectable text layer. Use the "Process Document" button to trigger the pipeline.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {chunks.map((chunk) => (
                <div
                  key={chunk.id}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs hover:border-blue-200 transition space-y-2.5"
                >
                  {/* Chunk Metadata Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 text-xs">
                    <div className="flex items-center gap-2 font-bold">
                      <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-black">
                        Chunk #{chunk.chunk_index}
                      </span>
                      <span className="text-slate-600">
                        {chunk.page_start === chunk.page_end
                          ? `Page ${chunk.page_start}`
                          : `Pages ${chunk.page_start}–${chunk.page_end}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                      <span>{chunk.character_count?.toLocaleString()} characters</span>
                      <span>•</span>
                      <span>Unit: {chunk.metadata?.unit || 'characters'}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(chunk.content, chunk.chunk_index)}
                        className="inline-flex items-center gap-1 ml-2 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold border border-slate-200 transition"
                      >
                        {copiedIndex === chunk.chunk_index ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Chunk Content Text */}
                  <div className="font-mono text-xs text-slate-800 leading-relaxed whitespace-pre-wrap bg-slate-50/80 p-3.5 rounded-xl border border-slate-100">
                    {chunk.content}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer / Pagination */}
        {totalPages > 1 && (
          <div className="p-3.5 sm:p-4 bg-white border-t border-slate-200 flex items-center justify-between text-xs flex-shrink-0">
            <div className="text-slate-500 font-medium">
              Page <strong className="text-slate-800">{page}</strong> of{' '}
              <strong className="text-slate-800">{totalPages}</strong> ({totalCount} total chunks)
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => fetchChunks(page - 1)}
                disabled={page <= 1 || loading}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onClick={() => fetchChunks(page + 1)}
                disabled={page >= totalPages || loading}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
