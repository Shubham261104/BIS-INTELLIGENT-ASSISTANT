import React from 'react'
import { Clock, ArrowRight, MessageSquare, FileText, Search, ShieldCheck } from 'lucide-react'

export default function RecentActivity({ activities = [], onViewAll }) {
  const getIcon = (type) => {
    switch (type) {
      case 'QUESTION':
        return { icon: MessageSquare, color: 'bg-purple-100 text-purple-700' }
      case 'VIEW_STANDARD':
        return { icon: FileText, color: 'bg-sky-100 text-sky-700' }
      case 'SEARCH':
        return { icon: Search, color: 'bg-emerald-100 text-emerald-700' }
      default:
        return { icon: ShieldCheck, color: 'bg-blue-100 text-blue-700' }
    }
  }

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-xs">
            <Clock className="w-3.5 h-3.5" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900 tracking-tight">
            Recent Activity
          </h3>
        </div>

        <button
          onClick={onViewAll}
          className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Activity List */}
      <div className="space-y-3">
        {activities.length > 0 ? (
          activities.slice(0, 3).map((item) => {
            const { icon: Icon, color } = getIcon(item.activity_type)
            return (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/70 hover:bg-slate-100/60 transition border border-slate-100"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-800 truncate block">
                      {item.title}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap pl-2 flex-shrink-0">
                  {item.time_ago || 'recent'}
                </span>
              </div>
            )
          })
        ) : (
          <div className="p-6 text-center text-xs text-slate-400">
            No recent activity recorded yet.
          </div>
        )}
      </div>
    </div>
  )
}
