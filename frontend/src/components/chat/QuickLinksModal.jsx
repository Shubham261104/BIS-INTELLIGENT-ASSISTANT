import React from 'react'
import { Link } from 'react-router-dom'
import { X, BookOpen, Database, FileText, ExternalLink, ShieldCheck } from 'lucide-react'

export function QuickLinksModal({ isOpen, onClose }) {
  if (!isOpen) return null

  const links = [
    {
      title: 'Indian Standards Catalog',
      desc: 'Search over 20,000+ national standards and specifications.',
      to: '/standards',
      icon: BookOpen,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      title: 'BIS Statutory Services',
      desc: 'ISI Mark, Hallmarking, CRS, FMCS and Lab Testing schemes.',
      to: '/services',
      icon: Database,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      title: 'Document Reference Library',
      desc: 'Official regulations, gazettes, and scheme guidelines.',
      to: '/documents',
      icon: FileText,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      title: 'Official BIS Portal',
      desc: 'Bureau of Indian Standards national portal (external).',
      href: 'https://www.bis.gov.in/',
      icon: ShieldCheck,
      color: 'text-amber-600 bg-amber-50',
    },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <h3 className="font-extrabold text-base text-slate-900">Quick Access Links</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2.5">
          {links.map((link, i) => {
            const Icon = link.icon
            return link.to ? (
              <Link
                key={i}
                to={link.to}
                onClick={onClose}
                className="p-3.5 rounded-2xl border border-slate-100 hover:border-blue-300 hover:bg-blue-50/50 transition flex items-start gap-3 group"
              >
                <div className={`w-9 h-9 rounded-xl ${link.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-xs sm:text-sm text-slate-800 group-hover:text-blue-700 flex items-center justify-between">
                    <span>{link.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{link.desc}</p>
                </div>
              </Link>
            ) : (
              <a
                key={i}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-2xl border border-slate-100 hover:border-amber-300 hover:bg-amber-50/50 transition flex items-start gap-3 group"
              >
                <div className={`w-9 h-9 rounded-xl ${link.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-xs sm:text-sm text-slate-800 group-hover:text-amber-700 flex items-center justify-between">
                    <span>{link.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{link.desc}</p>
                </div>
              </a>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default QuickLinksModal
