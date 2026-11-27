import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import DashboardHeader from './DashboardHeader'
import DashboardSidebar from './DashboardSidebar'

export default function DashboardLayout({
  children,
  activeTab = 'dashboard',
  onSelectTab,
  onSearch,
}) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const handleNavigation = (item) => {
    if (onSelectTab) {
      onSelectTab(item)
    } else if (item.route) {
      navigate(item.route)
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col font-sans">
      {/* Top Header */}
      <DashboardHeader
        user={user}
        onLogout={handleLogout}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onSearch={onSearch}
      />

      <div className="flex-1 flex w-full relative">
        {/* Left Sidebar */}
        <DashboardSidebar
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          onLogout={handleLogout}
          activeTab={activeTab}
          onSelectTab={handleNavigation}
        />

        {/* Main Content Area (flex-1 naturally occupies remaining space without overlapping sidebar) */}
        <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 min-w-0 transition-all overflow-x-hidden">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
