import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { BISLogoMark } from './Icons'

function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const navLinks = isAuthenticated
    ? [
        { label: 'Dashboard', to: '/dashboard' },
        { label: 'AI Assistant', to: '/chat' },
        { label: 'Standards', to: '/standards' },
        { label: 'Services',  to: '/services' },
        { label: 'Documents', to: '/documents' },
        { label: 'About',     to: '/about' },
      ]
    : [
        { label: 'Home',      to: '/' },
        { label: 'AI Assistant', to: '/chat' },
        { label: 'Standards', to: '/standards' },
        { label: 'Services',  to: '/services' },
        { label: 'Documents', to: '/documents' },
        { label: 'About',     to: '/about' },
      ]

  const linkCls = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'text-sky-400 bg-white/10 font-semibold'
        : 'text-slate-300 hover:text-white hover:bg-white/10'
    }`

  return (
    <header className="sticky top-0 z-50 bg-[#0F172A] border-b border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

        {/* Brand */}
        <Link
          to={isAuthenticated ? (user?.role === 'ADMIN' ? '/admin' : '/dashboard') : '/'}
          className="flex items-center gap-2.5 flex-shrink-0 group"
        >
          <BISLogoMark className="w-9 h-9 flex-shrink-0 transition-transform group-hover:scale-105" />
          <div>
            <div className="font-extrabold text-sm tracking-tight text-white leading-tight">
              BIS <span className="text-sky-400">Assistant</span>
            </div>
            <div className="text-[10px] text-slate-400 font-medium leading-tight">
              Bureau of Indian Standards
            </div>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(link => (
            <NavLink key={link.to} to={link.to} end className={linkCls}>
              {link.label}
            </NavLink>
          ))}
          {isAuthenticated && (
            <NavLink to="/profile" className={linkCls}>Profile</NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1 ${
                  isActive ? 'text-amber-400 bg-amber-500/15' : 'text-amber-300/80 hover:text-amber-300 hover:bg-amber-500/10'
                }`
              }
            >
              🛡️ Admin
            </NavLink>
          )}
        </nav>

        {/* Right Auth Section */}
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <Link to="/profile"
                className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 hover:border-slate-600 transition">
                <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {user?.full_name?.charAt(0) || 'U'}
                </div>
                <div className="text-xs text-left">
                  <div className="font-semibold text-white leading-tight truncate max-w-[100px]">{user?.full_name}</div>
                  <div className="text-[10px] text-sky-400 leading-none">{user?.role}</div>
                </div>
              </Link>
              <button onClick={handleLogout}
                className="text-xs px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-red-500/20 hover:text-red-300 text-slate-300 border border-slate-700 transition font-medium">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login"
                className="px-3.5 py-1.5 rounded-xl text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition">
                Login
              </Link>
              <Link to="/register"
                className="px-3.5 py-1.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition">
                Register
              </Link>
            </>
          )}

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Toggle menu"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0F172A] px-4 py-3 space-y-1">
          {navLinks.map(link => (
            <NavLink key={link.to} to={link.to} end onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive ? 'text-sky-400 bg-slate-800' : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`
              }
            >{link.label}</NavLink>
          ))}
          {isAuthenticated && (
            <NavLink to="/profile" onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white">Profile</NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-semibold text-amber-400">🛡️ Admin Area</NavLink>
          )}
          {!isAuthenticated && (
            <div className="pt-2 flex gap-2">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2 rounded-lg text-sm font-semibold border border-slate-700 text-slate-300">Login</Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2 rounded-lg text-sm font-bold bg-blue-600 text-white">Register</Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}

export default Navbar
