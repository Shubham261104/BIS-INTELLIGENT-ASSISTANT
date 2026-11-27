import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import MainLayout from './layouts/MainLayout'
import HomePage from './pages/HomePage'
import Standards from './pages/Standards'
import StandardDetails from './pages/StandardDetails'
import Services from './pages/Services'
import About from './pages/About'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import ProtectedRoute from './components/ProtectedRoute'

/**
 * RootRoute:
 * - Before login (unauthenticated) -> shows public HomePage
 * - After login (authenticated) -> automatically redirects to Dashboard (or Admin)
 */
function RootRoute() {
  const { isAuthenticated, user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }
  if (isAuthenticated) {
    return <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />
  }
  return <HomePage />
}

/**
 * PublicOnlyRoute:
 * - If user is already logged in -> redirect straight to Dashboard (or Admin)
 * - If unauthenticated -> show login/register form
 */
function PublicOnlyRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }
  if (isAuthenticated) {
    return <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />
  }
  return children
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Full-screen Branded Auth Pages (Protected from already logged-in users) */}
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />

        {/* Authenticated Dashboard (Step 3 Image Reference Design) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin Dashboard (Restricted to ADMIN role only) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly={true}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Standard Layout Pages with Navbar & Footer */}
        <Route element={<MainLayout />}>
          {/* Root route: HomePage before login, Dashboard after login */}
          <Route path="/" element={<RootRoute />} />
          <Route path="/standards" element={<Standards />} />
          <Route path="/standards/:id" element={<StandardDetails />} />
          <Route path="/services" element={<Services />} />
          <Route path="/about" element={<About />} />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
