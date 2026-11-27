import React from 'react'
import { Link } from 'react-router-dom'
import { User, Settings, LogOut, Shield } from 'lucide-react'

export default function ProfileDropdown({ isOpen, onClose, user, onLogout }) {
  if (!isOpen) return null

  const initials = user?.full_name
    ? user.full_name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U'

  return (
    <div className="absolute right-0 top-12 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
      {/* Profile Card Header */}
      <div className="p-4 bg-gradient-to-r from-blue-50 to-slate-50 border-b border-slate-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-extrabold flex items-center justify-center text-sm shadow-sm flex-shrink-0">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-bold text-xs text-slate-900 truncate">
            {user?.full_name || 'User'}
          </div>
          <div className="text-[11px] text-slate-500 truncate">
            {user?.email}
          </div>
          <div className="mt-1">
            <span
              className={`inline-block text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                user?.role === 'ADMIN'
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-blue-100 text-blue-800 border border-blue-300'
              }`}
            >
              {user?.role === 'ADMIN' ? 'Administrator' : 'Verified User'}
            </span>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <div className="p-2 space-y-1">
        <Link
          to="/profile"
          onClick={onClose}
          className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-50 rounded-xl transition"
        >
          <User className="w-4 h-4 text-slate-400" />
          <span>My Profile</span>
        </Link>

        {user?.role === 'ADMIN' && (
          <Link
            to="/admin"
            onClick={onClose}
            className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50 rounded-xl transition"
          >
            <Shield className="w-4 h-4 text-amber-600" />
            <span>Admin Dashboard</span>
          </Link>
        )}

        <Link
          to="/settings"
          onClick={onClose}
          className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-50 rounded-xl transition"
        >
          <Settings className="w-4 h-4 text-slate-400" />
          <span>Settings</span>
        </Link>
      </div>

      {/* Logout Row */}
      <div className="p-2 border-t border-slate-100 bg-slate-50">
        <button
          type="button"
          onClick={() => {
            onClose()
            onLogout()
          }}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition"
        >
          <LogOut className="w-4 h-4 text-red-500" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )
}
