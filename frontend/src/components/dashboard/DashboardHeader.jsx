import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Bell, ChevronDown, Menu } from 'lucide-react'
import { BISLogoMark } from '../Icons'
import NotificationDropdown from './NotificationDropdown'
import ProfileDropdown from './ProfileDropdown'

export default function DashboardHeader({
  user,
  onLogout,
  onOpenMobileMenu,
  onSearch,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'QCO',
      title: 'New Steel & Wire QCO Mandate',
      message: 'Ministry issued new Quality Control Order for structural re-bars.',
      time: '1 hour ago',
      read: false,
    },
    {
      id: 2,
      type: 'STANDARD',
      title: 'IS 1293 Revised Specification',
      message: 'Plugs and sockets standard updated with latest 2019 provisions.',
      time: '3 hours ago',
      read: false,
    },
    {
      id: 3,
      type: 'HALLMARK',
      title: 'HUID Gold Hallmarking Advisory',
      message: 'Mandatory 6-digit HUID enforcement active in Phase IV districts.',
      time: '1 day ago',
      read: true,
    },
  ])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (onSearch) {
      onSearch(searchQuery.trim())
    }
  }

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const initials = user?.full_name
    ? user.full_name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'SK'

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-[#013579] via-[#0245A3] to-[#0252B4] text-white shadow-md">
      <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left Side: Mobile Menu & Brand */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white lg:hidden transition focus:outline-none"
            aria-label="Open sidebar menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link to="/dashboard" className="flex items-center gap-3 group">
            <BISLogoMark className="w-9 h-9 flex-shrink-0 drop-shadow transition-transform group-hover:scale-105" />
            <div className="hidden sm:block">
              <div className="font-extrabold text-sm sm:text-base tracking-tight leading-none text-white">
                BIS Intelligent Assistant
              </div>
              <div className="text-[10px] text-blue-200/90 font-medium tracking-wide mt-0.5">
                Bureau of Indian Standards
              </div>
            </div>
          </Link>
        </div>

        {/* Center: Global Standards Search Input */}
        <div className="flex-1 max-w-lg mx-2 sm:mx-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Indian Standards..."
              className="w-full h-10 pl-10 pr-4 bg-white text-slate-900 rounded-full text-xs sm:text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-300 shadow-inner transition"
            />
          </form>
        </div>

        {/* Right Side: Notification Icon & User Profile */}
        <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0 relative">
          {/* Notification Bell with Badge */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationOpen(!notificationOpen)
                setProfileOpen(false)
              }}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition relative focus:outline-none cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4 text-white" />
              {notifications.some((n) => !n.read) && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-white font-bold text-[9px] flex items-center justify-center shadow-sm">
                  {notifications.filter((n) => !n.read).length}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            <NotificationDropdown
              isOpen={notificationOpen}
              onClose={() => setNotificationOpen(false)}
              notifications={notifications}
              onMarkAllRead={markAllRead}
            />
          </div>

          {/* User Profile Pill with Avatar and Chevron */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen(!profileOpen)
                setNotificationOpen(false)
              }}
              className="flex items-center gap-2.5 p-1 sm:px-2 sm:py-1 rounded-full hover:bg-white/10 transition cursor-pointer focus:outline-none"
            >
              <div className="w-8 h-8 rounded-full bg-white text-blue-700 font-extrabold flex items-center justify-center text-xs shadow-sm flex-shrink-0">
                {initials}
              </div>
              <span className="text-xs font-bold text-white hidden md:inline truncate max-w-[140px]">
                {user?.full_name || 'Shubham Kumar'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-blue-200 hidden sm:inline" />
            </button>

            {/* Profile Dropdown */}
            <ProfileDropdown
              isOpen={profileOpen}
              onClose={() => setProfileOpen(false)}
              user={user}
              onLogout={onLogout}
            />
          </div>
        </div>
      </div>
    </header>
  )
}
