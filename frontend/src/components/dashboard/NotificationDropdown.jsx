import React from 'react'
import { Bell, CheckCheck, FileText, ShieldAlert, Award } from 'lucide-react'

export default function NotificationDropdown({ isOpen, onClose, notifications = [], onMarkAllRead }) {
  if (!isOpen) return null

  return (
    <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
      {/* Header */}
      <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-blue-600" />
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800">
            Notifications
          </h3>
          <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
            {notifications.filter((n) => !n.read).length} new
          </span>
        </div>
        <button
          onClick={onMarkAllRead}
          className="text-[11px] text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
        >
          <CheckCheck className="w-3.5 h-3.5" />
          <span>Mark all as read</span>
        </button>
      </div>

      {/* Notifications List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
        {notifications.map((item) => (
          <div
            key={item.id}
            className={`p-3.5 flex items-start gap-3 transition hover:bg-slate-50 cursor-pointer ${
              !item.read ? 'bg-blue-50/40' : ''
            }`}
          >
            <div
              className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                item.type === 'QCO'
                  ? 'bg-amber-100 text-amber-700'
                  : item.type === 'STANDARD'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {item.type === 'QCO' ? (
                <ShieldAlert className="w-3.5 h-3.5" />
              ) : item.type === 'STANDARD' ? (
                <FileText className="w-3.5 h-3.5" />
              ) : (
                <Award className="w-3.5 h-3.5" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-900 leading-snug">
                {item.title}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                {item.message}
              </p>
              <span className="text-[10px] text-slate-400 mt-1 block">
                {item.time}
              </span>
            </div>
            {!item.read && (
              <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0 mt-1.5" />
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
        <span className="text-[11px] text-slate-500 font-medium">
          Official Bureau of Indian Standards Notification Feed
        </span>
      </div>
    </div>
  )
}
