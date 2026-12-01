import React from 'react'
import { Link } from 'react-router-dom'
import { FileText, Download, Eye, ArrowRight, User } from 'lucide-react'
import DocumentStatusBadge from './DocumentStatusBadge'

export default function DocumentTable({ documents = [], onDownload }) {
  if (!documents || documents.length === 0) return null

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <th className="py-3.5 px-4">Document Title & File</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Size</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Uploaded By</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {documents.map((doc) => (
              <tr key={doc.id} className="hover:bg-slate-50/70 transition">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 line-clamp-1">{doc.title}</div>
                      <div className="text-[11px] text-slate-400 font-mono truncate">
                        {doc.original_file_name}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 whitespace-nowrap text-slate-700 font-medium">
                  {doc.category}
                </td>
                <td className="py-3 px-4 whitespace-nowrap text-slate-600 font-semibold font-mono">
                  {doc.file_size_human}
                </td>
                <td className="py-3 px-4 whitespace-nowrap">
                  <DocumentStatusBadge status={doc.processing_status} />
                </td>
                <td className="py-3 px-4 whitespace-nowrap text-slate-500">
                  <span className="truncate max-w-[120px] block" title={doc.uploaded_by_name}>
                    {doc.uploaded_by_name || 'System'}
                  </span>
                </td>
                <td className="py-3 px-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      to={`/documents/${doc.id}`}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => onDownload && onDownload(doc)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                      title="Download PDF"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
