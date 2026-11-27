import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { translations } from '../utils/translations'
import {
  BISLogoMark,
  BISMascotRobot,
  IndiaGateWave,
  MailIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  ShieldIcon,
  ArrowRightIcon,
  UserPlusIcon,
  CheckIcon,
  HomeIcon,
} from '../components/Icons'

export default function Login() {
  const { login, lang, setLang } = useAuth()
  const t = translations[lang] || translations.en
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [remember, setRemember] = useState(false)
  const [adminMode, setAdminMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!email.trim()) {
      setError(lang === 'hi' ? 'कृपया अपना ईमेल पता दर्ज करें।' : 'Please enter your email address.')
      return
    }
    if (!password) {
      setError(lang === 'hi' ? 'कृपया अपना पासवर्ड दर्ज करें।' : 'Please enter your password.')
      return
    }
    setLoading(true)
    try {
      const res = await login(email.trim(), password)
      if (adminMode && res.user?.role !== 'ADMIN') {
        setError(
          lang === 'hi'
            ? 'पहुंच अस्वीकृत: व्यवस्थापक विशेषाधिकार नहीं हैं।'
            : 'Access Denied: This account does not have Administrator privileges.'
        )
        setLoading(false)
        return
      }
      setSuccess(t.loginSuccess || 'Login successful! Redirecting...')
      setTimeout(() => {
        const destination = (adminMode || res.user?.role === 'ADMIN')
          ? '/admin'
          : (from === '/login' || from === '/' ? '/dashboard' : from)
        navigate(destination, { replace: true })
      }, 600)
    } catch (err) {
      const d = err.response?.data
      setError(d?.detail || d?.message || (lang === 'hi' ? 'अमान्य ईमेल या पासवर्ड।' : 'Invalid email or password.'))
    } finally {
      setLoading(false)
    }
  }

  function fillDemo(role) {
    setError('')
    if (role === 'ADMIN') {
      setAdminMode(true)
      setEmail('admin@bis.gov.in')
      setPassword('AdminPassword@2024')
    } else {
      setAdminMode(false)
      setEmail('user@bis.gov.in')
      setPassword('UserPassword@2024')
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#EEF2F7] flex flex-col items-center justify-center p-4">
      {/* Top Utility Header */}
      <div className="w-full max-w-[960px] flex items-center justify-between mb-3 px-1">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-300 font-semibold text-xs shadow-sm transition"
        >
          <HomeIcon className="w-4 h-4 text-blue-600" />
          <span>← {t.backToHome || 'Back to Home'}</span>
        </Link>
        <div className="flex bg-white border border-slate-200 rounded-lg p-1 shadow-sm gap-1">
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-3 py-1 rounded text-xs font-bold transition ${
              lang === 'en' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang('hi')}
            className={`px-3 py-1 rounded text-xs font-bold transition ${
              lang === 'hi' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            हिंदी
          </button>
        </div>
      </div>

      {/* Main Container Card */}
      <div className="w-full max-w-[960px] bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden flex flex-col lg:flex-row">
        {/* Left Side: BIS Blue Mascot Card */}
        <div className="lg:w-[45%] bg-gradient-to-br from-[#003882] via-[#0252B4] to-[#013579] text-white p-7 sm:p-8 flex flex-col justify-between relative overflow-hidden flex-shrink-0">
          <div className="absolute -top-16 -left-16 w-52 h-52 bg-sky-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-16 -right-16 w-52 h-52 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col h-full">
            {/* Header: BIS Logo & Organization text */}
            <div className="flex items-center gap-3">
              <BISLogoMark className="w-10 h-10 flex-shrink-0 drop-shadow" />
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-tight text-white leading-tight">
                  Bureau of Indian Standards
                </div>
                <div className="text-[10px] font-semibold text-blue-100 leading-tight">
                  भारतीय मानक ब्यूरो
                </div>
                <div className="text-[8px] text-blue-200 tracking-wider">
                  The National Standards Body of India
                </div>
              </div>
            </div>

            {/* Title & Features List */}
            <div className="my-5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                BIS Intelligent <br />
                <span className="text-cyan-300">Assistant</span>
              </h1>
              <p className="text-blue-100 text-xs sm:text-sm mt-1.5 font-medium leading-relaxed">
                {t.assistantSubtitle || 'Your Smart Guide to Indian Standards & BIS Services'}
              </p>

              <div className="mt-4 space-y-2">
                {[
                  t.featAskQuestions || 'Ask Questions in Natural Language',
                  t.featAccurateInfo || 'Get Accurate Information',
                  t.featOfficialSources || 'Access Official Sources',
                  t.featBilingual || 'Available in English & Hindi',
                ].map((txt, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-xs text-blue-50 font-medium">
                    <span className="w-4 h-4 rounded-full bg-cyan-400/25 border border-cyan-400/40 text-cyan-200 flex items-center justify-center flex-shrink-0">
                      <CheckIcon className="w-2.5 h-2.5" />
                    </span>
                    <span>{txt}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mascot Robot */}
            <div className="flex justify-center my-2">
              <BISMascotRobot className="w-36 h-36" />
            </div>

            {/* India Gate Silhouette & Tricolor Wave */}
            <div className="mt-auto pt-2">
              <IndiaGateWave />
              <div className="text-[10px] text-center text-blue-200/80 mt-1 font-medium tracking-wide">
                © 2025 BIS Intelligent Assistant | Trusted. Reliable. Digital.
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form Panel */}
        <div className="flex-1 p-7 sm:p-9 lg:p-10 flex flex-col justify-center bg-white">
          {/* Quick Demo Switcher */}
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {adminMode ? 'Administrator Mode' : 'Standard User Mode'}
            </span>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-400 text-[11px]">Demo:</span>
              <button
                type="button"
                onClick={() => fillDemo('USER')}
                className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] transition"
              >
                User
              </button>
              <button
                type="button"
                onClick={() => fillDemo('ADMIN')}
                className="px-2 py-0.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-700 font-semibold text-[11px] border border-amber-200 transition"
              >
                Admin
              </button>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-4">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <span>{adminMode ? 'Admin Login' : (t.welcomeBack || 'Welcome Back!')}</span>
              {adminMode && (
                <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full border border-amber-300">
                  ADMIN
                </span>
              )}
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
              {adminMode
                ? (t.adminLoginSubtext || 'Login to access the administrator panel')
                : (t.loginSubtext || 'Login to access your BIS Assistant account')}
            </p>
          </div>

          {/* Alert Error / Success */}
          {error && (
            <div className="mb-3.5 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
              <span className="font-bold text-sm">⚠</span>
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="mb-3.5 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
              <span className="font-bold text-sm">✓</span>
              <span>{success}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Email Field */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <MailIcon className="w-4 h-4" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.emailAddress || 'Email Address'}
                required
                autoComplete="email"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              />
            </div>

            {/* Password Field */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <LockIcon className="w-4 h-4" />
              </div>
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.password || 'Password'}
                required
                autoComplete="current-password"
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                {showPwd ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-xs text-slate-600 pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <span>{t.rememberMe || 'Remember Me'}</span>
              </label>
              <button
                type="button"
                onClick={() => alert('Please contact administrator: admin@bis.gov.in')}
                className="text-blue-600 hover:text-blue-700 font-semibold"
              >
                {t.forgotPassword || 'Forgot Password?'}
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-60 text-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <ArrowRightIcon className="w-4 h-4" />
                  <span>{t.loginBtn || 'Login'}</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-3.5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs text-slate-400 uppercase">
              <span className="bg-white px-3 font-semibold">{t.or || 'or'}</span>
            </div>
          </div>

          {/* Secondary Buttons */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                setAdminMode(!adminMode)
                setError('')
              }}
              className={`w-full py-2 px-4 border rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition ${
                adminMode
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <ShieldIcon className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span>{adminMode ? (t.normalLoginBtn || 'Standard Login') : (t.adminLoginBtn || 'Admin Login')}</span>
            </button>

            <Link
              to="/register"
              className="w-full py-2 px-4 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition shadow-sm"
            >
              <UserPlusIcon className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span>{t.registerBtn || 'Register'}</span>
            </Link>
          </div>

          {/* Footer note */}
          <div className="mt-4 pt-3 text-center text-xs text-slate-500 border-t border-slate-100">
            {t.newToBIS || 'New to BIS Assistant?'}{' '}
            <Link to="/register" className="text-blue-600 font-bold hover:underline">
              {t.createAccount || 'Create an account'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
