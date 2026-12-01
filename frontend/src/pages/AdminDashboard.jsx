import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import dashboardService from '../services/dashboardService'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import {
  Users,
  BookOpen,
  FileText,
  CheckCircle,
  AlertTriangle,
  MessageSquare,
  Shield,
  Layers,
  Database,
  Search,
  RefreshCw,
  PlusCircle,
  Settings,
  LogOut,
  Clock,
  ArrowRight,
  UserCheck,
} from 'lucide-react'
import { BISLogoMark, IndiaGateWave } from '../components/Icons'
import { ModulePreviewModal } from '../components/dashboard/StandardDetailModal'
import AdminStandardsManagement from '../components/standards/AdminStandardsManagement'
import AdminServicesManagement from '../components/services/AdminServicesManagement'
import AdminDocumentManagement from '../components/documents/AdminDocumentManagement'
import EmbeddingManagement from '../components/embeddings/EmbeddingManagement'
import SemanticSearchTesting from '../components/embeddings/SemanticSearchTesting'
import AdminChatAnalytics from '../components/chat/AdminChatAnalytics'
import AIQualityMonitor from '../components/chat/AIQualityMonitor'
import { Cpu, Sparkles, ShieldCheck } from 'lucide-react'

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [data, setData] = useState(null)
  const [activeAdminTab, setActiveAdminTab] = useState('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [previewModal, setPreviewModal] = useState(null)
  const [userSearchQuery, setUserSearchQuery] = useState('')

  const fetchAdminData = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await dashboardService.getAdminDashboard()
      setData(res)
    } catch (err) {
      console.error('Failed to fetch admin data:', err)
      setError(err.response?.data?.detail || 'Failed to load administrative metrics.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAdminData()
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const adminNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Shield },
    { id: 'manage_users', label: 'Manage Users', icon: Users },
    { id: 'manage_documents', label: 'Manage Documents', icon: FileText },
    { id: 'document_processing', label: 'Document Processing', icon: Layers },
    { id: 'manage_embeddings', label: 'Vector Index & Embeddings', icon: Cpu },
    { id: 'semantic_search', label: 'Semantic Search Studio', icon: Search },
    { id: 'manage_standards', label: 'Manage Standards', icon: BookOpen },
    { id: 'services_mgmt', label: 'BIS Services Management', icon: Database },
    { id: 'chat_analytics', label: 'Chat Analytics', icon: MessageSquare },
    { id: 'ai_quality', label: 'AI Quality Monitoring', icon: ShieldCheck },
    { id: 'feedback_mgmt', label: 'Feedback Management', icon: UserCheck },
    { id: 'system_settings', label: 'System Settings', icon: Settings },
  ]

  const stats = data?.stats || {}
  const recentUsers = data?.recent_users || []
  const recentDocs = data?.recent_documents || []
  const systemActivity = data?.system_activity || []

  const filteredUsers = recentUsers.filter((u) => {
    const q = userSearchQuery.toLowerCase()
    return (
      u.full_name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col font-sans">
      {/* Top Header */}
      <DashboardHeader
        user={user}
        onLogout={handleLogout}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />

      <div className="flex-1 flex w-full relative">
        {/* Mobile Backdrop & Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden">
            <div
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            />
            <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-[#0A1328] text-slate-300 flex flex-col justify-between shadow-2xl animate-in slide-in-from-left duration-200">
              {/* Header */}
              <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-400/30 flex items-center justify-center font-bold text-xs">
                    🛡️
                  </div>
                  <div>
                    <div className="font-extrabold text-xs text-white uppercase tracking-wider">
                      Admin Portal
                    </div>
                    <div className="text-[9px] text-amber-400 font-bold">
                      BIS Master Control
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                >
                  ✕
                </button>
              </div>

              {/* Navigation Links */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
                {adminNavItems.map((item) => {
                  const Icon = item.icon
                  const isActive = activeAdminTab === item.id

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveAdminTab(item.id)
                        setMobileMenuOpen(false)
                        if (
                          item.id !== 'dashboard' &&
                          item.id !== 'manage_standards' &&
                          item.id !== 'services_mgmt' &&
                          item.id !== 'manage_documents'
                        ) {
                          setPreviewModal({
                            name: item.label,
                            badge: 'Admin Tool',
                          })
                        }
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-semibold text-xs transition cursor-pointer text-left ${
                        isActive
                          ? 'bg-amber-600 text-white font-bold shadow-md shadow-amber-600/30'
                          : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                      }`}
                    >
                      <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </button>
                  )
                })}

                <div className="my-3 border-t border-slate-800/80" />

                {/* Switch to User View */}
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl font-semibold text-xs text-blue-300 hover:bg-blue-600/20 transition text-left"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>Switch to User View</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl font-semibold text-xs text-slate-300 hover:bg-red-500/15 hover:text-red-300 transition cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4 text-slate-400" />
                  <span>Logout</span>
                </button>
              </div>

              {/* Bottom Card */}
              <div className="p-4 flex-shrink-0">
                <div className="bg-gradient-to-b from-[#111C38] to-[#0A1328] border border-amber-900/40 rounded-2xl p-4 text-center relative overflow-hidden shadow-inner">
                  <div className="flex justify-center mb-1">
                    <BISLogoMark className="w-7 h-7" />
                  </div>
                  <div className="text-[10px] font-bold text-white tracking-wide">
                    Government of India
                  </div>
                  <div className="text-[9px] text-amber-300/80 font-bold uppercase tracking-widest mt-0.5">
                    Authorized Access
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Desktop Admin Persistent Sidebar */}
        <aside className="hidden lg:flex w-64 flex-shrink-0 sticky top-16 h-[calc(100vh-4rem)] bg-[#0A1328] text-slate-300 flex-col justify-between border-r border-slate-800/80 z-20">
          {/* Header */}
          <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-400/30 flex items-center justify-center font-bold text-xs">
                🛡️
              </div>
              <div>
                <div className="font-extrabold text-xs text-white uppercase tracking-wider">
                  Admin Portal
                </div>
                <div className="text-[9px] text-amber-400 font-bold">
                  BIS Master Control
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
            {adminNavItems.map((item) => {
              const Icon = item.icon
              const isActive = activeAdminTab === item.id

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveAdminTab(item.id)
                    if (
                      item.id !== 'dashboard' &&
                      item.id !== 'manage_standards' &&
                      item.id !== 'services_mgmt' &&
                      item.id !== 'manage_documents'
                    ) {
                      setPreviewModal({
                        name: item.label,
                        badge: 'Admin Tool',
                      })
                    }
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-semibold text-xs transition cursor-pointer text-left ${
                    isActive
                      ? 'bg-amber-600 text-white font-bold shadow-md shadow-amber-600/30'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              )
            })}

            <div className="my-3 border-t border-slate-800/80" />

            {/* Switch to User View */}
            <Link
              to="/dashboard"
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl font-semibold text-xs text-blue-300 hover:bg-blue-600/20 transition text-left"
            >
              <ArrowRight className="w-4 h-4" />
              <span>Switch to User View</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl font-semibold text-xs text-slate-300 hover:bg-red-500/15 hover:text-red-300 transition cursor-pointer text-left"
            >
              <LogOut className="w-4 h-4 text-slate-400" />
              <span>Logout</span>
            </button>
          </div>

          {/* Bottom Card */}
          <div className="p-4 flex-shrink-0">
            <div className="bg-gradient-to-b from-[#111C38] to-[#0A1328] border border-amber-900/40 rounded-2xl p-4 text-center relative overflow-hidden shadow-inner">
              <div className="flex justify-center mb-1">
                <BISLogoMark className="w-7 h-7" />
              </div>
              <div className="text-[10px] font-bold text-white tracking-wide">
                Government of India
              </div>
              <div className="text-[9px] text-amber-300/80 font-bold uppercase tracking-widest mt-0.5">
                Authorized Access
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 min-w-0 transition-all overflow-x-hidden">
          <div className="max-w-7xl mx-auto space-y-6">
            {activeAdminTab === 'manage_standards' ? (
              <AdminStandardsManagement />
            ) : activeAdminTab === 'services_mgmt' ? (
              <AdminServicesManagement />
            ) : activeAdminTab === 'manage_documents' ? (
              <AdminDocumentManagement />
            ) : activeAdminTab === 'manage_embeddings' ? (
              <EmbeddingManagement />
            ) : activeAdminTab === 'semantic_search' ? (
              <SemanticSearchTesting />
            ) : activeAdminTab === 'chat_analytics' ? (
              <AdminChatAnalytics />
            ) : activeAdminTab === 'ai_quality' ? (
              <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm">
                <AIQualityMonitor />
              </div>
            ) : (
              <>
                {/* Admin Header Banner */}
            <div className="bg-gradient-to-r from-[#012557] via-[#023E8A] to-[#0077B6] rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30 mb-2">
                  <span>🛡️ Central Administrator Portal</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  System Architecture &amp; Data Governance
                </h1>
                <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-xl">
                  Realtime monitoring of Indian Standards catalog, user authentications, and document processing pipeline.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchAdminData}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition border border-white/20"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh Metrics</span>
                </button>
              </div>
            </div>

            {/* 6 Statistics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {[
                { label: 'Total Users', val: stats.total_users || 0, icon: Users, color: 'text-blue-600 bg-blue-50' },
                { label: 'Total Standards', val: stats.total_standards || 0, icon: BookOpen, color: 'text-sky-600 bg-sky-50' },
                { label: 'Total Documents', val: stats.total_documents || 0, icon: FileText, color: 'text-indigo-600 bg-indigo-50' },
                { label: 'Processed Docs', val: stats.processed_documents || 0, icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50' },
                { label: 'Failed Docs', val: stats.failed_documents || 0, icon: AlertTriangle, color: 'text-red-600 bg-red-50' },
                { label: 'AI Conversations', val: stats.total_conversations || 0, icon: MessageSquare, color: 'text-purple-600 bg-purple-50' },
              ].map((item, i) => {
                const Icon = item.icon
                return (
                  <div key={i} className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
                        {item.label}
                      </span>
                      <div className={`w-7 h-7 rounded-lg ${item.color} flex items-center justify-center`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                    </div>
                    <div className="text-xl font-black text-slate-900 tracking-tight">
                      {item.val}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Middle Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Recent Registrations & Document Processing (8 cols) */}
              <div className="lg:col-span-8 space-y-6">
                {/* Recent User Registrations */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-blue-600" />
                      <h3 className="font-extrabold text-base text-slate-900">
                        Recent User Registrations
                      </h3>
                    </div>
                    <div className="w-48 relative">
                      <input
                        type="text"
                        value={userSearchQuery}
                        onChange={(e) => setUserSearchQuery(e.target.value)}
                        placeholder="Filter users..."
                        className="w-full h-8 pl-3 pr-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-100">
                        <tr>
                          <th className="py-2.5 px-3">Name</th>
                          <th className="py-2.5 px-3">Email</th>
                          <th className="py-2.5 px-3">Role</th>
                          <th className="py-2.5 px-3">Category</th>
                          <th className="py-2.5 px-3">Date Joined</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                        {filteredUsers.map((u) => (
                          <tr key={u.id} className="hover:bg-slate-50/60 transition">
                            <td className="py-2.5 px-3 font-bold text-slate-900">{u.full_name}</td>
                            <td className="py-2.5 px-3 text-slate-500">{u.email}</td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  u.role === 'ADMIN'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-blue-100 text-blue-800'
                                }`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="py-2.5 px-3">{u.account_type || 'Consumer'}</td>
                            <td className="py-2.5 px-3 text-slate-400">
                              {u.date_joined ? new Date(u.date_joined).toLocaleDateString() : 'N/A'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Document Uploads & Processing Pipeline */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-indigo-600" />
                      <h3 className="font-extrabold text-base text-slate-900">
                        Document Processing Pipeline
                      </h3>
                    </div>
                    <span className="text-xs text-slate-400 font-medium">
                      Status breakdown: {stats.processed_documents || 0} Processed • {stats.failed_documents || 0} Failed
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {recentDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-600 flex items-center justify-center flex-shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-slate-900 truncate">
                              {doc.title}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {doc.document_type} • {doc.file_size}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            doc.status === 'PROCESSED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : doc.status === 'PENDING'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {doc.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Administrative Quick Actions & System Log (4 cols) */}
              <div className="lg:col-span-4 space-y-6">
                {/* Admin Quick Actions */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm">
                  <h3 className="font-extrabold text-base text-slate-900 mb-3">
                    Administrative Actions
                  </h3>

                  <div className="space-y-2">
                    {[
                      { label: 'Register New Standard (IS)', icon: PlusCircle, badge: 'Active' },
                      { label: 'Trigger Document Re-indexing', icon: RefreshCw, badge: 'Active' },
                      { label: 'Audit Log Export (CSV)', icon: FileText, badge: 'Step 4' },
                      { label: 'Flush Server Redis Cache', icon: Layers, badge: 'Active' },
                    ].map((act, i) => {
                      const Icon = act.icon
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            if (act.label.includes('Standard')) {
                              setActiveAdminTab('manage_standards')
                            } else {
                              setPreviewModal({ name: act.label, badge: act.badge })
                            }
                          }}
                          className="w-full p-3 rounded-2xl border border-slate-200/80 hover:border-blue-400 hover:bg-blue-50/40 transition flex items-center justify-between text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 text-xs font-bold text-slate-800">
                            <Icon className="w-4 h-4 text-blue-600" />
                            <span>{act.label}</span>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* System Activity Log */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-sky-600" />
                    <h3 className="font-extrabold text-base text-slate-900">
                      System Activity
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    {systemActivity.slice(0, 5).map((act) => (
                      <div
                        key={act.id}
                        className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs"
                      >
                        <div className="font-bold text-slate-800 truncate">
                          {act.title}
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                          <span>{act.activity_type}</span>
                          <span>{act.time_ago || 'recently'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
      </div>

      <ModulePreviewModal
        isOpen={Boolean(previewModal)}
        onClose={() => setPreviewModal(null)}
        moduleName={previewModal?.name}
        badge={previewModal?.badge}
      />
    </div>
  )
}
