import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import { CheckIcon, ArrowRightIcon } from '../components/Icons'

const features = [
  {
    icon: '📋',
    title: 'Indian Standards (IS)',
    desc: 'Access thousands of published standards across engineering, food, electronics, textiles, and chemicals.',
    link: '/standards',
  },
  {
    icon: '🔍',
    title: 'Natural Language Search',
    desc: 'Ask questions in plain English or Hindi to find applicable standards, test requirements, and limits.',
    link: '/login',
  },
  {
    icon: '🏭',
    title: 'Industry & MSME Support',
    desc: 'Step-by-step guidance on ISI mark licensing, FMCS for foreign manufacturers, and laboratory testing.',
    link: '/services',
  },
  {
    icon: '🛡️',
    title: 'Consumer Protection',
    desc: 'Verify authenticity of ISI mark, Gold & Silver hallmarking, and understand your consumer safety rights.',
    link: '/services',
  },
]

const stats = [
  { value: '20,000+', label: 'Indian Standards' },
  { value: '50+', label: 'Regulated Sectors' },
  { value: '100%', label: 'Official BIS Data' },
  { value: 'EN / हिंदी', label: 'Bilingual Support' },
]

export default function HomePage() {
  const { user, isAuthenticated } = useAuth()
  const [healthStatus, setHealthStatus] = useState({ loading: true, data: null, error: null })

  useEffect(() => {
    api.get('/health/')
      .then((res) => setHealthStatus({ loading: false, data: res.data, error: null }))
      .catch((err) => setHealthStatus({ loading: false, data: null, error: err.message }))
  }, [])

  return (
    <div className="w-full bg-slate-50 text-slate-900 animate-fade-in">
      {/* ── Hero Section ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24 border-b border-slate-200/80 bg-gradient-to-b from-blue-50/70 via-white to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          
          {/* Top Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/70 text-blue-700 text-xs font-semibold mb-6 border border-blue-200 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span>Official Bureau of Indian Standards AI Initiative</span>
          </div>

          {/* Main Hero Heading */}
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
            AI-Powered Intelligent Assistant for{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-blue-700 to-sky-600">
              Indian Standards &amp; BIS Services
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-5 text-slate-600 text-sm sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Instantly query Indian Standards (IS), product certifications, gold hallmarking, and regulatory guidelines — built for industries, startups, and consumers.
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="btn btn-primary px-6 py-3 text-sm sm:text-base font-bold shadow-md"
              >
                Go to Dashboard ({user?.full_name}) →
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="btn btn-primary px-6 py-3 text-sm sm:text-base font-bold shadow-md hover:shadow-lg transition"
                >
                  Get Started (Create Account) →
                </Link>
                <Link
                  to="/login"
                  className="btn btn-secondary px-6 py-3 text-sm sm:text-base font-bold shadow-sm hover:shadow transition"
                >
                  Login to Assistant
                </Link>
              </>
            )}

            <Link
              to="/standards"
              className="px-5 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:text-blue-600 hover:bg-white/80 transition border border-transparent hover:border-slate-200"
            >
              Browse Standards ↗
            </Link>
          </div>

          {/* Key Bullet Checklist */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-slate-600 font-medium">
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckIcon className="w-2.5 h-2.5" />
              </span>
              <span>Available in English &amp; Hindi</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckIcon className="w-2.5 h-2.5" />
              </span>
              <span>Instant Verification</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckIcon className="w-2.5 h-2.5" />
              </span>
              <span>Role-Based Access for Industry &amp; Public</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Quick Stats Strip ─────────────────────────────────────── */}
      <section className="bg-white border-b border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((s, idx) => (
              <div key={idx} className="p-3">
                <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 tracking-tight">
                  {s.value}
                </div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Grid ─────────────────────────────────────────── */}
      <section className="py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            What the BIS Assistant Delivers
          </h2>
          <p className="mt-2 text-slate-600 text-sm leading-relaxed">
            Engineered to bridge standardisation knowledge across Indian industry sectors and general consumers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((item, i) => (
            <div
              key={i}
              className="bis-card flex flex-col justify-between hover:border-blue-300 transition-all group"
            >
              <div>
                <div className="text-3xl mb-3.5 p-2 w-fit rounded-xl bg-blue-50 border border-blue-100 group-hover:scale-105 transition-transform">
                  {item.icon}
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>

              <div className="mt-6 pt-3 border-t border-slate-100">
                <Link
                  to={item.link}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 group-hover:gap-1.5 transition-all"
                >
                  <span>Explore detail</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Live System Verification / Health Status ────────────────── */}
      <section className="py-10 bg-slate-100/60 border-t border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center font-bold text-sm">
                  ⚡
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Backend API Status</h3>
                  <p className="text-[11px] text-slate-500">Live health-check verification via Django REST Framework</p>
                </div>
              </div>

              {healthStatus.loading ? (
                <span className="badge bg-amber-50 text-amber-600 border border-amber-200">
                  Connecting...
                </span>
              ) : healthStatus.error ? (
                <span className="badge badge-error">Offline</span>
              ) : (
                <span className="badge badge-success">● Operational</span>
              )}
            </div>

            <div className="mt-4">
              {healthStatus.loading && (
                <p className="text-xs text-slate-500">Pinging /api/health/ endpoint...</p>
              )}

              {healthStatus.data && (
                <div className="bg-slate-900 text-emerald-400 p-3.5 rounded-xl font-mono text-xs overflow-x-auto border border-slate-800">
                  <pre>{JSON.stringify(healthStatus.data, null, 2)}</pre>
                </div>
              )}

              {healthStatus.error && (
                <p className="text-xs text-red-600 font-medium">
                  ⚠ Could not establish connection with backend. Ensure Django is running at port 8000.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
