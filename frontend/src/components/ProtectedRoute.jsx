import { Navigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Route guard component that restricts access to authenticated users.
 * Supports `adminOnly` flag for role-based access control.
 */
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading, isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-800">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 text-xs font-semibold">Verifying secure session...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (adminOnly && !isAdmin) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="bg-white border border-red-200 rounded-3xl p-8 max-w-md w-full text-center shadow-sm">
          <div className="w-14 h-14 bg-red-50 text-red-600 border border-red-200 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
            🛡️
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 mb-1.5">Access Restricted</h2>
          <p className="text-slate-600 text-xs sm:text-sm mb-6 leading-relaxed">
            You do not possess administrative privileges to view this portal area. This section is strictly reserved for authorized BIS Administrators.
          </p>
          <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 p-3.5 rounded-xl mb-6 text-left space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Active Account:</span>
              <span className="font-semibold text-slate-800 truncate max-w-[180px]">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Assigned Role:</span>
              <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">{user?.role}</span>
            </div>
          </div>
          <Link
            to="/"
            className="inline-flex items-center justify-center w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition shadow-sm"
          >
            Return to Home Page
          </Link>
        </div>
      </div>
    )
  }

  return children
}
