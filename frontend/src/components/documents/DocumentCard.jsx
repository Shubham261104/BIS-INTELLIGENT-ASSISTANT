import React from 'react'
import { Link } from 'react-router-dom'
import { FileText, Download, Eye, Calendar, User, ArrowRight, HardDrive } from 'lucide-react'
import DocumentStatusBadge from './DocumentStatusBadge'

export default function DocumentCard({ document: doc, onDownload }) {
  if (!doc) return null

  const handleDownloadClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (onDownload) {
      onDownload(doc)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.03)] hover:shadow-lg hover:border-blue-300 transition-all duration-200 flex flex-col justify-between p-5 group">
      <div>
        {/* Header: Category Pill & Status Badge */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-blue-50 border border-blue-100 text-blue-900 font-bold text-[11px] truncate max-w-[200px]">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 flex-shrink-0" />
            <span className="truncate">{doc.category}</span>
          </span>

          <DocumentStatusBadge status={doc.processing_status} />
        </div>

        {/* PDF Icon & Document Title */}
        <div className="flex items-start gap-3 mt-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-105 transition-transform">
            <FileText className="w-5 h-5 text-red-50" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
              {doc.title}
            </h3>
            <div className="text-[11px] text-slate-400 font-mono truncate mt-0.5" title={doc.original_file_name}>
              {doc.original_file_name}
            </div>
          </div>
        </div>

        {/* Short Description */}
        <p className="mt-3 text-xs text-slate-500 leading-relaxed line-clamp-2">
          {doc.description || 'Official Bureau of Indian Standards reference document.'}
        </p>
      </div>

      {/* Card Footer: Metadata & Actions */}
      <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-3">
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1 truncate max-w-[140px]" title={doc.uploaded_by_name}>
            <User className="w-3 h-3 text-slate-400 flex-shrink-0" />
            <span className="truncate">{doc.uploaded_by_name || 'System'}</span>
          </span>

          <span className="inline-flex items-center gap-1 font-semibold text-slate-600 flex-shrink-0">
            <HardDrive className="w-3 h-3 text-slate-400" />
            <span>{doc.file_size_human}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/documents/${doc.id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-50 hover:bg-blue-600 text-slate-700 hover:text-white font-bold text-xs border border-slate-200 hover:border-blue-600 transition-all shadow-xs group/btn"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1" />
          </Link>

          <button
            type="button"
            onClick={handleDownloadClick}
            className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer"
            title="Download PDF"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
