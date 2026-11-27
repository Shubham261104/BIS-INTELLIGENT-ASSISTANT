import React from 'react'
import {
  Bot,
  BookOpen,
  Award,
  ShieldCheck,
  Folder,
  Clock,
  ArrowRight,
  Zap,
} from 'lucide-react'

export default function QuickAccessCard({ items = [], onNavigate }) {
  const iconMap = {
    Bot,
    BookOpen,
    Award,
    ShieldCheck,
    Folder,
    Clock,
  }

  const colorMap = {
    Bot: 'bg-blue-100 text-blue-700',
    BookOpen: 'bg-cyan-100 text-cyan-700',
    Award: 'bg-indigo-100 text-indigo-700',
    ShieldCheck: 'bg-sky-100 text-sky-700',
    Folder: 'bg-amber-100 text-amber-700',
    Clock: 'bg-purple-100 text-purple-700',
  }

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
      {/* Section Header */}
      <div className="flex items-center gap-2 mb-5">
        <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs">
          ⚡
        </div>
        <h3 className="font-extrabold text-base text-slate-900 tracking-tight">
          Quick Access
        </h3>
      </div>

      {/* Grid of 6 Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {items.map((item) => {
          const IconComponent = iconMap[item.icon] || Zap
          const colorClass = colorMap[item.icon] || 'bg-blue-100 text-blue-700'

          return (
            <div
              key={item.id}
              onClick={() => onNavigate && onNavigate(item)}
              className="p-4 rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-md transition-all flex items-center justify-between cursor-pointer group bg-slate-50/50 hover:bg-white"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl ${colorClass} flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105`}
                >
                  <IconComponent className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-xs text-slate-900 truncate group-hover:text-blue-700 transition">
                    {item.title}
                  </div>
                  {item.badge && (
                    <span className="inline-block text-[9px] font-semibold text-slate-400">
                      {item.badge}
                    </span>
                  )}
                </div>
              </div>

              <div className="w-6 h-6 rounded-full flex items-center justify-center text-blue-600 transition-transform group-hover:translate-x-1 flex-shrink-0">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
