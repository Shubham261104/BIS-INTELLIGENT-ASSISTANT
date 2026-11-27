import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { UserIcon, PhoneIcon, MailIcon, ShieldIcon, CheckIcon } from '../components/Icons'

export default function Profile() {
  const { user, updateProfile, logout } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState(user?.full_name || '')
  const [mobileNumber, setMobileNumber] = useState(user?.mobile_number || '')
  const [accountType, setAccountType] = useState(user?.account_type || 'Consumer')

  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })

  const handleUpdate = async (e) => {
    e.preventDefault()
    setMsg({ type: '', text: '' })
    setLoading(true)

    try {
      await updateProfile({
        full_name: fullName.trim(),
        mobile_number: mobileNumber.trim() || null,
        account_type: accountType,
      })
      setMsg({ type: 'success', text: 'Profile updated successfully!' })
    } catch (err) {
      setMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile.',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="w-full bg-slate-50 min-h-screen py-10 animate-fade-in">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        
        {/* Main Card */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm">
          
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-sky-500 text-white flex items-center justify-center font-extrabold text-2xl shadow-sm flex-shrink-0">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    {user?.full_name}
                  </h1>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                      user?.role === 'ADMIN'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}
                  >
                    {user?.role}
                  </span>
                </div>
                <p className="text-slate-500 text-xs sm:text-sm">{user?.email}</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold transition self-start sm:self-auto"
            >
              Sign Out
            </button>
          </div>

          {/* Feedback Alerts */}
          {msg.text && (
            <div
              className={`mt-5 p-3.5 rounded-xl text-xs sm:text-sm border flex items-center gap-2 animate-fadeIn ${
                msg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-red-50 text-red-800 border-red-200'
              }`}
            >
              <span className="font-bold">{msg.type === 'success' ? '✓' : '⚠'}</span>
              <span>{msg.text}</span>
            </div>
          )}

          {/* Edit Form */}
          <form onSubmit={handleUpdate} className="mt-6 space-y-5">
            <h2 className="text-base font-bold text-slate-900">Personal &amp; Organization Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <UserIcon className="w-4 h-4 flex-shrink-0" />
                  </div>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                  />
                </div>
              </div>

              {/* Mobile Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <PhoneIcon className="w-4 h-4 flex-shrink-0" />
                  </div>
                  <input
                    type="tel"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="+91..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                  />
                </div>
              </div>

              {/* Email (Read-only) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address (Verified)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <MailIcon className="w-4 h-4 flex-shrink-0" />
                  </div>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 text-sm cursor-not-allowed select-none"
                  />
                </div>
              </div>

              {/* Account Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Account Category
                </label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition cursor-pointer"
                >
                  <option value="Consumer">Consumer / Citizen</option>
                  <option value="Manufacturer">Manufacturer / Industry</option>
                  <option value="Student">Student / Researcher</option>
                </select>
              </div>
            </div>

            {/* Account Meta Info Box */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="font-medium text-slate-500">System User ID:</span>
                <span className="font-mono font-semibold text-slate-800">{user?.id}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium text-slate-500">System Access Level:</span>
                <span className="font-semibold text-blue-700">{user?.role}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium text-slate-500">Account Created:</span>
                <span className="text-slate-700">
                  {user?.date_joined ? new Date(user.date_joined).toLocaleString() : 'N/A'}
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="py-2.5 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition shadow-sm disabled:opacity-60"
            >
              {loading ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
