import React from 'react'
import {
  LayoutDashboard,
  Bot,
  BookOpen,
  ShieldCheck,
  Award,
  Folder,
  Clock,
  User,
  Settings,
  LogOut,
  X,
} from 'lucide-react'
import { BISLogoMark, IndiaGateWave } from '../Icons'

function SidebarNavContent({
  mainNav,
  secondaryNav,
  activeTab,
  onSelectTab,
  onClose,
  onLogout,
}) {
  return (
    <>
      {/* Navigation Items List */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
        {mainNav.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (onSelectTab) onSelectTab(item)
                if (onClose) onClose()
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-xs tracking-wide transition cursor-pointer text-left ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <Icon
                className={`w-4 h-4 flex-shrink-0 ${
                  isActive ? 'text-white' : 'text-slate-400'
                }`}
              />
              <span>{item.label}</span>
            </button>
          )
        })}

        <div className="my-3 border-t border-slate-800/80" />

        {secondaryNav.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (onSelectTab) onSelectTab(item)
                if (onClose) onClose()
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-xs tracking-wide transition cursor-pointer text-left ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <Icon
                className={`w-4 h-4 flex-shrink-0 ${
                  isActive ? 'text-white' : 'text-slate-400'
                }`}
              />
              <span>{item.label}</span>
            </button>
          )
        })}

        {/* Logout Action */}
        <button
          type="button"
          onClick={() => {
            if (onClose) onClose()
            if (onLogout) onLogout()
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-xs tracking-wide text-slate-300 hover:bg-red-500/15 hover:text-red-300 transition cursor-pointer text-left"
        >
          <LogOut className="w-4 h-4 text-slate-400" />
          <span>Logout</span>
        </button>
      </div>

      {/* Bottom Banner Card: "Standards for a Better Tomorrow" */}
      <div className="p-4 flex-shrink-0">
        <div className="bg-gradient-to-b from-[#0F1E40] to-[#0A1630] border border-blue-900/60 rounded-2xl p-4 text-center relative overflow-hidden shadow-inner">
          <div className="flex justify-center mb-1.5">
            <BISLogoMark className="w-8 h-8 drop-shadow" />
          </div>
          <div className="text-[11px] font-bold text-white tracking-wide">
            Standards for a
          </div>
          <div className="text-[11px] font-extrabold text-cyan-300 tracking-wide">
            Better Tomorrow
          </div>

          {/* Indian Tricolor Wave along Bottom */}
          <div className="mt-3 -mx-4 -mb-4">
            <IndiaGateWave />
          </div>
        </div>
      </div>
    </>
  )
}

export default function DashboardSidebar({
  isOpen,
  onClose,
  onLogout,
  activeTab,
  onSelectTab,
}) {
  const mainNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, route: '/dashboard' },
    { id: 'assistant', label: 'AI Assistant', icon: Bot, route: '/assistant' },
    { id: 'standards', label: 'Explore Standards', icon: BookOpen, route: '/standards' },
    { id: 'services', label: 'BIS Services', icon: ShieldCheck, route: '/services' },
    { id: 'guidance', label: 'Certification Guidance', icon: Award, route: '/guidance' },
    { id: 'documents', label: 'Document Library', icon: Folder, route: '/documents' },
    { id: 'history', label: 'Chat History', icon: Clock, route: '/chat-history' },
  ]

  const secondaryNav = [
    { id: 'profile', label: 'My Profile', icon: User, route: '/profile' },
    { id: 'settings', label: 'Settings', icon: Settings, route: '/settings' },
  ]

  return (
    <>
      {/* 1. Mobile Drawer (Overlay when hamburger clicked on small screens) */}
      {isOpen && (
        <div className="lg:hidden">
          {/* Backdrop */}
          <div
            onClick={onClose}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm transition-opacity"
          />

          {/* Drawer Container */}
          <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-[#0B132B] text-slate-300 flex flex-col justify-between shadow-2xl animate-in slide-in-from-left duration-200">
            {/* Top Brand Header inside Mobile Drawer */}
            <div className="p-5 flex items-center justify-between border-b border-slate-800/80">
              <div className="flex items-center gap-3">
                <BISLogoMark className="w-8 h-8 flex-shrink-0" />
                <div>
                  <div className="font-extrabold text-xs text-white uppercase tracking-tight">
                    BIS Assistant
                  </div>
                  <div className="text-[9px] text-slate-400">
                    Government of India
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <SidebarNavContent
              mainNav={mainNav}
              secondaryNav={secondaryNav}
              activeTab={activeTab}
              onSelectTab={onSelectTab}
              onClose={onClose}
              onLogout={onLogout}
            />
          </aside>
        </div>
      )}

      {/* 2. Desktop Persistent Sidebar (Sticky sibling in flex layout, directly beneath header) */}
      <aside className="hidden lg:flex w-64 flex-shrink-0 sticky top-16 h-[calc(100vh-4rem)] bg-[#0B132B] text-slate-300 flex-col justify-between border-r border-slate-800/80 z-20">
        <SidebarNavContent
          mainNav={mainNav}
          secondaryNav={secondaryNav}
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          onClose={onClose}
          onLogout={onLogout}
        />
      </aside>
    </>
  )
}
