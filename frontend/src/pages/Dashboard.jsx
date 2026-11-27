import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import dashboardService from '../services/dashboardService'
import DashboardLayout from '../components/dashboard/DashboardLayout'
import WelcomeBanner from '../components/dashboard/WelcomeBanner'
import StatisticsCard from '../components/dashboard/StatisticsCard'
import QuickAccessCard from '../components/dashboard/QuickAccessCard'
import PopularStandards from '../components/dashboard/PopularStandards'
import RecentActivity from '../components/dashboard/RecentActivity'
import DidYouKnowCard from '../components/dashboard/DidYouKnowCard'
import { LoadingSkeleton, ErrorState } from '../components/dashboard/LoadingSkeleton'
import { StandardDetailModal, ModulePreviewModal } from '../components/dashboard/StandardDetailModal'

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [data, setData] = useState(null)

  // Modals state
  const [selectedStandard, setSelectedStandard] = useState(null)
  const [previewModule, setPreviewModule] = useState(null)

  const fetchDashboardData = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await dashboardService.getUserDashboard()
      setData(res)
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err)
      setError(err.response?.data?.message || err.message || 'Failed to connect to backend server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  // Navigation handlers
  const handleAskAI = () => {
    setPreviewModule({
      name: 'AI Intelligent Assistant',
      badge: 'Step 4',
    })
  }

  const handleExploreStandards = () => {
    navigate('/standards')
  }

  const handleQuickAccessNavigate = (item) => {
    if (item.is_ready) {
      navigate(item.route)
    } else {
      setPreviewModule({
        name: item.title,
        badge: item.badge || 'Step 4',
      })
    }
  }

  const handleSearch = (query) => {
    if (query) {
      navigate(`/standards?q=${encodeURIComponent(query)}`)
    }
  }

  const handleSidebarSelectTab = (item) => {
    if (item.id === 'dashboard') {
      // already on dashboard
    } else if (item.id === 'standards') {
      navigate('/standards')
    } else if (item.id === 'services' || item.id === 'guidance') {
      navigate('/services')
    } else if (item.id === 'profile') {
      navigate('/profile')
    } else {
      setPreviewModule({
        name: item.label,
        badge: 'Step 4',
      })
    }
  }

  return (
    <DashboardLayout
      activeTab="dashboard"
      onSelectTab={handleSidebarSelectTab}
      onSearch={handleSearch}
    >
      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchDashboardData} />
      ) : (
        <>
          {/* 1. Welcome Banner */}
          <WelcomeBanner
            userName={user?.full_name || 'Shubham Kumar'}
            onAskAI={handleAskAI}
            onExploreStandards={handleExploreStandards}
          />

          {/* 2. Four Statistics Cards */}
          <StatisticsCard
            stats={data?.stats}
            onNavigate={(route, title) => {
              if (route === '/standards' || route === '/services') {
                navigate(route)
              } else {
                setPreviewModule({ name: title, badge: 'Step 4' })
              }
            }}
          />

          {/* 3. Lower Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column (approx 65% width) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Quick Access Grid (6 cards) */}
              <QuickAccessCard
                items={data?.quick_access || []}
                onNavigate={handleQuickAccessNavigate}
              />

              {/* Popular Standards */}
              <PopularStandards
                standards={data?.popular_standards || []}
                onViewAll={() => navigate('/standards')}
                onSelectStandard={(std) => setSelectedStandard(std)}
              />
            </div>

            {/* Right Column (approx 35% width) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Recent Activity List */}
              <RecentActivity
                activities={data?.recent_activity || []}
                onViewAll={() => {
                  setPreviewModule({
                    name: 'Activity & Audit Log History',
                    badge: 'Step 4',
                  })
                }}
              />

              {/* Did You Know? Informational Card */}
              <DidYouKnowCard fact={data?.did_you_know} />
            </div>
          </div>
        </>
      )}

      {/* Interactive Modals */}
      <StandardDetailModal
        isOpen={Boolean(selectedStandard)}
        onClose={() => setSelectedStandard(null)}
        standard={selectedStandard}
        onAskAI={(code) => {
          setSelectedStandard(null)
          setPreviewModule({
            name: `AI Analysis for ${code}`,
            badge: 'Step 4',
          })
        }}
      />

      <ModulePreviewModal
        isOpen={Boolean(previewModule)}
        onClose={() => setPreviewModule(null)}
        moduleName={previewModule?.name}
        badge={previewModule?.badge}
      />
    </DashboardLayout>
  )
}
