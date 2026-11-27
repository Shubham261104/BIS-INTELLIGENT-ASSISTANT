import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { translations } from '../utils/translations'
import {
  BISLogoMark,
  StandardsShieldGraphic,
  MailIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  UserIcon,
  PhoneIcon,
  UserPlusIcon,
  UsersIcon,
  FactoryIcon,
  GraduationCapIcon,
  SparklesIcon,
  HomeIcon,
} from '../components/Icons'

export default function Register() {
  const { register, lang, setLang } = useAuth()
  const t = translations[lang] || translations.en
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobileNumber: '',
    password: '',
    confirmPassword: '',
    accountType: 'Consumer',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [agreeTerms, setAgreeTerms] = useState(true)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [success, setSuccess] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: null }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setFieldErrors({})
    setSuccess('')

    if (!formData.fullName.trim()) {
      setError(lang === 'hi' ? 'कृपया अपना पूरा नाम दर्ज करें।' : 'Please enter your full name.')
      return
    }
    if (!formData.email.trim()) {
      setError(lang === 'hi' ? 'कृपया अपना ईमेल पता दर्ज करें।' : 'Please enter your email address.')
      return
    }
    if (!formData.password) {
      setError(lang === 'hi' ? 'कृपया पासवर्ड दर्ज करें।' : 'Please enter a password.')
      return
    }
    if (formData.password.length < 8) {
      setError(
        lang === 'hi'
          ? 'पासवर्ड कम से कम 8 वर्णों का होना चाहिए।'
          : 'Password must be at least 8 characters long.'
      )
      return
    }
    if (formData.password !== formData.confirmPassword) {
      setError(lang === 'hi' ? 'पासवर्ड मेल नहीं खाते हैं।' : 'Passwords do not match.')
      return
    }
    if (!agreeTerms) {
      setError(
        lang === 'hi'
          ? 'पंजीकरण करने के लिए आपको नियमों और शर्तों से सहमत होना होगा।'
          : 'You must agree to the Terms & Conditions to register.'
      )
      return
    }

    setLoading(true)

    try {
      await register({
        full_name: formData.fullName.trim(),
        email: formData.email.trim(),
        mobile_number: formData.mobileNumber.trim() || null,
        account_type: formData.accountType,
        password: formData.password,
        confirm_password: formData.confirmPassword,
      })

      setSuccess(t.registerSuccess || 'Account created successfully! Redirecting...')
      setTimeout(() => {
        navigate('/dashboard', { replace: true })
      }, 800)
    } catch (err) {
      const apiErr = err.response?.data
      if (apiErr?.errors) {
        setFieldErrors(apiErr.errors)
        const firstErrorKey = Object.keys(apiErr.errors)[0]
        const firstErrorMsg = Array.isArray(apiErr.errors[firstErrorKey])
          ? apiErr.errors[firstErrorKey][0]
          : apiErr.errors[firstErrorKey]
        setError(`${firstErrorKey}: ${firstErrorMsg}`)
      } else {
        setError(
          apiErr?.message ||
            (lang === 'hi' ? 'पंजीकरण विफल हुआ। कृपया पुनः प्रयास करें।' : 'Registration failed. Please try again.')
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#EEF2F7] flex flex-col items-center justify-center p-4">
      {/* Top Bar */}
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

      {/* Main Card */}
      <div className="w-full max-w-[960px] bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden flex flex-col lg:flex-row">
        {/* Left Side Branding */}
        <div className="lg:w-[45%] bg-gradient-to-br from-[#003882] via-[#0252B4] to-[#013579] text-white p-7 sm:p-8 flex flex-col justify-between relative overflow-hidden flex-shrink-0">
          <div className="absolute -top-16 -left-16 w-52 h-52 bg-sky-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-16 -right-16 w-52 h-52 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col h-full">
            {/* Header */}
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

            {/* Title & Features */}
            <div className="my-5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                Join BIS <br />
                <span className="text-cyan-300">Intelligent Assistant</span>
              </h1>
              <p className="text-blue-100 text-xs sm:text-sm mt-1.5 font-medium leading-relaxed">
                {t.joinSubtitle || 'Get Started with Smart Standards Guidance'}
              </p>

              <div className="mt-4 space-y-2">
                {[
                  { icon: SparklesIcon, text: t.featExpertAI || 'Expert AI Support' },
                  { icon: MailIcon, text: t.featOfficialBIS || 'Official BIS Information' },
                  { icon: UserIcon, text: t.featPersonalized || 'Personalized Experience' },
                  { icon: LockIcon, text: t.featStayUpdated || 'Stay Updated' },
                ].map((item, i) => {
                  const IconComponent = item.icon
                  return (
                    <div key={i} className="flex items-center gap-2.5 text-xs text-blue-50 font-medium">
                      <span className="w-4 h-4 rounded-full bg-cyan-400/25 border border-cyan-400/40 text-cyan-200 flex items-center justify-center flex-shrink-0">
                        <IconComponent className="w-2.5 h-2.5" />
                      </span>
                      <span>{item.text}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Shield Illustration */}
            <div className="my-2 flex flex-col items-center justify-center">
              <StandardsShieldGraphic className="w-32 h-32" />
              <div className="text-cyan-200 text-xs italic tracking-wider mt-1">
                "{t.standardsTomorrow || 'Standards for a Better Tomorrow'}"
              </div>
            </div>

            {/* Footer */}
            <div className="text-[10px] text-center text-blue-200/80 mt-auto pt-2 font-medium">
              © 2025 BIS Intelligent Assistant | Empowering Innovation
            </div>
          </div>
        </div>

        {/* Right Side: Registration Form */}
        <div className="flex-1 p-7 sm:p-9 lg:p-10 flex flex-col justify-center bg-white">
          <div className="mb-4">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {t.createYourAccount || 'Create Your Account'}
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
              {t.registerSubtext || 'Join BIS Intelligent Assistant today'}
            </p>
          </div>

          {/* Alerts */}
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

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-2.5">
            {/* Full Name */}
            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder={t.fullName || 'Full Name'}
                  required
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
              </div>
              {fieldErrors.full_name && (
                <p className="text-[11px] text-red-500 mt-0.5 pl-1">{fieldErrors.full_name[0]}</p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <MailIcon className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t.emailAddress || 'Email Address'}
                  required
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
              </div>
              {fieldErrors.email && (
                <p className="text-[11px] text-red-500 mt-0.5 pl-1">{fieldErrors.email[0]}</p>
              )}
            </div>

            {/* Mobile Number */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <PhoneIcon className="w-4 h-4" />
              </div>
              <input
                type="tel"
                name="mobileNumber"
                value={formData.mobileNumber}
                onChange={handleChange}
                placeholder={t.mobileNumber || 'Mobile Number (Optional)'}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              />
            </div>

            {/* Password */}
            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <LockIcon className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={t.password || 'Password'}
                  required
                  autoComplete="new-password"
                  className="w-full pl-10 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-[11px] text-red-500 mt-0.5 pl-1">{fieldErrors.password[0]}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <LockIcon className="w-4 h-4" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder={t.confirmPassword || 'Confirm Password'}
                  required
                  autoComplete="new-password"
                  className="w-full pl-10 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showConfirmPassword ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.confirm_password && (
                <p className="text-[11px] text-red-500 mt-0.5 pl-1">{fieldErrors.confirm_password[0]}</p>
              )}
            </div>

            {/* Account Type Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t.accountType || 'Account Type'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'Consumer', label: t.consumer || 'Consumer', icon: UsersIcon },
                  { id: 'Manufacturer', label: t.manufacturer || 'Manufacturer', icon: FactoryIcon },
                  { id: 'Student', label: t.student || 'Student', icon: GraduationCapIcon },
                ].map((type) => {
                  const Icon = type.icon
                  const isSelected = formData.accountType === type.id
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, accountType: type.id }))}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-semibold transition ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-500'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                      }`}
                    >
                      <Icon className={`w-4 h-4 mb-1 flex-shrink-0 ${isSelected ? 'text-blue-600' : 'text-slate-500'}`} />
                      <span>{type.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Terms & Conditions Checkbox */}
            <div className="pt-0.5">
              <label className="flex items-start gap-2 cursor-pointer select-none text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <span className="leading-tight">
                  {t.agreeTerms || (
                    <>
                      I agree to the <span className="text-blue-600 font-semibold">Terms & Conditions</span> and{' '}
                      <span className="text-blue-600 font-semibold">Privacy Policy</span>
                    </>
                  )}
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-1.5 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-60 text-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <UserPlusIcon className="w-4 h-4" />
                  <span>{t.registerNowBtn || 'Register Now'}</span>
                </>
              )}
            </button>
          </form>

          {/* Bottom Login Link */}
          <div className="mt-3.5 pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
            {t.alreadyHaveAccount || 'Already have an account?'}{' '}
            <Link to="/login" className="text-blue-600 font-bold hover:underline">
              {t.loginLink || 'Login'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
